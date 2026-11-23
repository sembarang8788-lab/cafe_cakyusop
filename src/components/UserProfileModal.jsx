import { useState } from 'react';
import { updateUserAccount } from '../utils/authStorage';

function UserProfileModal({ isOpen, onClose, currentUser, onUserUpdated }) {
    const [newUsername, setNewUsername] = useState(currentUser?.username || '');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPass, setShowCurrentPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');

        if (!currentPassword) {
            setError('Masukkan password saat ini untuk konfirmasi perubahan');
            return;
        }

        if (newPassword && newPassword !== confirmPassword) {
            setError('Konfirmasi password baru tidak cocok');
            return;
        }

        if (newPassword && newPassword.length < 4) {
            setError('Password baru minimal 4 karakter');
            return;
        }

        setLoading(true);

        const result = await updateUserAccount(currentUser.username, {
            newUsername: newUsername.trim(),
            currentPassword,
            newPassword: newPassword ? newPassword.trim() : null,
        });

        setLoading(false);

        if (!result.success) {
            setError(result.message);
            return;
        }

        setSuccessMsg('Profil dan password berhasil diperbarui!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');

        if (onUserUpdated) {
            onUserUpdated(result.user);
        }

        setTimeout(() => {
            setSuccessMsg('');
            onClose();
        }, 1200);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl border border-gray-100 relative">
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-2xl ${currentUser?.role === 'admin' ? 'bg-amber-500' : 'bg-blue-500'} text-white flex items-center justify-center font-black text-base shadow-sm`}>
                            {currentUser?.username?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-lg font-extrabold text-[#4A3728]">Pengaturan Akun</h2>
                            <p className="text-xs text-gray-400 font-medium">Ubah username & password Anda</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-xl transition-all cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Role Display */}
                    <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 rounded-xl text-xs">
                        <span className="text-gray-500 font-medium">Peran / Role:</span>
                        <span className={`font-bold px-2 py-0.5 rounded-md ${currentUser?.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                            {currentUser?.label || (currentUser?.role === 'admin' ? 'Administrator' : 'Kasir')}
                        </span>
                    </div>

                    {/* Username Field */}
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1.5">Username Baru</label>
                        <input
                            type="text"
                            value={newUsername}
                            onChange={(e) => { setNewUsername(e.target.value); setError(''); }}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#4A3728] focus:bg-white rounded-xl text-sm font-semibold text-gray-800 outline-none transition-all"
                            placeholder="Username baru"
                            required
                        />
                    </div>

                    {/* Current Password Field */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-bold text-gray-600">Password Saat Ini <span className="text-red-500">*</span></label>
                        </div>
                        <div className="relative flex items-center">
                            <input
                                type={showCurrentPass ? 'text' : 'password'}
                                value={currentPassword}
                                onChange={(e) => { setCurrentPassword(e.target.value); setError(''); }}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#4A3728] focus:bg-white rounded-xl text-sm font-semibold text-gray-800 outline-none transition-all pr-11"
                                placeholder="Masukkan password sekarang"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowCurrentPass(!showCurrentPass)}
                                className="absolute right-3 text-gray-400 hover:text-gray-600 p-1"
                                tabIndex={-1}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={showCurrentPass ? "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" : "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"} />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* New Password Field (Optional) */}
                    <div className="pt-2 border-t border-gray-100">
                        <label className="block text-xs font-bold text-gray-600 mb-1.5">
                            Password Baru <span className="text-gray-400 font-normal">(kosongkan jika tidak ingin diubah)</span>
                        </label>
                        <div className="relative flex items-center">
                            <input
                                type={showNewPass ? 'text' : 'password'}
                                value={newPassword}
                                onChange={(e) => { setNewPassword(e.target.value); setError(''); }}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#4A3728] focus:bg-white rounded-xl text-sm font-semibold text-gray-800 outline-none transition-all pr-11"
                                placeholder="Password baru (opsional)"
                            />
                            <button
                                type="button"
                                onClick={() => setShowNewPass(!showNewPass)}
                                className="absolute right-3 text-gray-400 hover:text-gray-600 p-1"
                                tabIndex={-1}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={showNewPass ? "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" : "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"} />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Confirm Password Field */}
                    {newPassword && (
                        <div className="animate-fadeIn">
                            <label className="block text-xs font-bold text-gray-600 mb-1.5">Konfirmasi Password Baru</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#4A3728] focus:bg-white rounded-xl text-sm font-semibold text-gray-800 outline-none transition-all"
                                placeholder="Ulangi password baru"
                                required={!!newPassword}
                            />
                        </div>
                    )}

                    {/* Error / Success Feedback */}
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-bold flex items-center gap-2">
                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{error}</span>
                        </div>
                    )}

                    {successMsg && (
                        <div className="p-3 bg-green-50 border border-green-100 rounded-xl text-green-700 text-xs font-bold flex items-center gap-2">
                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span>{successMsg}</span>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="pt-3 flex gap-2.5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 py-3 px-4 bg-[#4A3728] hover:bg-[#3B2B1F] text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                            {loading ? (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <span>Simpan Perubahan</span>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default UserProfileModal;
