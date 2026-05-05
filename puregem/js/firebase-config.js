/**
 * ============================================
 * PURE GEM - Firebase Configuration Module
 * ES6 Modular Firebase v10 SDK
 * ============================================
 * This module initializes Firebase and exports
 * the db instance and Firestore helpers.
 * ============================================
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getFirestore,
    collection,
    doc,
    getDocs,
    setDoc,
    deleteDoc,
    onSnapshot,
    writeBatch,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ── Firebase Configuration ──
const firebaseConfig = {
    apiKey: "AIzaSyA2JUpfRnFfOnygrpiGJb-3xzmRzKRBpX4",
    authDomain: "puregem-9cd7c.firebaseapp.com",
    projectId: "puregem-9cd7c",
    storageBucket: "puregem-9cd7c.firebasestorage.app",
    messagingSenderId: "782304349425",
    appId: "1:782304349425:web:88ea73fa6a9056cb74ed50",
    measurementId: "G-JL8G2S3W8M"
};

// ── Initialize Firebase ──
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ── Firestore Helpers ──
const firestoreHelpers = {
    collection,
    doc,
    getDocs,
    setDoc,
    deleteDoc,
    onSnapshot,
    writeBatch,
    serverTimestamp
};

// ── Export for use in other modules ──
export { db, firestoreHelpers };

// ── Global exposure for legacy compatibility ──
window._db = db;
window._firestoreHelpers = firestoreHelpers;
window._firebaseReady = true;

// ── Dispatch ready event ──
document.dispatchEvent(new Event('firebaseReady'));
