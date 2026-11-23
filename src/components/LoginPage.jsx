import { useState } from 'react';
import { authenticateUser } from '../utils/authStorage';
import bgLoginImg from '../assets/hero-login.jpeg';
import baristaIllustration from '../assets/video_1.png';

function LoginPage({ onLogin }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [shake, setShake] = useState(false);

    const triggerShake = () => {
        setShake(true);
        setTimeout(() => setShake(false), 500);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!username.trim() || !password.trim()) {
            setError('Username dan password wajib diisi');
            triggerShake();
            return;
        }

        setIsLoading(true);

        try {
            const result = await authenticateUser(username, password);
            if (result.success) {
                onLogin(result.user);
            } else {
                setError(result.message || 'Username atau password salah');
                triggerShake();
            }
        } catch (err) {
            setError('Gagal masuk: ' + err.message);
            triggerShake();
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden font-sans">
            {/* 1. BACKGROUND UTAMA: Gambar 1.jpeg (Atmospheric Coffee Art) */}
            <div
                className="fixed inset-0 bg-cover bg-center bg-no-repeat filter brightness-[0.70] contrast-[1.1] scale-105 transform transition-transform duration-1000"
                style={{ backgroundImage: `url(${bgLoginImg})` }}
            />

            {/* Dark Vignette & Ambient Warmth Overlay */}
            <div className="fixed inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/70 backdrop-blur-[2px] pointer-events-none" />

            {/* Ambient Lighting Orbs */}
            <div className="fixed top-[-10%] left-[-5%] w-[450px] h-[450px] bg-amber-600/20 rounded-full blur-[130px] pointer-events-none" />
            <div className="fixed bottom-[-10%] right-[-5%] w-[450px] h-[450px] bg-[#4A3728]/40 rounded-full blur-[140px] pointer-events-none" />

            {/* 2. FOREGROUND CARD: Dual-Pane Showcase (Samping: video_1.png | Samping: Form Login) */}
            <div className={`w-full max-w-4xl bg-white/95 backdrop-blur-2xl rounded-[36px] sm:rounded-[42px] shadow-2xl shadow-black/80 border border-white/40 overflow-hidden flex flex-col md:flex-row relative z-10 transition-all ${shake ? 'login-shake' : ''}`}>

                {/* SISI SAMPING LOGIN: Gambar video_1.png (Barista Miniature Art) */}
                <div className="md:w-5/12 lg:w-1/2 relative bg-[#2A180E] overflow-hidden flex flex-col justify-between p-6 sm:p-8 min-h-[280px] sm:min-h-[360px] md:min-h-[580px]">
                    {/* Gambar Barista Miniatur */}
                    <img
                        src={baristaIllustration}
                        alt="Cak Yusop Barista Craft"
                        className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.96] contrast-[1.03] hover:scale-105 transition-transform duration-700 ease-out"
                    />

                    {/* Gradient halus di atas gambar untuk estetika */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/40 pointer-events-none" />

                    {/* Badge Branding Atas */}
                    <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-white shadow-md">
                            <span className="text-amber-400 text-sm">PT</span>
                            <span className="text-xs font-black tracking-wider uppercase">Cak Yusop</span>
                        </div>
                        <span className="text-[10px] font-bold text-amber-200/90 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
                            Coffee Cak Yusop
                        </span>
                    </div>

                    {/* Pesan Kopi Bawah */}
                    <div className="relative z-10 space-y-3">
                        <div className="p-4 rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 shadow-xl">
                            <p className="text-amber-100 text-xs sm:text-sm font-semibold italic leading-relaxed">
                                "Setiap tetesnya menyimpan cerita ,dari biji kopi yang disangrai hingga rasa yang tertinggal di lidah."
                            </p>
                            <div className="mt-2.5 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">
                                    Premium
                                </span>
                            </div>
                        </div>

                        {/* Fitur Highlights */}
                        <div className="flex flex-wrap gap-1.5 text-[10px] font-bold text-white/90">
                            <span className="px-2.5 py-1 rounded-lg bg-black/40 backdrop-blur-sm border border-white/10">
                                Murah
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-black/40 backdrop-blur-sm border border-white/10">
                                Berkualitas
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-black/40 backdrop-blur-sm border border-white/10">
                                Berkelas
                            </span>
                        </div>
                    </div>
                </div>

                {/* SISI FORM LOGIN */}
                <div className="md:w-7/12 lg:w-1/2 flex flex-col justify-between p-6 sm:p-10 lg:p-12 relative bg-white">
                    <div>
                        {/* Header Form */}
                        <div className="flex items-center gap-3.5 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#4A3728] to-[#2E1E14] text-white flex items-center justify-center text-2xl shadow-lg shadow-amber-950/25">
                                ☕
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Halaman Login</h2>
                                <p className="text-xs text-gray-400 font-medium">Point of Sale & Café Management</p>
                            </div>
                        </div>

                        {/* Akses Role Pill */}
                        <div className="mb-6 p-3 rounded-2xl bg-amber-50/70 border border-amber-100 flex items-center justify-between">
                            <span className="text-[11px] font-bold text-amber-900">Hak Akses:</span>
                            <div className="flex gap-1.5">
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-purple-100 text-purple-700">Owner</span>
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">Admin</span>
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-blue-100 text-blue-700">Kasir</span>
                            </div>
                        </div>

                        {/* Form Login */}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Username Field */}
                            <div>
                                <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wider mb-1.5 ml-1">
                                    Username
                                </label>
                                <div className="relative flex items-center">
                                    <div className="absolute left-4 text-gray-400">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </div>
                                    <input
                                        id="auth-username"
                                        type="text"
                                        value={username}
                                        onChange={(e) => { setUsername(e.target.value); setError(''); }}
                                        placeholder="Masukkan username"
                                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 focus:border-[#4A3728] focus:bg-white rounded-2xl text-sm font-semibold text-gray-800 outline-none transition-all shadow-sm"
                                        autoComplete="username"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {/* Password Field */}
                            <div>
                                <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wider mb-1.5 ml-1">
                                    Password
                                </label>
                                <div className="relative flex items-center">
                                    <div className="absolute left-4 text-gray-400">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    </div>
                                    <input
                                        id="auth-password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => { setPassword(e.target.value); setError(''); }}
                                        placeholder="Masukkan password"
                                        className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border border-gray-200 focus:border-[#4A3728] focus:bg-white rounded-2xl text-sm font-semibold text-gray-800 outline-none transition-all shadow-sm"
                                        autoComplete="current-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 text-gray-400 hover:text-gray-600 p-1.5 cursor-pointer"
                                        tabIndex={-1}
                                    >
                                        {showPassword ? (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Pesan Error */}
                            {error && (
                                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-bold flex items-center gap-2 animate-fadeIn">
                                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                    </svg>
                                    <span>{error}</span>
                                </div>
                            )}

                            {/* Tombol Submit */}
                            <button
                                id="auth-submit"
                                type="submit"
                                disabled={isLoading}
                                className="w-full mt-2 py-4 px-6 bg-gradient-to-r from-[#4A3728] via-[#5C3D2E] to-[#4A3728] hover:from-[#3B2A1E] hover:to-[#3B2A1E] text-white rounded-2xl font-bold text-sm shadow-xl shadow-amber-950/25 hover:shadow-amber-950/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                            >
                                {isLoading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                        </svg>
                                        <span>Login</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Footer Status */}
                    <div className="mt-8 pt-5 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-medium">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            <span>CafeIN</span>
                        </div>
                        <span className="font-semibold text-gray-500">Cak Yusop POS v2.2.0</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
