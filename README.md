# Bersama FZ Hub — Pusat Pautan & Pembayaran Rasmi

Repo berasingan daripada `hab-agent` khas untuk:
- Halaman **Bio / Pautan Utama** (`/`) yang dikongsi sebagai link pendek di TikTok & media sosial.
- Pautan terus per aplikasi (`/go/<slug>`).
- **Pusat Pembayaran ToyyibPay FPX** (`/api/checkout`) supaya semua bayaran dipusatkan di satu tempat dan dipantau oleh Hab Agent.

## Deploy ke Vercel
1. Tolak repo ini ke GitHub (`bersama-fz-hub`).
2. Import di Vercel (Root Directory: `.`).
3. Tetapkan Environment Variables:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `TOYYIBPAY_SECRET_KEY`
   - `TOYYIBPAY_CATEGORY_CODE`
   - `NEXT_PUBLIC_SITE_URL`
