/**
 * ============================================
 * PURE GEM - Product Renderer Module
 * Product cards, product modal, image slider
 * ============================================
 */

import { isInWishlist } from './cart-service.js';

// ── Render Product Card ──
export function renderProductCard(product, wishlistIds) {
    const isWished = wishlistIds.includes(String(product.id));
    const mainImage = product.images && product.images.length > 0 
        ? product.images[0] 
        : 'https://via.placeholder.com/400';
    const showPrice = product.showPrice !== false;

    let priceHTML = '';
    if (showPrice) {
        priceHTML = `<span class="text-2xl font-bold price-text">$${product.price.toFixed(2)}</span>`;
        if (product.originalPrice) {
            priceHTML += `<span class="text-sm text-gray-400 line-through ml-2">$${product.originalPrice.toFixed(2)}</span>`;
        }
    }

    const saleBadge = product.originalPrice ? `<span class="absolute top-3 left-3 sale-badge">SALE</span>` : '';
    const imageCount = product.images && product.images.length > 1 
        ? `<span class="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm"><i class="fas fa-images mr-1"></i>${product.images.length}</span>` 
        : '';

    return `
    <div class="product-card card-bg rounded-xl overflow-hidden shadow-lg">
        <div class="relative">
            <img src="${mainImage}" alt="${product.name}" class="w-full h-52 object-cover cursor-pointer" onclick="window.pureGemApp.showProductModal('${product.id}')">
            ${saleBadge}
            <button onclick="window.pureGemApp.toggleWishlist('${product.id}')" 
                class="wishlist-btn absolute top-3 right-3 p-2.5 rounded-full transition-all shadow-md ${isWished ? 'active' : ''}" 
                style="border: 1px solid rgba(212, 175, 55, 0.3);">
                <i class="fas fa-heart ${isWished ? 'text-red-500' : ''}" style="${!isWished ? 'color: #D4AF37;' : ''}"></i>
            </button>
            ${imageCount}
        </div>
        <div class="p-5">
            <h3 class="font-bold text-lg mb-1 cursor-pointer hover:text-yellow-600 transition-colors brand-font" 
                onclick="window.pureGemApp.showProductModal('${product.id}')">${product.name}</h3>
            <p class="text-sm text-gray-500 mb-3"><i class="fas fa-tag mr-1 icon-gold text-xs"></i>${product.category}</p>
            <div class="flex items-center gap-2 mb-4">${priceHTML}</div>
            <div class="flex gap-2 mb-2">
                <button onclick="window.pureGemApp.addToCart('${product.id}')" 
                    class="flex-1 py-2.5 rounded-lg border-2 text-sm font-medium transition-all hover:shadow-md" 
                    style="border-color: var(--gold-primary); color: var(--gold-dark);">
                    <i class="fas fa-shopping-bag mr-1"></i> Add to Bag
                </button>
            </div>
            <a href="${product.affiliateLink}" target="_blank" 
                class="block w-full check-price-btn py-2.5 rounded-lg font-bold text-center text-sm">
                <i class="fas fa-arrow-up-right-from-square mr-1"></i> Check the Price Now
            </a>
        </div>
    </div>`;
}

// ── Product Modal State ──
let modalProduct = null;
let currentProductImages = [];
let currentImageIndex = 0;

// ── Show Product Modal ──
export function showProductModal(productId, products) {
    const product = products.find(p => String(p.id) === String(productId));
    if (!product) return;

    modalProduct = product;
    currentProductImages = product.images || [];
    currentImageIndex = 0;

    document.getElementById('modalProductName').textContent = product.name;

    const priceEl = document.getElementById('modalProductPrice');
    const origPriceEl = document.getElementById('modalProductOriginalPrice');

    if (product.showPrice !== false) {
        priceEl.textContent = '$' + product.price.toFixed(2);
        priceEl.style.display = '';
        origPriceEl.textContent = product.originalPrice ? '$' + product.originalPrice.toFixed(2) : '';
        origPriceEl.style.display = '';
    } else {
        priceEl.textContent = '';
        priceEl.style.display = 'none';
        origPriceEl.textContent = '';
        origPriceEl.style.display = 'none';
    }

    document.getElementById('modalProductDescription').textContent = product.description;
    document.getElementById('modalAffiliateLink').href = product.affiliateLink;

    updateModalImage();
    loadThumbnails();
    document.getElementById('productModal').classList.add('active');
}

export function getModalProduct() { return modalProduct; }

// ── Image Slider ──
function updateModalImage() {
    if (currentProductImages.length > 0) {
        const img = document.getElementById('modalMainImage');
        if (img) img.src = currentProductImages[currentImageIndex];

        const dotsContainer = document.getElementById('modalSliderDots');
        if (dotsContainer) {
            dotsContainer.innerHTML = currentProductImages.map((_, i) => 
                `<div class="slider-dot ${i === currentImageIndex ? 'active' : ''}" onclick="window.pureGemApp.goToImage(${i})"></div>`
            ).join('');
        }
    }
}

function loadThumbnails() {
    const container = document.getElementById('modalThumbnails');
    if (!container) return;

    if (currentProductImages.length > 1) {
        container.innerHTML = currentProductImages.map((img, i) => 
            `<img src="${img}" alt="Thumbnail ${i+1}" class="w-16 h-16 object-cover rounded-lg cursor-pointer border-2 ${i === currentImageIndex ? '' : 'border-transparent'} transition-all" 
                style="${i === currentImageIndex ? 'border-color: #D4AF37;' : ''}" 
                onclick="window.pureGemApp.goToImage(${i})">`
        ).join('');
    } else {
        container.innerHTML = '';
    }
}

export function goToImage(index) {
    currentImageIndex = index;
    updateModalImage();
    loadThumbnails();
}

export function prevImage() {
    if (currentProductImages.length === 0) return;
    currentImageIndex = (currentImageIndex - 1 + currentProductImages.length) % currentProductImages.length;
    updateModalImage();
    loadThumbnails();
}

export function nextImage() {
    if (currentProductImages.length === 0) return;
    currentImageIndex = (currentImageIndex + 1) % currentProductImages.length;
    updateModalImage();
    loadThumbnails();
}
