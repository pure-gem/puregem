/**
 * ============================================
 * PURE GEM - Cart & Wishlist Service Module
 * Per-device private data (localStorage)
 * ============================================
 */

// ── State ──
let wishlist = JSON.parse(localStorage.getItem('pureGem_wishlist')) || [];
let cart = JSON.parse(localStorage.getItem('pureGem_cart')) || [];

// ── Getters ──
export function getWishlist() { return wishlist; }
export function getCart() { return cart; }

// ── Persist ──
function persist() {
    localStorage.setItem('pureGem_wishlist', JSON.stringify(wishlist));
    localStorage.setItem('pureGem_cart', JSON.stringify(cart));
}

// ── Wishlist Operations ──
export function toggleWishlist(productId) {
    const pid = String(productId);
    const index = wishlist.indexOf(pid);
    let action;

    if (index > -1) {
        wishlist.splice(index, 1);
        action = 'removed';
    } else {
        wishlist.push(pid);
        action = 'added';
    }
    persist();
    return { action, wishlist };
}

export function isInWishlist(productId) {
    return wishlist.includes(String(productId));
}

export function clearWishlist() {
    wishlist = [];
    persist();
}

// ── Cart Operations ──
export function addToCart(productId) {
    const pid = String(productId);
    const existing = cart.find(item => item.productId === pid);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ productId: pid, quantity: 1 });
    }
    persist();
    return { cart };
}

export function removeFromCart(productId) {
    cart = cart.filter(item => item.productId !== String(productId));
    persist();
    return { cart };
}

export function updateCartQuantity(productId, change) {
    const item = cart.find(item => item.productId === String(productId));
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.productId !== String(productId));
        }
    }
    persist();
    return { cart };
}

export function getCartTotal(products) {
    return cart.reduce((sum, item) => {
        const product = products.find(p => String(p.id) === item.productId);
        return sum + (product ? product.price * item.quantity : 0);
    }, 0);
}

export function getCartCount() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function clearCart() {
    cart = [];
    persist();
}
