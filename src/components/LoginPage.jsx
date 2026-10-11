import { useState } from 'react';
import { authenticateUser, registerUser } from '../utils/authStorage';

function LoginPage({ onLogin }) {
    // Mode: 'login' | 'register'
    const [mode, setMode] = useState('login');

    // Form fields
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('user'); // 'user' (kasir) or 'admin'
    const [showPassword, setShowPassword] = useState(false);

    // Status states
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [shake, setShake] = useState(false);

    const triggerShake = () => {
        setShake(true);
        setTimeout(() => setShake(false), 500);
    };

    const handleSwitchMode = (newMode) => {
        setMode(newMode);
        setError('');
        setSuccessMessage('');
        setPassword('');
        setConfirmPassword('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        if (!username.trim() || !password.trim()) {
            setError('Username dan password wajib diisi');
            triggerShake();
            return;
        }

        if (mode === 'register') {
            if (password !== confirmPassword) {
                setError('Konfirmasi password tidak cocok');
                triggerShake();
                return;
            }
            if (password.length < 4) {
                setError('Password minimal 4 karakter');
                triggerShake();
                return;
            }
        }

        setIsLoading(true);

        // Simulate brief delay for smooth UX transition
        await new Promise((r) => setTimeout(r, 600));

        if (mode === 'login') {
            const result = authenticateUser(username, password);
            if (result.success) {
                onLogin(result.user);
            } else {
                setError(result.message);
                triggerShake();
                setIsLoading(false);
            }
        } else {
            // Register mode
            const result = registerUser({
                username,
                password,
                role,
            });

            if (result.success) {
                setSuccessMessage('Akun berhasil dibuat! Mengalihkan...');
                setTimeout(() => {
                    onLogin(result.user);
                }, 800);
            } else {
                setError(result.message);
                triggerShake();
                setIsLoading(false);
            }
        }
    };

    return (
        <div className="login-page">
            {/* Animated Background */}
            <div className="login-bg-pattern"></div>

            {/* Floating Elements */}
            <div className="login-float login-float-1">☕</div>
            <div className="login-float login-float-2">🫘</div>
            <div className="login-float login-float-3">☕</div>

            <div className={`login-card ${shake ? 'login-shake' : ''}`}>
                {/* Logo */}
                <div className="login-logo-wrapper">
                    <div className="login-logo">
                        <span>☕</span>
                    </div>
                    <div className="login-logo-ring"></div>
                </div>

                <h1 className="login-title">Cak Yusop</h1>
                <p className="login-subtitle">Premium Café Management System</p>

                {/* Tab Switcher: Masuk vs Daftar */}
                <div className="auth-tab-container">
                    <button
                        type="button"
                        onClick={() => handleSwitchMode('login')}
                        className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
                    >
                        Masuk
                    </button>
                    <button
                        type="button"
                        onClick={() => handleSwitchMode('register')}
                        className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
                    >
                        Daftar Akun
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {/* Username Field */}
                    <div className="login-field">
                        <label className="login-label">Username</label>
                        <div className="login-input-wrap">
                            <div className="login-input-icon">
                                <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <input
                                id="auth-username"
                                type="text"
                                value={username}
                                onChange={(e) => { setUsername(e.target.value); setError(''); }}
                                placeholder="Masukkan username"
                                className="login-input"
                                autoComplete="username"
                                autoFocus
                            />
                        </div>
                    </div>

                    {/* Role Selection (Hanya tampil saat Register) */}
                    {mode === 'register' && (
                        <div className="login-field animate-fadeIn">
                            <label className="login-label">Pilih Peran / Role Akun</label>
                            <div className="grid grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setRole('user')}
                                    className={`py-3 px-3 rounded-2xl border text-left transition-all cursor-pointer ${
                                        role === 'user'
                                            ? 'border-[#4A3728] bg-[#4A3728]/5 text-[#4A3728] font-bold shadow-sm'
                                            : 'border-gray-200 bg-gray-50/70 text-gray-500 hover:bg-gray-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-1.5 mb-1">
                                        <span className="text-base">💼</span>
                                        <span className="text-xs font-bold">Kasir</span>
                                    </div>
                                    <p className="text-[10px] text-gray-400 font-medium leading-tight">POS & Inventory</p>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setRole('admin')}
                                    className={`py-3 px-3 rounded-2xl border text-left transition-all cursor-pointer ${
                                        role === 'admin'
                                            ? 'border-amber-600 bg-amber-50 text-amber-900 font-bold shadow-sm'
                                            : 'border-gray-200 bg-gray-50/70 text-gray-500 hover:bg-gray-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-1.5 mb-1">
                                        <span className="text-base">👑</span>
                                        <span className="text-xs font-bold">Admin</span>
                                    </div>
                                    <p className="text-[10px] text-gray-400 font-medium leading-tight">Akses Semua Fitur</p>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Password Field */}
                    <div className="login-field">
                        <label className="login-label">Password</label>
                        <div className="login-input-wrap">
                            <div className="login-input-icon">
                                <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <input
                                id="auth-password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                                placeholder={mode === 'register' ? 'Minimal 4 karakter' : 'Masukkan password'}
                                className="login-input"
                                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="login-eye-btn"
                                tabIndex={-1}
                            >
                                {showPassword ? (
                                    <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                    </svg>
                                ) : (
                                    <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Confirm Password Field (Register only) */}
                    {mode === 'register' && (
                        <div className="login-field animate-fadeIn">
                            <label className="login-label">Konfirmasi Password</label>
                            <div className="login-input-wrap">
                                <div className="login-input-icon">
                                    <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                </div>
                                <input
                                    id="auth-confirm-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                                    placeholder="Ulangi password"
                                    className="login-input"
                                    autoComplete="new-password"
                                />
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className="login-error">
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Success Message */}
                    {successMessage && (
                        <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-xs font-bold flex items-center gap-2 animate-fadeIn">
                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span>{successMessage}</span>
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        id="auth-submit"
                        type="submit"
                        className="login-btn"
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <div className="login-spinner"></div>
                        ) : mode === 'login' ? (
                            <>
                                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                </svg>
                                Masuk
                            </>
                        ) : (
                            <>
                                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                </svg>
                                Buat Akun & Masuk
                            </>
                        )}
                    </button>
                </form>

                {/* Footer Switcher */}
                <div className="mt-5 text-center text-xs text-gray-500">
                    {mode === 'login' ? (
                        <p>
                            Belum punya akun?{' '}
                            <button
                                type="button"
                                onClick={() => handleSwitchMode('register')}
                                className="font-bold text-[#4A3728] hover:underline cursor-pointer"
                            >
                                Daftar di sini
                            </button>
                        </p>
                    ) : (
                        <p>
                            Sudah punya akun?{' '}
                            <button
                                type="button"
                                onClick={() => handleSwitchMode('login')}
                                className="font-bold text-[#4A3728] hover:underline cursor-pointer"
                            >
                                Masuk sekarang
                            </button>
                        </p>
                    )}
                </div>

                {/* Footer */}
                <div className="login-footer">
                    <p>V 2.1.0 • Cak Yusop POS</p>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
