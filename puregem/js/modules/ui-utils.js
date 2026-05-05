/**
 * ============================================
 * PURE GEM - UI Utilities Module
 * Toast notifications, modals, theme, password toggle
 * ============================================
 */

// ── Theme Management ──
let theme = localStorage.getItem('pureGem_theme') || 'light';

export function getTheme() { return theme; }

export function toggleTheme() {
    theme = theme === 'light' ? 'dark' : 'light';
    applyTheme();
    localStorage.setItem('pureGem_theme', theme);
    return theme;
}

export function applyTheme() {
    document.body.className = theme;
    const icon = document.getElementById('themeIcon');
    if (icon) {
        icon.className = theme === 'light' 
            ? 'fas fa-moon text-xl icon-gold' 
            : 'fas fa-sun text-xl icon-gold';
    }
}

export function initTheme() {
    applyTheme();
}

// ── Toast Notifications ──
export function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    if (!toast || !toastMessage) return;

    const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
    toastMessage.innerHTML = `<i class="fas ${icon} mr-2"></i>${message}`;
    toast.style.background = type === 'success' 
        ? 'linear-gradient(135deg, #D4AF37, #B8860B)' 
        : 'linear-gradient(135deg, #C1272D, #8B1A1F)';
    toast.style.transform = 'translateY(0)';
    toast.style.opacity = '1';

    setTimeout(() => {
        toast.style.transform = 'translateY(150%)';
        toast.style.opacity = '0';
    }, 3000);
}

// ── Modal Management ──
export function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
}

export function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
}

export function initModalBackdrops() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) this.classList.remove('active');
        });
    });
}

// ── Password Visibility Toggle ──
export function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon = btn.querySelector('i');
    if (!input || !icon) return;

    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        input.type = 'password';
        icon.className = 'fas fa-eye';
    }
}

// ── Toggle Switch Helper ──
export function toggleSwitch(checkboxId, trackId) {
    const checkbox = document.getElementById(checkboxId);
    const track = document.getElementById(trackId);
    const thumbId = trackId.replace('toggleTrack_', 'toggleThumb_');
    const thumb = document.getElementById(thumbId);

    if (!checkbox || !track) return;

    checkbox.checked = !checkbox.checked;
    if (checkbox.checked) {
        track.style.background = '#EAB308';
        if (thumb) thumb.style.transform = 'translateX(20px)';
    } else {
        track.style.background = '#D1D5DB';
        if (thumb) thumb.style.transform = 'translateX(0px)';
    }
}

export function syncToggle(checkboxId, trackId, checked) {
    const track = document.getElementById(trackId);
    const thumbId = trackId.replace('toggleTrack_', 'toggleThumb_');
    const thumb = document.getElementById(thumbId);
    const checkbox = document.getElementById(checkboxId);

    if (checkbox) checkbox.checked = checked;
    if (track) track.style.background = checked ? '#EAB308' : '#D1D5DB';
    if (thumb) thumb.style.transform = checked ? 'translateX(20px)' : 'translateX(0px)';
}

// ── User Dropdown ──
export function toggleUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) dropdown.classList.toggle('hidden');
}

export function closeUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) dropdown.classList.add('hidden');
}

export function initUserDropdown() {
    document.addEventListener('click', function(e) {
        const menu = document.getElementById('userMenu');
        if (menu && !menu.contains(e.target)) closeUserDropdown();
    });
}

// ── Page Navigation ──
export function showPage(pageId) {
    const pages = ['homePage', 'adminPage'];
    pages.forEach(p => {
        const el = document.getElementById(p);
        if (el) el.style.display = p === pageId + 'Page' ? 'block' : 'none';
    });
    closeUserDropdown();
}
