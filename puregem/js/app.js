/**
 * ============================================
 * PURE GEM - Main Application Module
 * Orchestrates all modules and initializes the app
 * ============================================
 */

import { db } from './firebase-config.js';
import {
    getCategories,
    getProducts,
    startDataListeners,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    toggleProductPriceVisibility
} from './modules/data-service.js';

import {
    getCurrentUser,
    isAdmin,
    login,
    register,
    loginWithGoogle,
    loginWithApple,
    logout,
    deleteUser
} from './modules/auth.js';

import {
    getWishlist,
    getCart,
    toggleWishlist as toggleWishlistService,
    addToCart as addToCartService,
    removeFromCart,
    updateCartQuantity,
    getCartTotal,
    getCartCount,
    isInWishlist
} from './modules/cart-service.js';

import {
    initTheme,
    toggleTheme,
    showToast,
    openModal,
    closeModal,
    togglePasswordVisibility,
    toggleSwitch,
    syncToggle,
    toggleUserDropdown,
    closeUserDropdown,
    initUserDropdown,
    initModalBackdrops,
    showPage
} from './modules/ui-utils.js';

import {
    renderProductCard,
    showProductModal,
    getModalProduct,
    goToImage,
    prevImage,
    nextImage
} from './modules/product-renderer.js';

import {
    showAdminTab,
    loadAdminProducts,
    toggleAdminProductPrice,
    openEditModal,
    saveEditedProduct,
    loadAdminCategories,
    addAdminCategory,
    deleteAdminCategory,
    loadAdminUsers,
    deleteAdminUser,
    loadAnalytics,
    handleImageUpload,
    renderImagePreviews,
    removeUploadedImage,
    addImageUrlInput,
    saveNewProduct,
    resetProductForm,
    deleteAdminProduct
} from './modules/admin-panel.js';

import { openLegal, closeLegal, initLegalModal } from './modules/legal.js';

// ── Global App State ──
let selectedCategory = 'All';
let products = [];
let categories = [];

// ── Initialize Application ──
document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initUserDropdown();
    initModalBackdrops();
    initLegalModal();
    updateUI();
    updateCounts();

    // Start Firebase listeners
    if (window._firebaseReady) {
        startDataListeners(onProductsUpdate, onCategoriesUpdate);
    } else {
        document.addEventListener('firebaseReady', () => {
            startDataListeners(onProductsUpdate, onCategoriesUpdate);
        });
    }
});

// ── Data Update Callbacks ──
function onProductsUpdate(newProducts) {
    products = newProducts;
    loadProducts();
    if (document.getElementById('adminProductsTab')?.style.display !== 'none') {
        loadAdminProducts(products, categories);
    }
    updateCounts();
}

function onCategoriesUpdate(newCategories) {
    categories = newCategories;
    loadCategories();
    if (document.getElementById('adminCategoriesList')) {
        loadAdminCategories(categories);
    }
    // Update category select in add product form
    const select = document.getElementById('productCategory');
    if (select) {
        select.innerHTML = categories.map(cat => `<option value="${cat.name}">${cat.name}</option>`).join('');
    }
}

// ── UI Update ──
function updateUI() {
    const user = getCurrentUser();
    const loggedOut = document.getElementById('loggedOutMenu');
    const loggedIn = document.getElementById('loggedInMenu');
    const userName = document.getElementById('userName');
    const adminBtn = document.getElementById('adminPanelBtn');
    const userNavItems = document.getElementById('userNavItems');
    const cartNavItem = document.getElementById('cartNavItem');

    if (user) {
        loggedOut.style.display = 'none';
        loggedIn.style.display = 'block';
        userName.textContent = user.name;
        userNavItems.style.display = 'block';
        cartNavItem.style.display = 'block';
        adminBtn.style.display = user.role === 'admin' ? 'block' : 'none';
    } else {
        loggedOut.style.display = 'block';
        loggedIn.style.display = 'none';
        userName.textContent = '';
        userNavItems.style.display = 'none';
        cartNavItem.style.display = 'none';
    }
}

function updateCounts() {
    const wishlistCount = document.getElementById('wishlistCount');
    const cartCount = document.getElementById('cartCount');
    if (wishlistCount) wishlistCount.textContent = getWishlist().length;
    if (cartCount) cartCount.textContent = getCartCount();
}

// ── Category & Product Loading ──
function loadCategories() {
    const container = document.getElementById('categoriesContainer');
    if (!container) return;

    let html = `<button onclick="window.pureGemApp.filterByCategory('All')" class="category-btn ${selectedCategory === 'All' ? 'active' : ''}">
        <i class="fas fa-border-all mr-2"></i> All
    </button>`;

    categories.forEach(cat => {
        html += `<button onclick="window.pureGemApp.filterByCategory('${cat.name}')" class="category-btn ${selectedCategory === cat.name ? 'active' : ''}">
            <i class="fas ${cat.icon} mr-2"></i> ${cat.name}
        </button>`;
    });

    container.innerHTML = html;
}

function filterByCategory(category) {
    selectedCategory = category;
    loadCategories();
    loadProducts();
}

function loadProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    let filtered = products;
    if (selectedCategory !== 'All') {
        filtered = products.filter(p => p.category === selectedCategory);
    }

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-16">
            <i class="fas fa-box-open text-7xl mb-4 empty-icon"></i>
            <p class="text-gray-500 text-lg">No products found</p>
        </div>`;
        return;
    }

    const wishlistIds = getWishlist();
    grid.innerHTML = filtered.map(product => renderProductCard(product, wishlistIds)).join('');
}

function searchProducts() {
    const query = (document.getElementById('searchInput')?.value || document.getElementById('mobileSearchInput')?.value || '').toLowerCase();
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    let filtered = products.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
    );

    if (selectedCategory !== 'All') {
        filtered = filtered.filter(p => p.category === selectedCategory);
    }

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-16">
            <i class="fas fa-magnifying-glass text-7xl mb-4 empty-icon"></i>
            <p class="text-gray-500 text-lg">No products found for "${query}"</p>
        </div>`;
        return;
    }

    const wishlistIds = getWishlist();
    grid.innerHTML = filtered.map(product => renderProductCard(product, wishlistIds)).join('');
}

// ── Wishlist ──
function toggleWishlist(productId) {
    const user = getCurrentUser();
    if (!user) {
        showToast('Please sign in to save to your wishlist', 'error');
        openModal('loginModal');
        return;
    }
    const result = toggleWishlistService(productId);
    showToast(result.action === 'added' ? 'Added to wishlist' : 'Removed from wishlist');
    updateCounts();
    loadProducts();
}

function addToWishlistFromModal() {
    const product = getModalProduct();
    if (product) toggleWishlist(product.id);
}

function showWishlistModal() {
    const user = getCurrentUser();
    if (!user) { openModal('loginModal'); return; }

    const container = document.getElementById('wishlistItems');
    const empty = document.getElementById('emptyWishlist');
    const wishlist = getWishlist();

    if (wishlist.length === 0) {
        if (container) container.innerHTML = '';
        if (empty) empty.style.display = 'block';
    } else {
        if (empty) empty.style.display = 'none';
        if (container) {
            container.innerHTML = wishlist.map(productId => {
                const product = products.find(p => String(p.id) === String(productId));
                if (!product) return '';
                const mainImage = product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/100';
                return `
                <div class="flex items-center gap-4 p-4 rounded-lg" style="border: 1px solid rgba(212, 175, 55, 0.3);">
                    <img src="${mainImage}" alt="${product.name}" class="w-20 h-20 object-cover rounded-lg">
                    <div class="flex-1">
                        <h4 class="font-bold brand-font">${product.name}</h4>
                        <p class="price-text font-bold text-lg">$${product.price.toFixed(2)}</p>
                    </div>
                    <div class="flex gap-2">
                        <button onclick="window.pureGemApp.addToCart('${product.id}')" class="px-4 py-2 rounded-lg btn-primary text-sm">
                            <i class="fas fa-shopping-bag"></i>
                        </button>
                        <button onclick="window.pureGemApp.toggleWishlist('${product.id}'); window.pureGemApp.showWishlistModal();" 
                            class="px-4 py-2 rounded-lg bg-red-500 text-white text-sm hover:bg-red-600">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>`;
            }).join('');
        }
    }
    openModal('wishlistModal');
}

// ── Cart ──
function addToCart(productId) {
    const user = getCurrentUser();
    if (!user) {
        showToast('Please sign in to add items to your bag', 'error');
        openModal('loginModal');
        return;
    }
    addToCartService(productId);
    updateCounts();
    showToast('Added to bag');
}

function addToCartFromModal() {
    const product = getModalProduct();
    if (product) addToCart(product.id);
}

function removeCartItem(productId) {
    removeFromCart(productId);
    updateCounts();
    showCartModal();
}

function updateCartQty(productId, change) {
    updateCartQuantity(productId, change);
    updateCounts();
    showCartModal();
}

function showCartModal() {
    const user = getCurrentUser();
    if (!user) { openModal('loginModal'); return; }

    const container = document.getElementById('cartItems');
    const empty = document.getElementById('emptyCart');
    const summary = document.getElementById('cartSummary');
    const cart = getCart();

    if (cart.length === 0) {
        if (container) container.innerHTML = '';
        if (empty) empty.style.display = 'block';
        if (summary) summary.style.display = 'none';
    } else {
        if (empty) empty.style.display = 'none';
        if (summary) summary.style.display = 'block';

        if (container) {
            container.innerHTML = cart.map(item => {
                const product = products.find(p => String(p.id) === String(item.productId));
                if (!product) return '';
                const mainImage = product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/100';
                return `
                <div class="flex items-center gap-4 p-4 rounded-lg" style="border: 1px solid rgba(212, 175, 55, 0.3);">
                    <img src="${mainImage}" alt="${product.name}" class="w-20 h-20 object-cover rounded-lg">
                    <div class="flex-1">
                        <h4 class="font-bold brand-font">${product.name}</h4>
                        <p class="price-text font-bold text-lg">$${product.price.toFixed(2)}</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <button onclick="window.pureGemApp.updateCartQty('${product.id}', -1)" 
                            class="w-8 h-8 rounded-full transition-all" style="border: 1px solid rgba(212, 175, 55, 0.5);">-</button>
                        <span class="w-8 text-center font-bold">${item.quantity}</span>
                        <button onclick="window.pureGemApp.updateCartQty('${product.id}', 1)" 
                            class="w-8 h-8 rounded-full transition-all" style="border: 1px solid rgba(212, 175, 55, 0.5);">+</button>
                    </div>
                    <button onclick="window.pureGemApp.removeCartItem('${product.id}')" 
                        class="px-3 py-2 rounded-lg bg-red-500 text-white text-sm hover:bg-red-600">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>`;
            }).join('');
        }

        const totalEl = document.getElementById('cartTotal');
        if (totalEl) totalEl.textContent = '$' + getCartTotal(products).toFixed(2);
    }
    openModal('cartModal');
}

// ── Auth Handlers ──
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe')?.checked || false;

    const result = login(email, password, rememberMe);
    if (result.success) {
        updateUI();
        closeModal('loginModal');
        showToast('Welcome back, ' + result.user.name + '!');
        document.getElementById('loginEmail').value = '';
        document.getElementById('loginPassword').value = '';
    } else {
        showToast(result.message, 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;

    const result = register(name, email, password);
    if (result.success) {
        updateUI();
        closeModal('registerModal');
        showToast('Welcome to PURE GEM, ' + name + '!');
        document.getElementById('registerName').value = '';
        document.getElementById('registerEmail').value = '';
        document.getElementById('registerPassword').value = '';
    } else {
        showToast(result.message, 'error');
    }
}

function handleGoogleLogin() {
    const result = loginWithGoogle();
    if (result.success) {
        updateUI();
        closeModal('loginModal');
        closeModal('registerModal');
        showToast('Successfully signed in with Google');
    }
}

function handleAppleLogin() {
    const result = loginWithApple();
    if (result.success) {
        updateUI();
        closeModal('loginModal');
        closeModal('registerModal');
        showToast('Successfully signed in with Apple');
    }
}

function handleLogout() {
    logout();
    updateUI();
    updateCounts();
    showPage('home');
    showToast('Logged out successfully');
}

// ── Admin Panel ──
function showAdminPage() {
    showPage('admin');
    showAdminTab('products');
    loadAdminProducts(products, categories);
}

// ── Expose API to window for HTML onclick handlers ──
window.pureGemApp = {
    // Navigation
    showPage,
    filterByCategory,
    showAdminPage,

    // Auth
    showLoginModal: () => openModal('loginModal'),
    showRegisterModal: () => openModal('registerModal'),
    handleLogin,
    handleRegister,
    handleGoogleLogin,
    handleAppleLogin,
    handleLogout,
    toggleUserDropdown,

    // Theme
    toggleTheme,

    // Products
    showProductModal: (id) => showProductModal(id, products),
    goToImage,
    prevImage,
    nextImage,
    searchProducts,

    // Wishlist
    toggleWishlist,
    addToWishlistFromModal,
    showWishlistModal,

    // Cart
    addToCart,
    addToCartFromModal,
    removeCartItem,
    updateCartQty,
    showCartModal,

    // Admin
    showAdminTab,
    loadAdminProducts: () => loadAdminProducts(products, categories),
    toggleAdminProductPrice: (id) => toggleAdminProductPrice(id, products),
    openEditModal: (id) => openEditModal(id, products, categories),
    saveEditedProduct: (e) => saveEditedProduct(e, products),
    loadAdminCategories: () => loadAdminCategories(categories),
    addAdminCategory: () => addAdminCategory(categories),
    deleteAdminCategory,
    loadAdminUsers,
    deleteAdminUser,
    loadAnalytics: () => loadAnalytics(products, categories),
    handleImageUpload,
    renderImagePreviews,
    removeUploadedImage,
    addImageUrlInput,
    saveNewProduct: (e) => saveNewProduct(e, db),
    resetProductForm,
    deleteAdminProduct,

    // Legal
    openLegal,
    closeLegal,

    // UI Utils
    closeModal,
    togglePasswordVisibility,
    toggleSwitch,
    syncToggle
};
