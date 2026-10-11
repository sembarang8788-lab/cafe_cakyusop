const USERS_STORAGE_KEY = 'cak_yusop_registered_users';

const DEFAULT_USERS = {
    admin: { password: 'admin', role: 'admin', label: 'Administrator' },
    user: { password: 'user', role: 'user', label: 'Kasir' },
};

/**
 * Get all users from localStorage merged with defaults
 */
export function getStoredUsers() {
    try {
        const stored = localStorage.getItem(USERS_STORAGE_KEY);
        if (!stored) {
            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
            return { ...DEFAULT_USERS };
        }
        return JSON.parse(stored);
    } catch (e) {
        console.error('Error reading users from storage:', e);
        return { ...DEFAULT_USERS };
    }
}

/**
 * Save users dictionary to localStorage
 */
function saveUsers(users) {
    try {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (e) {
        console.error('Error saving users to storage:', e);
    }
}

/**
 * Authenticate user credentials
 */
export function authenticateUser(username, password) {
    const cleanUsername = username.trim().toLowerCase();
    const users = getStoredUsers();
    const user = users[cleanUsername];

    if (!user || user.password !== password) {
        return { success: false, message: 'Username atau password salah' };
    }

    return {
        success: true,
        user: {
            username: cleanUsername,
            role: user.role,
            label: user.label || (user.role === 'admin' ? 'Administrator' : 'Kasir'),
        },
    };
}

/**
 * Register a new account
 */
export function registerUser({ username, password, role }) {
    const cleanUsername = username.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanUsername || !cleanPassword) {
        return { success: false, message: 'Username dan password wajib diisi' };
    }

    if (cleanUsername.length < 3) {
        return { success: false, message: 'Username minimal 3 karakter' };
    }

    if (cleanPassword.length < 4) {
        return { success: false, message: 'Password minimal 4 karakter' };
    }

    const users = getStoredUsers();
    if (users[cleanUsername]) {
        return { success: false, message: `Username "${cleanUsername}" sudah digunakan!` };
    }

    const assignedRole = role === 'admin' ? 'admin' : 'user';
    const assignedLabel = assignedRole === 'admin' ? 'Administrator' : 'Kasir';

    users[cleanUsername] = {
        password: cleanPassword,
        role: assignedRole,
        label: assignedLabel,
        createdAt: new Date().toISOString(),
    };

    saveUsers(users);

    return {
        success: true,
        user: {
            username: cleanUsername,
            role: assignedRole,
            label: assignedLabel,
        },
    };
}

/**
 * Update existing account (change username, password)
 */
export function updateUserAccount(currentUsername, { newUsername, currentPassword, newPassword }) {
    const cleanCurrent = currentUsername.trim().toLowerCase();
    const cleanNewUser = newUsername ? newUsername.trim().toLowerCase() : cleanCurrent;
    const cleanCurrentPass = currentPassword ? currentPassword.trim() : '';
    const cleanNewPass = newPassword ? newPassword.trim() : null;

    const users = getStoredUsers();
    const user = users[cleanCurrent];

    if (!user) {
        return { success: false, message: 'Akun tidak ditemukan' };
    }

    // Verify current password
    if (user.password !== cleanCurrentPass) {
        return { success: false, message: 'Password saat ini salah' };
    }

    // If changing username to another name, check if taken
    if (cleanNewUser !== cleanCurrent && users[cleanNewUser]) {
        return { success: false, message: `Username "${cleanNewUser}" sudah digunakan akun lain!` };
    }

    if (cleanNewPass && cleanNewPass.length < 4) {
        return { success: false, message: 'Password baru minimal 4 karakter' };
    }

    const updatedUser = {
        ...user,
        password: cleanNewPass ? cleanNewPass : user.password,
    };

    if (cleanNewUser !== cleanCurrent) {
        delete users[cleanCurrent];
        users[cleanNewUser] = updatedUser;
    } else {
        users[cleanCurrent] = updatedUser;
    }

    saveUsers(users);

    return {
        success: true,
        user: {
            username: cleanNewUser,
            role: updatedUser.role,
            label: updatedUser.label,
        },
    };
}
