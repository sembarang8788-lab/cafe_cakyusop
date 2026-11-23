import { useState, useEffect, useMemo } from 'react';
import {
    fetchUsersFromSupabase,
    createUserInSupabase,
    resetPasswordInSupabase,
    toggleUserStatusInSupabase,
    deleteUserInSupabase
} from '../utils/authStorage';

function UserManagementView({ currentUser }) {
    const isOwner = currentUser?.role === 'owner';
    const isAdmin = currentUser?.role === 'admin';

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterTab, setFilterTab] = useState('all'); // 'all', 'admin', 'kasir', 'inactive'
    const [searchTerm, setSearchTerm] = useState('');

    // Modal Create User
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newUsername, setNewUsername] = useState('');
    const [newFullName, setNewFullName] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newRole, setNewRole] = useState(isOwner ? 'admin' : 'kasir');
    const [createError, setCreateError] = useState('');
    const [createLoading, setCreateLoading] = useState(false);

    // Modal Reset Password
    const [targetUser, setTargetUser] = useState(null);
    const [resetPasswordVal, setResetPasswordVal] = useState('');
    const [resetLoading, setResetLoading] = useState(false);
    const [resetMsg, setResetMsg] = useState('');

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        setLoading(true);
        const data = await fetchUsersFromSupabase();
        setUsers(data);
        setLoading(false);
    };

    // Filter visible users based on logged-in role
    const visibleUsers = useMemo(() => {
        return users.filter(u => {
            // Admin only sees Kasir accounts
            if (!isOwner && (u.role === 'admin' || u.role === 'owner')) {
                return false;
            }

            // Tab filter
            if (filterTab === 'admin' && u.role !== 'admin') return false;
            if (filterTab === 'kasir' && u.role !== 'kasir' && u.role !== 'user') return false;
            if (filterTab === 'inactive' && u.is_active !== false) return false;

            // Search filter
            if (searchTerm.trim()) {
                const term = searchTerm.toLowerCase();
                const matchName = (u.full_name || '').toLowerCase().includes(term);
                const matchUser = (u.username || '').toLowerCase().includes(term);
                return matchName || matchUser;
            }

            return true;
        });
    }, [users, filterTab, searchTerm, isOwner]);

    // Handle Create User
    const handleCreateUser = async (e) => {
        e.preventDefault();
        setCreateError('');

        if (!newUsername.trim() || !newPassword.trim()) {
            setCreateError('Username dan password wajib diisi');
            return;
        }

        if (newPassword.length < 4) {
            setCreateError('Password minimal 4 karakter');
            return;
        }

        // Admin cannot create admin/owner
        const roleToAssign = isOwner ? newRole : 'kasir';

        setCreateLoading(true);
        const res = await createUserInSupabase({
            username: newUsername,
            password: newPassword,
            full_name: newFullName || newUsername,
            role: roleToAssign
        });
        setCreateLoading(false);

        if (!res.success) {
            setCreateError(res.message || 'Gagal membuat akun');
            return;
        }

        // Reset form & reload
        setNewUsername('');
        setNewFullName('');
        setNewPassword('');
        setNewRole(isOwner ? 'admin' : 'kasir');
        setIsCreateOpen(false);
        loadUsers();
    };

    // Handle Toggle Active/Inactive
    const handleToggleStatus = async (user) => {
        // Prevent disabling self or other owner
        if (user.id === currentUser.id || user.username === currentUser.username) {
            alert('Tidak dapat menonaktifkan akun sendiri!');
            return;
        }
        if (user.role === 'owner' && !isOwner) {
            alert('Tidak memiliki izin!');
            return;
        }

        const nextStatus = !user.is_active;
        const actionLabel = nextStatus ? 'mengaktifkan kembali' : 'menonaktifkan';
        if (!window.confirm(`Yakin ingin ${actionLabel} akun "${user.full_name || user.username}"?`)) {
            return;
        }

        const res = await toggleUserStatusInSupabase(user.id, nextStatus);
        if (res.success) {
            loadUsers();
        } else {
            alert('Gagal memperbarui status: ' + res.message);
        }
    };

    // Handle Reset Password Submit
    const handleResetPasswordSubmit = async (e) => {
        e.preventDefault();
        if (!resetPasswordVal || resetPasswordVal.length < 4) {
            setResetMsg('Password baru minimal 4 karakter');
            return;
        }

        setResetLoading(true);
        const res = await resetPasswordInSupabase(targetUser.id, resetPasswordVal);
        setResetLoading(false);

        if (res.success) {
            alert(`Password untuk "${targetUser.full_name || targetUser.username}" berhasil direset!`);
            setTargetUser(null);
            setResetPasswordVal('');
            setResetMsg('');
        } else {
            setResetMsg(res.message || 'Gagal mereset password');
        }
    };

    return (
        <section id="view-users" className="flex-1 p-4 lg:p-10 overflow-y-auto custom-scroll">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-2xl lg:text-4xl font-extrabold text-gray-900 tracking-tight">
                                {isOwner ? 'Manajemen Pengguna (Admin & Kasir)' : 'Manajemen Akun Kasir'}
                            </h2>
                            <span className="px-3 py-1 bg-[#4A3728]/10 text-[#4A3728] text-xs font-bold rounded-full">
                                {isOwner ? '👑 Owner Access' : '💼 Admin Access'}
                            </span>
                        </div>
                        <p className="text-sm lg:text-base text-gray-400 font-medium mt-1">
                            {isOwner
                                ? 'Kelola akun Admin dan Kasir, buat akun baru, dan reset password'
                                : 'Kelola staf dan akun kasir yang aktif melayani transaksi'}
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            setNewRole(isOwner ? 'admin' : 'kasir');
                            setIsCreateOpen(true);
                        }}
                        className="w-full sm:w-auto bg-[#4A3728] hover:bg-[#382a1e] text-white px-6 py-3.5 rounded-2xl font-bold text-sm shadow-lg shadow-amber-950/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                        <span>{isOwner ? 'Tambah Akun Baru' : 'Tambah Akun Kasir'}</span>
                    </button>
                </div>

                {/* Filter Bar & Search */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center mb-6">
                    {/* Tabs */}
                    <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
                        <button
                            onClick={() => setFilterTab('all')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                filterTab === 'all'
                                    ? 'bg-[#4A3728] text-white shadow-md'
                                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                            }`}
                        >
                            Semua ({users.filter(u => isOwner || u.role === 'kasir' || u.role === 'user').length})
                        </button>

                        {isOwner && (
                            <button
                                onClick={() => setFilterTab('admin')}
                                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                    filterTab === 'admin'
                                        ? 'bg-[#4A3728] text-white shadow-md'
                                        : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                                }`}
                            >
                                👑 Admin ({users.filter(u => u.role === 'admin').length})
                            </button>
                        )}

                        <button
                            onClick={() => setFilterTab('kasir')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                filterTab === 'kasir'
                                    ? 'bg-[#4A3728] text-white shadow-md'
                                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                            }`}
                        >
                            💼 Kasir ({users.filter(u => u.role === 'kasir' || u.role === 'user').length})
                        </button>

                        <button
                            onClick={() => setFilterTab('inactive')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                filterTab === 'inactive'
                                    ? 'bg-[#4A3728] text-white shadow-md'
                                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                            }`}
                        >
                            🚫 Nonaktif ({users.filter(u => u.is_active === false && (isOwner || u.role === 'kasir' || u.role === 'user')).length})
                        </button>
                    </div>

                    {/* Search Input */}
                    <div className="relative min-w-[220px]">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Cari nama / username..."
                            className="w-full px-4 py-2.5 pl-9 bg-white border border-gray-200 rounded-xl text-xs font-semibold outline-none focus:border-[#4A3728]"
                        />
                        <svg className="w-4 h-4 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-[28px] border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[650px]">
                            <thead>
                                <tr className="bg-gray-50/70 border-b border-gray-100">
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Karyawan / Akun</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Peran</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm">
                                {loading ? (
                                    <tr>
                                        <td colSpan="4" className="text-center py-12 text-gray-400">
                                            Memuat data pengguna...
                                        </td>
                                    </tr>
                                ) : visibleUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="text-center py-12 text-gray-400">
                                            Tidak ada akun yang sesuai dengan filter
                                        </td>
                                    </tr>
                                ) : (
                                    visibleUsers.map((u) => {
                                        const isCurrentUser = u.username === currentUser?.username;
                                        const roleBadge = u.role === 'owner'
                                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                                            : u.role === 'admin'
                                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                : 'bg-blue-50 text-blue-700 border-blue-200';

                                        return (
                                            <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                                                {/* User Info */}
                                                <td className="px-6 py-5">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-white text-sm shadow-sm ${
                                                            u.role === 'owner' ? 'bg-purple-600' : u.role === 'admin' ? 'bg-amber-600' : 'bg-blue-600'
                                                        }`}>
                                                            {(u.full_name || u.username).charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <p className="font-bold text-gray-900">{u.full_name || u.username}</p>
                                                                {isCurrentUser && (
                                                                    <span className="text-[10px] font-bold px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md">
                                                                        Anda
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="text-xs text-gray-400 font-medium">@{u.username}</p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Role */}
                                                <td className="px-6 py-5 text-center">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${roleBadge} capitalize`}>
                                                        {u.role === 'owner' ? '👑 Owner' : u.role === 'admin' ? '👑 Admin' : '💼 Kasir'}
                                                    </span>
                                                </td>

                                                {/* Status */}
                                                <td className="px-6 py-5 text-center">
                                                    {u.is_active !== false ? (
                                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                                            Aktif
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                                            Nonaktif
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Actions */}
                                                <td className="px-6 py-5 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {/* Reset Password */}
                                                        <button
                                                            onClick={() => {
                                                                setTargetUser(u);
                                                                setResetPasswordVal('');
                                                                setResetMsg('');
                                                            }}
                                                            className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                                                            title="Reset Password Pengguna"
                                                        >
                                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                                            </svg>
                                                            Reset Password
                                                        </button>

                                                        {/* Nonaktifkan / Aktifkan Toggle */}
                                                        {!isCurrentUser && u.role !== 'owner' && (
                                                            <button
                                                                onClick={() => handleToggleStatus(u)}
                                                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                                                                    u.is_active !== false
                                                                        ? 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200'
                                                                        : 'bg-green-50 hover:bg-green-100 text-green-700 border border-green-200'
                                                                }`}
                                                                title={u.is_active !== false ? 'Nonaktifkan Akun' : 'Aktifkan Kembali Akun'}
                                                            >
                                                                {u.is_active !== false ? 'Nonaktifkan' : 'Aktifkan'}
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Create User */}
            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl border border-gray-100">
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
                            <div>
                                <h3 className="text-lg font-extrabold text-gray-900">
                                    {isOwner ? 'Buat Akun Karyawan / Admin' : 'Buat Akun Kasir Baru'}
                                </h3>
                                <p className="text-xs text-gray-400 font-medium">Isi data akun untuk diberikan kepada staf</p>
                            </div>
                            <button
                                onClick={() => setIsCreateOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-2 rounded-xl"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleCreateUser} className="space-y-4">
                            {/* Role Selection (Owner only) */}
                            {isOwner ? (
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1.5">Peran / Role</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setNewRole('admin')}
                                            className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                                                newRole === 'admin'
                                                    ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-sm'
                                                    : 'bg-gray-50 border-gray-200 text-gray-500'
                                            }`}
                                        >
                                            👑 Administrator
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setNewRole('kasir')}
                                            className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                                                newRole === 'kasir'
                                                    ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-sm'
                                                    : 'bg-gray-50 border-gray-200 text-gray-500'
                                            }`}
                                        >
                                            💼 Kasir
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-3 bg-blue-50/70 rounded-xl text-xs text-blue-700 font-medium">
                                    Akun yang dibuat akan otomatis memiliki hak akses sebagai <strong>Kasir</strong>.
                                </div>
                            )}

                            {/* Full Name */}
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5">Nama Lengkap Karyawan</label>
                                <input
                                    type="text"
                                    value={newFullName}
                                    onChange={(e) => setNewFullName(e.target.value)}
                                    placeholder="Contoh: Budi Santoso"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 outline-none focus:border-[#4A3728] focus:bg-white"
                                    required
                                />
                            </div>

                            {/* Username */}
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5">Username Login</label>
                                <input
                                    type="text"
                                    value={newUsername}
                                    onChange={(e) => setNewUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                                    placeholder="Contoh: budi_kasir"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 outline-none focus:border-[#4A3728] focus:bg-white"
                                    required
                                />
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5">Password Awal</label>
                                <input
                                    type="text"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Minimal 4 karakter"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 outline-none focus:border-[#4A3728] focus:bg-white"
                                    required
                                />
                            </div>

                            {/* Error */}
                            {createError && (
                                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-bold">
                                    {createError}
                                </div>
                            )}

                            {/* Buttons */}
                            <div className="pt-2 flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateOpen(false)}
                                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={createLoading}
                                    className="flex-[2] py-3 bg-[#4A3728] hover:bg-[#382a1e] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    {createLoading ? 'Membuat Akun...' : 'Simpan & Berikan Akses'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Reset Password */}
            {targetUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-sm shadow-2xl border border-gray-100">
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
                            <div>
                                <h3 className="text-base font-extrabold text-gray-900">Reset Password</h3>
                                <p className="text-xs text-gray-400 font-medium">Akun: @{targetUser.username}</p>
                            </div>
                            <button
                                onClick={() => setTargetUser(null)}
                                className="text-gray-400 hover:text-gray-600 p-1 rounded-xl"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5">Password Baru</label>
                                <input
                                    type="text"
                                    value={resetPasswordVal}
                                    onChange={(e) => setResetPasswordVal(e.target.value)}
                                    placeholder="Masukkan password baru"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 outline-none focus:border-[#4A3728] focus:bg-white"
                                    required
                                    autoFocus
                                />
                            </div>

                            {resetMsg && (
                                <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-bold">
                                    {resetMsg}
                                </div>
                            )}

                            <div className="pt-2 flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setTargetUser(null)}
                                    className="flex-1 py-2.5 bg-gray-100 text-gray-700 text-xs font-bold rounded-xl"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={resetLoading}
                                    className="flex-1 py-2.5 bg-[#4A3728] text-white text-xs font-bold rounded-xl shadow-md cursor-pointer"
                                >
                                    {resetLoading ? 'Menyimpan...' : 'Update Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}

export default UserManagementView;
