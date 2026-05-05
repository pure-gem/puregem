/**
 * ============================================
 * PURE GEM - Admin Panel Module
 * Product management, categories, users, analytics
 * ============================================
 */

import { saveProduct, deleteProduct, saveCategory, deleteCategory, toggleProductPriceVisibility } from './data-service.js';
import { deleteUser, getUsers } from './auth.js';
import { showToast, openModal, closeModal, syncToggle } from './ui-utils.js';

// ── State ──
let uploadedImages = [];
let currentAdminTab = 'products';

// ── Show Admin Tab ──
export function showAdminTab(tab) {
    currentAdminTab = tab;
    document.querySelectorAll('.admin-content').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.admin-tab').forEach(el => el.classList.remove('active-tab'));

    const tabEl = document.getElementById(`admin${tab.charAt(0).toUpperCase() + tab.slice(1)}Tab`);
    if (tabEl) tabEl.style.display = 'block';

    const navBtn = document.querySelector(`.admin-tab[data-tab="${tab}"]`);
    if (navBtn) navBtn.classList.add('active-tab');
}

// ── Load Admin Products ──
export function loadAdminProducts(products, categories) {
    const tbody = document.getElementById('adminProductsTable');
    if (!tbody) return;

    if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-gray-400">No products yet. Add your first product!</td></tr>`;
        return;
    }

    tbody.innerHTML = products.map(product => {
        const mainImage = product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/50';
        const priceVisible = product.showPrice !== false;
        return `
        <tr style="border-bottom: 1px solid rgba(212, 175, 55, 0.15);">
            <td class="py-3 px-4"><img src="${mainImage}" alt="${product.name}" class="w-14 h-14 object-cover rounded-xl" style="border: 1px solid rgba(212, 175, 55, 0.3);"></td>
            <td class="py-3 px-4 font-semibold">${product.name}</td>
            <td class="py-3 px-4 text-sm text-gray-500">${product.category}</td>
            <td class="py-3 px-4 font-bold price-text">$${product.price.toFixed(2)}</td>
            <td class="py-3 px-4">
                <button onclick="window.pureGemApp.toggleAdminProductPrice('${product.id}')"
                    title="${priceVisible ? 'Hide price from customers' : 'Show price to customers'}"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all hover:scale-105"
                    style="${priceVisible
                        ? 'background:rgba(34,197,94,0.12);color:#16a34a;border:1px solid rgba(34,197,94,0.35);'
                        : 'background:rgba(156,163,175,0.12);color:#9ca3af;border:1px solid rgba(156,163,175,0.35);'};">
                    <i class="fas ${priceVisible ? 'fa-eye' : 'fa-eye-slash'}"></i>
                    ${priceVisible ? 'Visible' : 'Hidden'}
                </button>
            </td>
            <td class="py-3 px-4">
                <button onclick="window.pureGemApp.openEditModal('${product.id}')"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold mr-2 transition-all hover:shadow-md"
                    style="background:rgba(212,175,55,0.12);color:#B8860B;border:1px solid rgba(212,175,55,0.35);">
                    <i class="fas fa-pen-to-square"></i> Edit
                </button>
                <button onclick="window.pureGemApp.deleteAdminProduct('${product.id}')"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:shadow-md"
                    style="background:rgba(239,68,68,0.08);color:#dc2626;border:1px solid rgba(239,68,68,0.25);">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>`;
    }).join('');
}

// ── Toggle Product Price Visibility ──
export async function toggleAdminProductPrice(productId, products) {
    try {
        const updated = await toggleProductPriceVisibility(productId, products);
        if (updated) {
            showToast(updated.showPrice ? 'Price is now visible to customers' : 'Price is now hidden from customers');
        }
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}

// ── Open Edit Modal ──
export function openEditModal(productId, products, categories) {
    const product = products.find(p => String(p.id) === String(productId));
    if (!product) return;

    const catSelect = document.getElementById('editModalCategory');
    if (catSelect) {
        catSelect.innerHTML = categories.map(c =>
            `<option value="${c.name}" ${c.name === product.category ? 'selected' : ''}>${c.name}</option>`
        ).join('');
    }

    document.getElementById('editModalProductId').value = product.id;
    document.getElementById('editModalName').value = product.name;
    document.getElementById('editModalPrice').value = product.price;
    document.getElementById('editModalOriginalPrice').value = product.originalPrice || '';
    document.getElementById('editModalDescription').value = product.description;
    document.getElementById('editModalAffiliateLink').value = product.affiliateLink || '';
    document.getElementById('editModalImages').value = (product.images || []).join('\n');
    syncToggle('editModalShowPrice', 'toggleTrack_editModal', product.showPrice !== false);

    openModal('editProductModal');
}

// ── Save Edited Product ──
export async function saveEditedProduct(e, products) {
    e.preventDefault();
    const id = document.getElementById('editModalProductId').value;
    const existing = products.find(p => String(p.id) === String(id));
    if (!existing) return;

    const imagesRaw = document.getElementById('editModalImages').value;
    const images = imagesRaw.split('\n').map(s => s.trim()).filter(Boolean);

    if (images.length === 0) {
        showToast('Please add at least one image URL', 'error');
        return;
    }

    const updated = {
        ...existing,
        name: document.getElementById('editModalName').value,
        category: document.getElementById('editModalCategory').value,
        price: parseFloat(document.getElementById('editModalPrice').value),
        originalPrice: parseFloat(document.getElementById('editModalOriginalPrice').value) || null,
        description: document.getElementById('editModalDescription').value,
        affiliateLink: document.getElementById('editModalAffiliateLink').value,
        images,
        showPrice: document.getElementById('editModalShowPrice').checked
    };

    try {
        await saveProduct(updated);
        closeModal('editProductModal');
        showToast('Product updated successfully');
    } catch (err) {
        showToast('Error updating product: ' + err.message, 'error');
    }
}

// ── Load Admin Categories ──
export function loadAdminCategories(categories) {
    const container = document.getElementById('adminCategoriesList');
    if (!container) return;

    container.innerHTML = categories.map(cat => `
        <div class="flex items-center justify-between p-4 rounded-lg transition-all hover:shadow-md" style="border: 1px solid rgba(212, 175, 55, 0.3);">
            <div class="flex items-center gap-3">
                <i class="fas ${cat.icon} text-2xl icon-gold"></i>
                <span class="font-medium">${cat.name}</span>
            </div>
            <button onclick="window.pureGemApp.deleteAdminCategory(${cat.id})" 
                class="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-all">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

// ── Add Category ──
export async function addAdminCategory(categories) {
    const nameInput = document.getElementById('newCategoryInput');
    const iconInput = document.getElementById('newCategoryIcon');
    const name = nameInput.value.trim();
    const icon = iconInput.value.trim() || 'fa-tag';

    if (!name) {
        showToast('Please enter a category name', 'error');
        return;
    }
    if (categories.find(c => c.name.toLowerCase() === name.toLowerCase())) {
        showToast('Category already exists', 'error');
        return;
    }

    const newId = categories.length > 0 ? Math.max(...categories.map(c => c.id || 0)) + 1 : 1;
    const newCat = { id: newId, name, icon };

    try {
        await saveCategory(newCat);
        nameInput.value = '';
        iconInput.value = '';
        showToast('Category added successfully');
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}

// ── Delete Category ──
export async function deleteAdminCategory(categoryId) {
    if (confirm('Are you sure you want to delete this category?')) {
        try {
            await deleteCategory(categoryId);
            showToast('Category deleted');
        } catch (err) {
            showToast('Error: ' + err.message, 'error');
        }
    }
}

// ── Load Admin Users ──
export function loadAdminUsers() {
    const tbody = document.getElementById('adminUsersTable');
    if (!tbody) return;
    const users = getUsers();

    tbody.innerHTML = users.map(user => `
        <tr style="border-bottom: 1px solid rgba(212, 175, 55, 0.2);">
            <td class="py-3 px-4 font-medium">${user.name}</td>
            <td class="py-3 px-4">${user.email}</td>
            <td class="py-3 px-4">
                <span class="px-3 py-1 rounded-full text-xs font-bold ${user.role === 'admin' ? '' : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'}" 
                    style="${user.role === 'admin' ? 'background: linear-gradient(135deg, #D4AF37, #B8860B); color: white;' : ''}">
                    ${user.role === 'admin' ? '<i class="fas fa-crown mr-1"></i>' : ''}${user.role}
                </span>
            </td>
            <td class="py-3 px-4">${user.joined}</td>
            <td class="py-3 px-4">
                ${user.role !== 'admin' ? `
                    <button onclick="window.pureGemApp.deleteAdminUser(${user.id})" 
                        class="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-all">
                        <i class="fas fa-trash"></i>
                    </button>
                ` : ''}
            </td>
        </tr>
    `).join('');
}

// ── Delete User ──
export function deleteAdminUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        deleteUser(userId);
        loadAdminUsers();
        showToast('User deleted');
    }
}

// ── Load Analytics ──
export function loadAnalytics(products, categories) {
    const totalProducts = document.getElementById('totalProducts');
    const totalUsers = document.getElementById('totalUsers');
    const totalCategories = document.getElementById('totalCategories');
    const totalViews = document.getElementById('totalViews');

    if (totalProducts) totalProducts.textContent = products.length;
    if (totalUsers) totalUsers.textContent = getUsers().length;
    if (totalCategories) totalCategories.textContent = categories.length;
    if (totalViews) totalViews.textContent = Math.floor(Math.random() * 10000);
}

// ── Image Upload Handlers ──
export function handleImageUpload(event) {
    const files = event.target.files;
    Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            uploadedImages.push(e.target.result);
            renderImagePreviews();
        };
        reader.readAsDataURL(file);
    });
}

export function renderImagePreviews() {
    const container = document.getElementById('imagePreviewContainer');
    if (!container) return;

    container.innerHTML = uploadedImages.map((img, index) => `
        <div class="image-preview">
            <img src="${img}" alt="Preview ${index + 1}" class="w-24 h-24 object-cover rounded-lg" style="border: 1px solid rgba(212, 175, 55, 0.4);">
            <button type="button" onclick="window.pureGemApp.removeUploadedImage(${index})" class="remove-btn">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

export function removeUploadedImage(index) {
    uploadedImages.splice(index, 1);
    renderImagePreviews();
}

export function addImageUrlInput() {
    const container = document.getElementById('imageUrlInputs');
    const div = document.createElement('div');
    div.className = 'flex gap-2 mb-2';
    div.innerHTML = `
        <input type="url" placeholder="https://example.com/image.jpg" class="image-url-input flex-1 px-4 py-2.5 rounded-lg border dark:bg-gray-700" style="border-color: rgba(212, 175, 55, 0.3);">
        <button type="button" onclick="this.parentElement.remove()" class="px-4 py-2.5 bg-red-500 text-white rounded-lg hover:bg-red-600">
            <i class="fas fa-minus"></i>
        </button>
    `;
    container.appendChild(div);
}

// ── Save New Product ──
export async function saveNewProduct(e, dbInstance) {
    e.preventDefault();
    if (!dbInstance) {
        showToast('Firebase not ready yet, please try again', 'error');
        return;
    }

    const name = document.getElementById('productName').value;
    const category = document.getElementById('productCategory').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const originalPrice = parseFloat(document.getElementById('productOriginalPrice').value) || null;
    const description = document.getElementById('productDescription').value;
    const affiliateLink = document.getElementById('productAffiliateLink').value;
    const showPrice = document.getElementById('productShowPrice').checked;

    let images = [...uploadedImages];
    document.querySelectorAll('.image-url-input').forEach(input => {
        if (input.value.trim()) images.push(input.value.trim());
    });

    if (images.length === 0) {
        showToast('Please add at least one image', 'error');
        return;
    }

    // Get current products count for new ID
    const productsSnapshot = await import('./data-service.js').then(m => {
        return { products: m.getProducts() };
    });
    const newId = productsSnapshot.products.length > 0 
        ? Math.max(...productsSnapshot.products.map(p => parseInt(p.id) || 0)) + 1 
        : 1;

    const newProduct = {
        id: String(newId),
        name,
        category,
        price,
        originalPrice,
        description,
        images,
        affiliateLink,
        showPrice
    };

    try {
        await saveProduct(newProduct);
        showToast('Product added successfully');
        resetProductForm();
        showAdminTab('products');
    } catch (err) {
        showToast('Error saving product: ' + err.message, 'error');
    }
}

// ── Reset Product Form ──
export function resetProductForm() {
    document.getElementById('productForm').reset();
    document.getElementById('editProductId').value = '';
    document.getElementById('productFormTitle').innerHTML = '<span class="gradient-text">Add New Product</span>';
    syncToggle('productShowPrice', 'toggleTrack_addProduct', true);
    uploadedImages = [];
    document.getElementById('imagePreviewContainer').innerHTML = '';
    const container = document.getElementById('imageUrlInputs');
    container.innerHTML = `
        <div class="flex gap-2 mb-2">
            <input type="url" placeholder="https://example.com/image.jpg" class="image-url-input flex-1 px-4 py-2.5 rounded-lg border dark:bg-gray-700" style="border-color: rgba(212, 175, 55, 0.3);">
            <button type="button" onclick="window.pureGemApp.addImageUrlInput()" class="px-4 py-2.5 btn-primary rounded-lg">
                <i class="fas fa-plus"></i>
            </button>
        </div>
    `;
}

// ── Delete Product ──
export async function deleteAdminProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            await deleteProduct(productId);
            showToast('Product deleted');
        } catch (err) {
            showToast('Error deleting product: ' + err.message, 'error');
        }
    }
}
