/**
 * ============================================
 * PURE GEM - Data Service Module
 * Handles all Firebase Firestore operations
 * Products & Categories (shared data)
 * ============================================
 */

import { db, firestoreHelpers } from '../firebase-config.js';

const { collection, doc, setDoc, deleteDoc, onSnapshot, writeBatch } = firestoreHelpers;

// ── Default Data ──
export const defaultCategories = [
    { id: 1, name: 'Electronics', icon: 'fa-laptop' },
    { id: 2, name: 'Beauty', icon: 'fa-spa' },
    { id: 3, name: 'Home', icon: 'fa-house' },
    { id: 4, name: 'Gaming', icon: 'fa-gamepad' },
    { id: 5, name: 'Fashion', icon: 'fa-shirt' },
    { id: 6, name: 'Sports', icon: 'fa-futbol' },
    { id: 7, name: 'Books', icon: 'fa-book-open' },
    { id: 8, name: 'Toys', icon: 'fa-puzzle-piece' },
    { id: 9, name: 'Jewelry', icon: 'fa-gem' },
    { id: 10, name: 'Automotive', icon: 'fa-car-side' },
    { id: 11, name: 'Health', icon: 'fa-heart-pulse' },
    { id: 12, name: 'Food', icon: 'fa-utensils' },
    { id: 13, name: 'Music', icon: 'fa-music' },
    { id: 14, name: 'Art', icon: 'fa-palette' },
    { id: 15, name: 'Pets', icon: 'fa-paw' },
    { id: 16, name: 'Garden', icon: 'fa-leaf' },
    { id: 17, name: 'Office', icon: 'fa-briefcase' },
    { id: 18, name: 'Baby', icon: 'fa-baby' }
];

// ── State ──
let categories = [...defaultCategories];
let products = [];
let listenersActive = false;

// ── Getters ──
export function getCategories() { return categories; }
export function getProducts() { return products; }

// ── Product Operations ──
export async function saveProduct(product) {
    const id = String(product.id);
    await setDoc(doc(db, 'products', id), { ...product, id });
}

export async function deleteProduct(productId) {
    await deleteDoc(doc(db, 'products', String(productId)));
}

// ── Category Operations ──
export async function saveCategory(category) {
    await setDoc(doc(db, 'categories', String(category.id)), category);
}

export async function deleteCategory(categoryId) {
    await deleteDoc(doc(db, 'categories', String(categoryId)));
}

// ── Seed Default Categories (first run) ──
export async function seedDefaultCategories() {
    const batch = writeBatch(db);
    defaultCategories.forEach(c => {
        batch.set(doc(db, 'categories', String(c.id)), c);
    });
    await batch.commit();
}

// ── Real-time Listeners ──
export function startDataListeners(onProductsUpdate, onCategoriesUpdate) {
    if (listenersActive) return;
    listenersActive = true;

    // Products listener
    onSnapshot(collection(db, 'products'), snapshot => {
        products = snapshot.docs.map(d => ({
            showPrice: true,
            ...d.data(),
            id: d.id
        }));
        if (onProductsUpdate) onProductsUpdate(products);
    });

    // Categories listener
    onSnapshot(collection(db, 'categories'), async snapshot => {
        if (snapshot.empty) {
            await seedDefaultCategories();
        } else {
            categories = snapshot.docs.map(d => d.data());
            categories.sort((a, b) => (a.id || 0) - (b.id || 0));
            if (onCategoriesUpdate) onCategoriesUpdate(categories);
        }
    });
}

// ── Toggle Product Price Visibility ──
export async function toggleProductPriceVisibility(productId, productsList) {
    const product = productsList.find(p => String(p.id) === String(productId));
    if (!product) return null;
    const updated = {
        ...product,
        showPrice: product.showPrice === false ? true : false
    };
    await saveProduct(updated);
    return updated;
}
