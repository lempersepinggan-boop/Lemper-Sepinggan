# Lemper Sepinggan Official (`www.lempersepinggan.com`)

Website resmi & katalog pemesanan **Lemper Sepinggan Balikpapan** (sejak 2015), dibangun dengan **React + Vite + TypeScript + Tailwind CSS** dan terhubung langsung ke WhatsApp resmi **0857-5227-5515**.

## Pengaturan Deploy Otomatis di Cloudflare Pages

Hubungkan repositori GitHub ini di **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, lalu gunakan konfigurasi berikut:

| Pengaturan | Nilai |
| --- | --- |
| **Production branch** | `main` |
| **Framework preset** | `React (Vite)` |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |
| **Root directory** | *(kosongkan)* |

### Environment Variables di Cloudflare Pages (**Settings → Variables and Secrets**)
Proyek ini sudah menyertakan `.node-version` (`22`). Variabel berikut dapat ditambahkan:
- `NODE_VERSION` = `22` *(opsional pengaman build)*
- `VITE_GA4_MEASUREMENT_ID` = `G-XXXXXXXXXX` *(Google Analytics 4)*
- `VITE_META_PIXEL_ID` = `123456789012345` *(Meta Pixel untuk iklan Instagram & Facebook)*
- `VITE_TIKTOK_PIXEL_ID` = `CXXXXXXXXXXXXXXXXXXX` *(TikTok Pixel untuk TikTok & Spark Ads)*

*(Setelah menambahkan variabel di Cloudflare Pages, lakukan **Retry deployment** atau push commit baru agar pixel aktif otomatis di seluruh halaman).*

### Custom Domain
Setelah deployment pertama menghasilkan URL `*.pages.dev`, masuk ke tab **Custom domains** pada proyek Cloudflare Pages dan tambahkan:
- `lempersepinggan.com`
- `www.lempersepinggan.com`

## Fitur Produksi yang Sudah Dikonfigurasi
- Routing SPA otomatis (`public/_redirects`) agar halaman tidak pernah 404 saat di-refresh.
- Header keamanan & cache CDN global (`public/_headers`) untuk pemuatan aset statis instan.
- SEO dasar (`robots.txt`, `sitemap.xml`, canonical URL, dan OpenGraph untuk `https://www.lempersepinggan.com/`).
