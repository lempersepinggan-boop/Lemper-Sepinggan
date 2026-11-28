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

### Environment Variable (Opsional / Direkomendasikan)
Proyek ini sudah menyertakan `.node-version` (`22`). Jika ingin memastikan ulang di Cloudflare Pages (**Settings → Variables and Secrets**), tambahkan:
- `NODE_VERSION` = `22`

### Custom Domain
Setelah deployment pertama menghasilkan URL `*.pages.dev`, masuk ke tab **Custom domains** pada proyek Cloudflare Pages dan tambahkan:
- `lempersepinggan.com`
- `www.lempersepinggan.com`

## Fitur Produksi yang Sudah Dikonfigurasi
- Routing SPA otomatis (`public/_redirects`) agar halaman tidak pernah 404 saat di-refresh.
- Header keamanan & cache CDN global (`public/_headers`) untuk pemuatan aset statis instan.
- SEO dasar (`robots.txt`, `sitemap.xml`, canonical URL, dan OpenGraph untuk `https://www.lempersepinggan.com/`).
