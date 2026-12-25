# OZEN Store DZ

Minimalist editorial storefront & Cash-on-Delivery (69 Wilayas) order system built for **OZEN Store** (`@ozen.store.dz`), inspired by `chicandmodesty.com`.

## Features
- **3 Languages + Full RTL:** Français (`fr`), العربية (`ar`), English (`en`).
- **Flexible Catalog:** Starts cleanly with 1 signature piece and scales automatically as you add products and sections in `/admin`.
- **69 Algerian Wilayas COD Checkout:** Home & Stop-Desk delivery rates + instant WhatsApp order confirmation (`0795588216`).
- **Mobile-Friendly `/admin` Dashboard:** Manage Orders, Products (with phone gallery image upload), Sections, and 69-Wilaya Delivery Rates.

## Local Development
```bash
npm install
npm run dev
```
Default `/admin` local password: `ozen2026` (changeable via `VITE_ADMIN_LOCAL_PASSWORD`).

## Free Production Deployment (Cloudflare Pages + Firebase + Cloudinary)
1. Create a free **Firebase Spark** project (enable **Firestore** + **Authentication > Email/Password** and add her admin email/password).
2. Create a free **Cloudinary** account (create an unsigned upload preset).
3. Copy `.env.example` to `.env` (or add the variables in **Cloudflare Pages → Settings → Environment variables**).
4. Build command: `npm run build` · Output directory: `dist`.
5. For SPA routing (`/admin`), `public/_redirects` routes all paths to `/index.html`.
