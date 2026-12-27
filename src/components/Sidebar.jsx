function Sidebar({ activeView, onNavigate, userRole, userLabel, username, onLogout, onOpenProfile }) {
    const isOwner = userRole === 'owner';
    const isAdmin = userRole === 'admin';
    const isKasir = userRole === 'kasir' || userRole === 'user';

    const allLinks = [
        {
            id: 'owner-dashboard',
            label: 'Pengawasan & Laporan',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M9 17v-6m4 6V7m4 10v-3M5 21h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
            ),
            roles: ['owner'] // Owner mengawasi admin dan menerima laporan kasir/admin
        },
        {
            id: 'pos',
            label: 'Point of Sale',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
            ),
            roles: ['kasir', 'user'] // POS hanya kasir; admin mengelola, owner mengawasi
        },
        {
            id: 'inventory',
            label: 'Inventori & Bahan',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 11m8 4V4.5" />
                </svg>
            ),
            roles: ['admin'] // Inventori dikelola admin dan dilaporkan ke owner
        },
        {
            id: 'report',
            label: 'Analisis & Laporan',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            ),
            roles: ['owner'] // Analisis keuangan khusus owner, admin tidak bisa melihat
        },
        {
            id: 'users',
            label: isOwner ? 'Pengawasan Pengguna' : 'Kelola Kasir',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            ),
            roles: ['owner', 'admin']
        }
    ];

    // Filter links based on user role
    const links = allLinks.filter(link => link.roles.includes(userRole));

    const roleColors = {
        owner: { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500', avatar: 'bg-purple-600' },
        admin: { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500', avatar: 'bg-amber-600' },
        kasir: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500', avatar: 'bg-blue-600' },
        user: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500', avatar: 'bg-blue-600' },
    };
    const rc = roleColors[userRole] || roleColors.kasir;

    return (
        <aside className="w-72 bg-white border-r border-gray-100 flex flex-col z-20 h-full overflow-y-auto custom-scroll">
            <div className="p-6">
                <h1 className="text-2xl font-extrabold text-[#4A3728] tracking-tight flex items-center gap-3">
                    <span className="p-2 bg-[#4A3728] text-white rounded-lg shadow-inner">☕</span>
                    Cak Yusop
                </h1>
                <div className="mt-2 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                        {isOwner ? 'Owner Dashboard' : isAdmin ? 'Admin Management' : 'Kasir POS'}
                    </span>
                </div>
            </div>

            {/* User Info Badge */}
            <div className="px-6 mb-2">
                <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl ${rc.bg} border border-opacity-20`}>
                    <div className={`w-9 h-9 rounded-xl ${rc.avatar} text-white flex items-center justify-center font-black text-sm shadow-sm`}>
                        {(username || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-gray-800 truncate capitalize">{username}</p>
                        <div className="flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full ${rc.dot}`}></span>
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${rc.text}`}>{userLabel}</span>
                        </div>
                    </div>
                    {/* Edit Profile & Password Button */}
                    <button
                        onClick={onOpenProfile}
                        title="Ubah Username / Password"
                        className="p-1.5 text-gray-400 hover:text-[#4A3728] hover:bg-white/80 rounded-xl transition-all cursor-pointer group"
                    >
                        <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </button>
                </div>
            </div>

            <nav className="flex-1 px-6 space-y-2 mt-4">
                {links.map(link => (
                    <button
                        key={link.id}
                        onClick={() => onNavigate(link.id)}
                        className={`sidebar-link w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl font-semibold text-gray-500 ${activeView === link.id ? 'active' : ''}`}
                    >
                        {link.icon}
                        {link.label}
                    </button>
                ))}
            </nav>

            <div className="p-6 space-y-4">
                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">System Health</span>
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    </div>
                    <p className="text-xs font-bold text-gray-700">Service Operational</p>
                    <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-[10px] text-gray-400 font-medium">V 2.2.0 • Cak Yusop POS</p>
                    </div>
                </div>

                {/* Logout Button */}
                <button
                    onClick={onLogout}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-medium text-gray-400 hover:text-red-500 hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all duration-200 cursor-pointer group"
                    title="Keluar dari sesi saat ini"
                >
                    <svg className="w-4 h-4 text-gray-400 group-hover:text-red-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    <span>Keluar</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
