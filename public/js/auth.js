// ===== CareerPilot AI Auth System (localStorage-based) =====

// ---------- Helpers ----------
function getUsers() {
    try { return JSON.parse(localStorage.getItem('rp_users') || '[]'); } catch (e) { return []; }
}
function saveUsers(users) {
    localStorage.setItem('rp_users', JSON.stringify(users));
}
function getSession() {
    try { return JSON.parse(localStorage.getItem('rp_session') || 'null'); } catch (e) { return null; }
}
function isLoggedIn() {
    return !!getSession();
}
function getCurrentUser() {
    return getSession();
}
function signOut() {
    localStorage.removeItem('rp_session');
    window.location.href = '/signin';
}

// ---------- Route Guard ----------
// Call this at the top of any protected page
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = '/signin?redirect=' + encodeURIComponent(window.location.pathname);
        return false;
    }
    return true;
}

// ---------- Navbar Auto-Update ----------
function updateNavbar() {
    const user = getCurrentUser();
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;

    // Remove old auth buttons (Sign In / Sign Up)
    navLinks.querySelectorAll('a[href="/signin"], a[href="/signup"]').forEach(a => a.remove());

    if (user) {
        // Logged in: show user name + Sign Out button
        const existing = navLinks.querySelector('.nav-user-info');
        if (!existing) {
            navLinks.insertAdjacentHTML('beforeend', `
                <span class="nav-user-info" style="
                    color: var(--accent, #3b82f6);
                    font-weight: 600;
                    font-size: 0.9rem;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    margin-left: 10px;
                ">
                    <i class="fas fa-user-circle"></i>
                    ${user.name || user.email.split('@')[0]}
                </span>
                <a href="#" onclick="signOut(); return false;" class="btn-outline" style="margin-left: 8px;">
                    <i class="fas fa-sign-out-alt"></i> Sign Out
                </a>
            `);
        }
    } else {
        // Not logged in: show Sign In / Sign Up
        navLinks.insertAdjacentHTML('beforeend', `
            <a href="/signin" class="btn-outline">Sign In</a>
            <a href="/signup" class="btn-primary">Sign Up</a>
        `);
    }
}

// ---------- Notification ----------
function showAuthNotification(message, type) {
    // Remove existing
    document.querySelectorAll('.auth-notification').forEach(n => n.remove());
    const div = document.createElement('div');
    div.className = 'auth-notification';
    div.textContent = message;
    const colors = { success: '#22c55e', error: '#ef4444', info: '#3b82f6' };
    div.style.cssText = `
        position: fixed; top: 20px; right: 20px;
        background: ${colors[type] || colors.info};
        color: white; padding: 14px 24px; border-radius: 10px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        z-index: 10001; font-weight: 500; font-size: 0.95rem;
        max-width: 320px; animation: slideInRight 0.3s ease;
    `;
    document.body.appendChild(div);
    setTimeout(() => { if (div.parentNode) div.remove(); }, 3500);
}

// Inject animation keyframes once
if (!document.getElementById('auth-keyframes')) {
    const style = document.createElement('style');
    style.id = 'auth-keyframes';
    style.textContent = `@keyframes slideInRight { from { transform: translateX(100px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`;
    document.head.appendChild(style);
}

// ---------- Sign Up Form ----------
function handleSignupForm() {
    const form = document.getElementById('signupForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = (document.getElementById('fullName') || {}).value?.trim();
        const email = (document.getElementById('email') || {}).value?.trim().toLowerCase();
        const password = (document.getElementById('password') || {}).value;
        const confirm = (document.getElementById('confirmPassword') || {}).value;
        const btn = form.querySelector('button[type="submit"]');

        if (!name || !email || !password || !confirm) {
            showAuthNotification('Please fill in all fields.', 'error');
            return;
        }
        if (password !== confirm) {
            showAuthNotification('Passwords do not match.', 'error');
            return;
        }
        if (password.length < 6) {
            showAuthNotification('Password must be at least 6 characters.', 'error');
            return;
        }

        const users = getUsers();
        if (users.find(u => u.email === email)) {
            showAuthNotification('An account with this email already exists. Please sign in.', 'error');
            return;
        }

        // Save new user
        const newUser = { name, email, password, createdAt: Date.now() };
        users.push(newUser);
        saveUsers(users);

        // Create session (don't store password in session)
        localStorage.setItem('rp_session', JSON.stringify({ name, email }));

        // Button feedback
        if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-check"></i> Account created!'; }
        showAuthNotification('Account created! Redirecting...', 'success');

        // Get redirect target
        const params = new URLSearchParams(window.location.search);
        const redirect = params.get('redirect') || '/create';
        setTimeout(() => { window.location.href = redirect; }, 1200);
    });
}

// ---------- Sign In Form ----------
function handleSigninForm() {
    const form = document.getElementById('signinForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const email = (document.getElementById('email') || {}).value?.trim().toLowerCase();
        const password = (document.getElementById('password') || {}).value;
        const btn = form.querySelector('button[type="submit"]');

        if (!email || !password) {
            showAuthNotification('Please enter your email and password.', 'error');
            return;
        }

        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            showAuthNotification('Invalid email or password. Please try again.', 'error');
            return;
        }

        // Create session
        localStorage.setItem('rp_session', JSON.stringify({ name: user.name, email: user.email }));

        if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-check"></i> Signed in!'; }
        showAuthNotification(`Welcome back, ${user.name}!`, 'success');

        const params = new URLSearchParams(window.location.search);
        const redirect = params.get('redirect') || '/create';
        setTimeout(() => { window.location.href = redirect; }, 1200);
    });
}

// ---------- Auto-Init ----------
document.addEventListener('DOMContentLoaded', function () {
    updateNavbar();
    handleSignupForm();
    handleSigninForm();
});

// ---------- Password Toggle ----------
window.togglePasswordVisibility = function(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const icon = btn.querySelector('i');
    if (input.type === 'password') {
        input.type = 'text';
        if (icon) {
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        }
    } else {
        input.type = 'password';
        if (icon) {
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }
};
