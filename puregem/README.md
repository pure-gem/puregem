# PURE GEM - Premium Luxury Affiliate Store

A modular, Firebase-powered affiliate marketing website with luxury gold-themed design.

## Project Structure

```
puregem/
├── index.html              # Main HTML entry point (semantic, clean)
├── css/
│   └── styles.css          # All styles: luxury gold theme, components, utilities
├── js/
│   ├── firebase-config.js  # Firebase initialization & exports
│   ├── app.js              # Main application orchestrator
│   └── modules/
│       ├── data-service.js    # Firebase CRUD (products, categories)
│       ├── auth.js            # User authentication (localStorage-based)
│       ├── cart-service.js    # Cart & wishlist (localStorage)
│       ├── ui-utils.js        # Theme, toast, modals, toggles
│       ├── product-renderer.js # Product cards & modal
│       ├── admin-panel.js     # Admin dashboard functionality
│       └── legal.js           # Privacy, Terms, Contact
```

## Architecture

### Separation of Concerns
- **HTML**: Semantic structure only, no inline styles or scripts
- **CSS**: All visual styling in one file with CSS variables for theming
- **JavaScript**: Modular ES6 modules with clear responsibilities

### Data Flow
```
Firebase (shared)     LocalStorage (private per device)
├── Products  ◄──────  ├── Users (auth)
├── Categories         ├── Cart
                       └── Wishlist
```

### Module System
Uses native ES6 `import`/`export` with `type="module"` [^21^][^24^].

## Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Firestore Database
3. Update `js/firebase-config.js` with your config
4. Deploy using Firebase Hosting:

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

## Features

- **Real-time Products**: All visitors see the same products via Firebase
- **Per-User Cart/Wishlist**: Private data stored in localStorage
- **Admin Panel**: Manage products, categories, users, analytics
- **Social Login**: Google & Apple sign-in buttons (mock implementation)
- **Theme Toggle**: Light/Dark mode with CSS variables
- **Responsive**: Mobile-first design
- **Amazon Affiliate Ready**: Disclosure footer included

## Browser Support

Modern browsers supporting ES6 modules (Chrome 61+, Firefox 60+, Safari 10.1+, Edge 16+) [^24^].

## License

PURE GEMS Premium Luxury. All rights reserved.
