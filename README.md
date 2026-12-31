# DRIP STREET

A full-stack streetwear, footwear, audio tech, and lifestyle e-commerce storefront featuring a dark neon-violet aesthetic, **24 curated products**, **8 categories**, **4 lookbook collections**, a **zero-dependency Node.js REST API backend**, and **automatic GitHub Pages static fallback** so every feature works both locally and online.

## Features

- **4 Lookbook Collections**: Midnight Cyber Drop, Sneaker Vault '26, Audio & Tech Lab, Urban Living & Scent
- **8 Categories & 24+ Products**: Fashion, Footwear, Electronics, Watches, Beauty, Home Decor, Bags & Carry, Accessories
- **Live Search, Filtering & Sorting**: Filter by category, collection, max price, and sort by featured, price, rating, or discount
- **Flash Deals Strip**: Live countdown timer highlighting limited-time drops
- **Quick View Modal**: Variant/size selector, stock indicator, and live customer reviews (read + submit)
- **Persistent Cart & Wishlist Drawers**: Quantity controls, free-shipping progress bar (above ₹999), and promo code engine (`DRIP10`, `WELCOME15`, `FLAT300`, `FREESHIP`)
- **Full Checkout Flow**: Shipping address form, payment method selection (UPI / Card / COD), and order confirmation
- **Authentication & Orders History**: Register/Login with salted `scrypt` password hashing and HMAC-signed session tokens (live API)
- **Add New Product (Seller Demo)**: Publish new items directly via `POST /api/products` (or localStorage on GitHub Pages)
- **Hybrid Backend Architecture**: Automatically uses `/api/*` when running `node server.js`, and switches to `data/seed.json` + `localStorage` on GitHub Pages

## Run Locally (Full-Stack with Backend API)

```bash
npm start
# Opens at http://localhost:3000
# API Health: http://localhost:3000/api/health
```

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service status & catalog counts |
| `GET` | `/api/storefront` | Collections, categories, promo codes & products |
| `GET` | `/api/products` | Filter/search/sort products (`?category=&collection=&q=&sort=&maxPrice=`) |
| `GET` | `/api/products/:id` | Single product detail |
| `POST` | `/api/products` | Add a new product |
| `POST` | `/api/products/:id/reviews` | Submit a customer review |
| `POST` | `/api/promo/validate` | Validate promo code |
| `POST` | `/api/auth/register` | Create user account |
| `POST` | `/api/auth/login` | Sign in & receive signed token |
| `GET` | `/api/auth/me` | Current user session |
| `POST` | `/api/orders` | Place an order |
| `GET` | `/api/orders` | List recent orders |
| `POST` | `/api/newsletter` | Newsletter signup |

## Deploy to GitHub Pages

This repository includes `.github/workflows/pages.yml` for one-click GitHub Pages deployment from the `main` branch.
