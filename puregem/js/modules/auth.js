/**
 * ============================================
 * PURE GEM - Authentication Module
 * User management: login, register, logout
 * LocalStorage-based auth (upgradeable to Firebase Auth)
 * ============================================
 */

// ── Default Admin ──
const defaultUsers = [
    { id: 1, name: 'Admin', email: 'admin@puregem.com', password: 'admin123', role: 'admin', joined: '2024-01-01' }
];

// ── State ──
let users = JSON.parse(localStorage.getItem('pureGem_users')) || [...defaultUsers];
let currentUser = null;

// ── Initialize from storage ──
function initAuth() {
    const remembered = localStorage.getItem('pureGem_rememberMe') === 'true';
    currentUser = remembered
        ? (JSON.parse(localStorage.getItem('pureGem_currentUser')) || null)
        : (JSON.parse(sessionStorage.getItem('pureGem_sessionUser')) || null);
}

// ── Getters ──
export function getCurrentUser() { return currentUser; }
export function getUsers() { return users; }
export function isAdmin() { return currentUser?.role === 'admin'; }

// ── Save to storage ──
function persistAuth() {
    localStorage.setItem('pureGem_users', JSON.stringify(users));
    localStorage.setItem('pureGem_currentUser', JSON.stringify(currentUser));
}

// ── Login ──
export function login(email, password, rememberMe = false) {
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return { success: false, message: 'Invalid email or password' };

    currentUser = user;
    if (rememberMe) {
        localStorage.setItem('pureGem_rememberMe', 'true');
    } else {
        localStorage.removeItem('pureGem_rememberMe');
        sessionStorage.setItem('pureGem_sessionUser', JSON.stringify(user));
    }
    persistAuth();
    return { success: true, user };
}

// ── Register ──
export function register(name, email, password) {
    if (users.find(u => u.email === email)) {
        return { success: false, message: 'Email already exists' };
    }

    const newUser = {
        id: users.length + 1,
        name,
        email,
        password,
        role: 'customer',
        joined: new Date().toISOString().split('T')[0]
    };

    users.push(newUser);
    currentUser = newUser;
    persistAuth();
    return { success: true, user: newUser };
}

// ── Social Login (Google) ──
export function loginWithGoogle() {
    const email = 'googleuser@gmail.com';
    let user = users.find(u => u.email === email);

    if (!user) {
        user = {
            id: users.length + 1,
            name: 'Google User',
            email,
            password: '',
            role: 'customer',
            joined: new Date().toISOString().split('T')[0],
            provider: 'google',
            avatar: 'https://lh3.googleusercontent.com/a/default-user'
        };
        users.push(user);
    }

    currentUser = user;
    localStorage.setItem('pureGem_rememberMe', 'true');
    persistAuth();
    return { success: true, user };
}

// ── Social Login (Apple) ──
export function loginWithApple() {
    const email = 'appleuser@icloud.com';
    let user = users.find(u => u.email === email);

    if (!user) {
        user = {
            id: users.length + 1,
            name: 'Apple User',
            email,
            password: '',
            role: 'customer',
            joined: new Date().toISOString().split('T')[0],
            provider: 'apple'
        };
        users.push(user);
    }

    currentUser = user;
    localStorage.setItem('pureGem_rememberMe', 'true');
    persistAuth();
    return { success: true, user };
}

// ── Logout ──
export function logout() {
    currentUser = null;
    localStorage.removeItem('pureGem_rememberMe');
    sessionStorage.removeItem('pureGem_sessionUser');
    persistAuth();
    return { success: true };
}

// ── Delete User ──
export function deleteUser(userId) {
    users = users.filter(u => u.id !== userId);
    persistAuth();
}

// ── Initialize on load ──
initAuth();
