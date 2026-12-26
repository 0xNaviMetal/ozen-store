# OZEN Store DZ

Minimalist editorial storefront & Cash-on-Delivery (69 Wilayas) order system built for **OZEN Store** (`@ozen.store.dz`), inspired by `chicandmodesty.com`.

## Features
- **3 Languages + Full RTL:** Français (`fr`), العربية (`ar`), English (`en`).
- **Flexible Catalog:** Starts cleanly with 1 signature piece and scales automatically as you add products and sections in `/admin`.
- **69 Algerian Wilayas COD Checkout:** Home & Stop-Desk delivery rates + instant WhatsApp order confirmation (`0795588216`).
- **Mobile-Friendly `/admin` Dashboard:** Manage Orders, Products (with gallery image upload), Sections, and 69-Wilaya Delivery Rates.

## Security Hardening Included
- **HTTP Security Headers (`public/_headers`):** `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS, and `X-Robots-Tag: noindex, nofollow` on `/admin`.
- **Authentication & Abuse Protection:** SHA-256 hashed local credentials, 2-hour session expiry, 5-attempt / 60s login & recovery lockout, hidden admin navigation for public visitors, strict URL & image MIME/size validation (`10 MB` max), and checkout phone + rate-limit checks.
- **Firestore Production Rules (`firestore.rules`):** Restricts customer order reading/updating/deleting strictly to verified admin accounts while allowing validated `status == 'new'` COD order creation.

## Local Development
```bash
npm install
npm run dev
```
Local dev fallback admin credentials (never shown in the live UI): `admin@ozen.dz` / `ozen2026`, recovery key `OZEN-REC-8472` (override via `VITE_ADMIN_EMAIL`, `VITE_ADMIN_LOCAL_PASSWORD`, `VITE_ADMIN_RECOVERY_KEY` or inside `/admin` → Settings).

## Free Production Deployment (Cloudflare Pages + Firebase + Cloudinary)
1. Create a free **Firebase Spark** project, enable **Firestore** + **Authentication > Email/Password**, add her verified admin account, and deploy [`firestore.rules`](./firestore.rules) in **Firestore → Rules**.
2. Create a free **Cloudinary** account with an unsigned upload preset.
3. Add the environment variables from [`.env.example`](./.env.example) in **Cloudflare Pages → Settings → Variables and Secrets**.
4. Build command: `npm run build` · Output directory: `dist`.
