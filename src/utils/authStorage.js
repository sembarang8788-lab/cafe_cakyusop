import { supabase } from '../supabaseClient';

const USER_SESSION_KEY = 'cak_yusop_user';
const USERS_CACHE_KEY = 'cak_yusop_registered_users';

// Fallback lokal jika offline / sebelum Supabase sync
const DEFAULT_LOCAL_USERS = {
    owner: { password: 'owner123', role: 'owner', label: 'Owner / Pemilik', full_name: 'Pemilik Toko', is_active: true },
    admin: { password: 'admin123', role: 'admin', label: 'Administrator', full_name: 'Admin Utama', is_active: true },
    kasir: { password: 'kasir123', role: 'kasir', label: 'Kasir', full_name: 'Kasir 1', is_active: true },
};

/**
 * Get role display label
 */
export function getRoleLabel(role) {
    switch (role) {
        case 'owner':
            return 'Owner / Pemilik';
        case 'admin':
            return 'Administrator';
        case 'kasir':
        case 'user':
            return 'Kasir';
        default:
            return role;
    }
}

/**
 * Autentikasi user via Supabase users table (dengan fallback localStorage)
 */
export async function authenticateUser(username, password) {
    const cleanUsername = username.trim().toLowerCase();
    const cleanPassword = password.trim();

    try {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('username', cleanUsername)
            .single();

        if (error || !data) {
            // Coba fallback ke default local jika tabel Supabase belum dibuat / query kosong
            const localUsers = JSON.parse(localStorage.getItem(USERS_CACHE_KEY) || '{}');
            const merged = { ...DEFAULT_LOCAL_USERS, ...localUsers };
            const localUser = merged[cleanUsername];

            if (localUser && localUser.password === cleanPassword) {
                if (localUser.is_active === false) {
                    return { success: false, message: 'Akun Anda dinonaktifkan. Hubungi Admin atau Owner.' };
                }
                const sessionUser = {
                    id: 'local-' + cleanUsername,
                    username: cleanUsername,
                    role: localUser.role,
                    label: getRoleLabel(localUser.role),
                    full_name: localUser.full_name || cleanUsername,
                };
                localStorage.setItem(USER_SESSION_KEY, JSON.stringify(sessionUser));
                return { success: true, user: sessionUser };
            }

            return { success: false, message: 'Username atau password salah' };
        }

        // Cek password
        if (data.password !== cleanPassword) {
            return { success: false, message: 'Username atau password salah' };
        }

        // Cek status aktif
        if (data.is_active === false) {
            return { success: false, message: 'Akun Anda dinonaktifkan. Hubungi Admin atau Owner.' };
        }

        const sessionUser = {
            id: data.id,
            username: data.username,
            role: data.role === 'user' ? 'kasir' : data.role,
            label: getRoleLabel(data.role),
            full_name: data.full_name || data.username,
        };

        localStorage.setItem(USER_SESSION_KEY, JSON.stringify(sessionUser));
        return { success: true, user: sessionUser };

    } catch (err) {
        console.error('Auth error:', err);
        return { success: false, message: 'Terjadi kendala saat login: ' + err.message };
    }
}

/**
 * Fetch semua user dari Supabase
 */
export async function fetchUsersFromSupabase() {
    try {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.warn('Fetch users fallback:', err.message);
        // Fallback dummy
        return Object.entries(DEFAULT_LOCAL_USERS).map(([username, u], idx) => ({
            id: 'mock-' + idx,
            username,
            full_name: u.full_name,
            role: u.role,
            is_active: u.is_active,
            created_at: new Date().toISOString(),
        }));
    }
}

/**
 * Buat user baru di Supabase (oleh Owner atau Admin)
 */
export async function createUserInSupabase({ username, password, role, full_name }) {
    const cleanUsername = username.trim().toLowerCase();
    const cleanPassword = password.trim();
    const cleanRole = role === 'admin' ? 'admin' : (role === 'owner' ? 'owner' : 'kasir');

    try {
        const { data, error } = await supabase
            .from('users')
            .insert([{
                username: cleanUsername,
                password: cleanPassword,
                role: cleanRole,
                full_name: full_name?.trim() || cleanUsername,
                is_active: true
            }])
            .select();

        if (error) throw error;
        return { success: true, user: data[0] };
    } catch (err) {
        return { success: false, message: err.message };
    }
}

/**
 * Reset password user (oleh Owner atau Admin)
 */
export async function resetPasswordInSupabase(userId, newPassword) {
    try {
        const { error } = await supabase
            .from('users')
            .update({ password: newPassword.trim() })
            .eq('id', userId);

        if (error) throw error;
        return { success: true };
    } catch (err) {
        return { success: false, message: err.message };
    }
}

/**
 * Aktifkan / Nonaktifkan user
 */
export async function toggleUserStatusInSupabase(userId, newStatus) {
    try {
        const { error } = await supabase
            .from('users')
            .update({ is_active: newStatus })
            .eq('id', userId);

        if (error) throw error;
        return { success: true };
    } catch (err) {
        return { success: false, message: err.message };
    }
}

/**
 * Hapus user (opsional)
 */
export async function deleteUserInSupabase(userId) {
    try {
        const { error } = await supabase
            .from('users')
            .delete()
            .eq('id', userId);

        if (error) throw error;
        return { success: true };
    } catch (err) {
        return { success: false, message: err.message };
    }
}

/**
 * Update profil akun sendiri (ubah username / password sendiri)
 */
export async function updateUserAccount(currentUsername, { newUsername, currentPassword, newPassword }) {
    const cleanCurrent = currentUsername.trim().toLowerCase();
    const cleanNew = newUsername ? newUsername.trim().toLowerCase() : cleanCurrent;
    const cleanCurrentPass = currentPassword ? currentPassword.trim() : '';
    const cleanNewPass = newPassword ? newPassword.trim() : null;

    try {
        // Ambil user dari Supabase
        const { data: user, error: fetchErr } = await supabase
            .from('users')
            .select('*')
            .eq('username', cleanCurrent)
            .single();

        if (fetchErr || !user) {
            return { success: false, message: 'Akun tidak ditemukan' };
        }

        if (user.password !== cleanCurrentPass) {
            return { success: false, message: 'Password saat ini salah' };
        }

        const updates = {};
        if (cleanNew !== cleanCurrent) updates.username = cleanNew;
        if (cleanNewPass) updates.password = cleanNewPass;

        if (Object.keys(updates).length > 0) {
            const { error: updateErr } = await supabase
                .from('users')
                .update(updates)
                .eq('id', user.id);

            if (updateErr) throw updateErr;
        }

        const updatedSession = {
            id: user.id,
            username: cleanNew,
            role: user.role,
            label: getRoleLabel(user.role),
            full_name: user.full_name,
        };
        localStorage.setItem(USER_SESSION_KEY, JSON.stringify(updatedSession));

        return { success: true, user: updatedSession };
    } catch (err) {
        return { success: false, message: err.message };
    }
}
