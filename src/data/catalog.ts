import type { Product, ProductCategory, PromoCode } from '../types';

// Logo resmi Lemper Sepinggan Official
export const BRAND_LOGO_URL = '/assets/aistudio/Logo_Lemper_Sepinggan_HD_4x_5a02c858.png';

export const IMAGES = {
  heroMainDisplay: '/assets/aistudio/Traditional_Indonesian_Snack_Display_d5f924e7.png',
  lemperAyamSuwir: '/src/assets/images/hero_lemper_bakar_1795747945010.jpg',
  lemperAyamRica: '/src/assets/images/lemper_ayam_rica_red_1795749899813.jpg',
  lemperTunaPedas: '/src/assets/images/lemper_tuna_pedas_1795749903530.jpg',
  lemperRendangAyam: '/src/assets/images/lemper_rendang_ayam_1795749904512.jpg',
  lemperPaketMix10: '/src/assets/images/lemper_paket_mix_10_1795749905497.jpg',
  donatGanal: '/assets/aistudio/Gourmet_Donuts_in_a_Rustic_Bakery_Tray_24aa8f1d.png',
} as const;

export const CATEGORIES: ProductCategory[] = [
  'Semua',
  'Lemper Bakar',
  'Kue Tradisional',
  'Bakpao & Mantau',
  'Bakery',
  'Pastry',
  'Onigiri',
];

export interface RetailPartner {
  id: string;
  name: string;
  segment: string;
  logoSrc: string;
  imgClass?: string;
}

export const RETAIL_PARTNERS: RetailPartner[] = [
  {
    id: 'indomaret',
    name: 'Indomaret',
    segment: 'Ritel Modern Nasional',
    logoSrc: '/assets/aistudio/Logo_Indomaret_5bf17501.png',
    imgClass: 'w-full h-full object-contain scale-[1.12]',
  },
  {
    id: 'alfamart',
    name: 'Alfamart',
    segment: 'Ritel Modern Nasional',
    logoSrc: '/assets/aistudio/logo_alfamart_bfd306ee.png',
    imgClass: 'w-full h-full object-contain p-1',
  },
  {
    id: 'alfamidi',
    name: 'Alfamidi',
    segment: 'Ritel Modern Nasional',
    logoSrc: '/assets/aistudio/Logo_Alfamidi_8bfbdd7e.png',
    imgClass: 'w-full h-full object-contain p-1',
  },
  {
    id: 'maxi-lux',
    name: 'Maxi Lux',
    segment: 'Ritel Modern Balikpapan',
    logoSrc: '/assets/aistudio/logo_Maxi_Lux_f499aec7.jpg',
    imgClass: 'w-full h-full object-contain p-0.5',
  },
  {
    id: 'yova-bakery',
    name: 'Yova Bakery',
    segment: 'Mitra Bakery Lokal',
    logoSrc: '/assets/aistudio/logo_Yova_Bakery_ce1a6c22.jpg',
    imgClass: 'w-full h-full object-contain p-0.5',
  },
  {
    id: 'ava-frozen',
    name: 'AVA Frozen',
    segment: 'Mitra Frozen & Ritel',
    logoSrc: '/assets/aistudio/logo_AVA_Frozen_e3afb90d.jpg',
    imgClass: 'w-full h-full object-cover',
  },
];

export interface CompanyMilestone {
  year: string;
  title: string;
  detail: string;
  posterSrc?: string;
  posterAlt?: string;
  posterLabel?: string;
}

export const COMPANY_MILESTONES: CompanyMilestone[] = [
  {
    year: '2015',
    title: 'Berawal dari Dapur Rumahan Tanpa Outlet',
    detail:
      'Memulai perjalanan di Balikpapan dengan satu menu andalan: Lemper Bakar. Seluruh pemasaran awal dijalankan secara organik melalui Facebook dan Instagram.',
  },
  {
    year: '2018',
    title: 'Dijual di 5 outlet milik PT Boga Jaya di Bandara SAMS Sepinggan Balikpapan.',
    detail:
      'Tahun ini menjadi titik balik Lemper Sepinggan menjadi lemper yang paling dicari di Bandara Sepinggan Balikpapan, dan menjadi oleh-oleh khas Balikpapan.',
  },
  {
    year: '2019',
    title: 'Menembus Jaringan Ritel Modern Nasional',
    detail:
      'Diterima oleh Indomaret dan dipercaya memasok lemper di lebih dari 50 toko Indomaret Balikpapan dan Samarinda. Setahun kemudian, ONIGIRI SUGOI, nasi kepal Jepang buatan Lemper Sepinggan terpilih menjadi pemasok Onigiri di Indomaret (2021 - 2023) di 3 kota yaitu Samarinda, Balikpapan, dan Manado.',
  },
  {
    year: '2023',
    title: 'Menjalin Kerjasama dengan Alfamart dan Alfamidi',
    detail:
      'Usaha Lemper Sepinggan dipercaya ritel papan atas Indonesia yaitu Alfamart dan Alfamidi, sebagai suplier produk lemper, jajanan pasar, onigiri, bakpao, bakery, dan pastry.',
  },
  {
    year: '2026',
    title: 'Merambah Usaha Bakery dan Pastry',
    detail:
      'Produk semakin berkembang dan varian bertambah. Selain lemper bakar yang menjadi signature, diam-diam Lemper Sepinggan juga memproduksi Jajanan Pasar, Bakpao, Bakery dan Pastry yang dipasarkan B2B ke ritel modern nasional dan lokal.',
  },
  {
    year: '2027',
    title: 'Semakin Dekat dengan Pecinta Ngopi',
    detail:
      'Tahun ini Lemper Sepinggan membuka kemitraan dengan kafe nasional dan lokal, untuk pengadaan kue tradisional premium standar kafe dan hotel, donat, bakpao, mantau dan bakery. Konsep yang ditawarkan cukup menarik karena bisa sistem konsinyasi yang membuat pemilik kafe yang bekerjasama dengan Lemper Sepinggan bisa menekan angka risiko retur barang dan menekan cost produksi kafe secara sangat signifikan.',
    posterSrc: '/assets/aistudio/Bapao_Balikpapan_Fresh___Frozen_2b21095a.png',
    posterAlt: 'Poster Bapao Balikpapan Fresh & Frozen — Lemper Sepinggan',
    posterLabel: 'Poster Bapao Balikpapan Fresh & Frozen',
  },
];

export const PROMO_CODES: PromoCode[] = [
  {
    code: 'SEPINGGAN10',
    title: 'Diskon 10% Paket Rapat & Keluarga',
    description: 'Potongan 10% (maks. Rp 30.000) untuk minimum belanja Rp 100.000.',
    type: 'percent',
    value: 10,
    minSubtotal: 100000,
    maxDiscount: 30000,
  },
  {
    code: 'HEMAT15',
    title: 'Potongan Langsung Rp 15.000',
    description: 'Berlaku untuk semua lini produk dengan minimum belanja Rp 150.000.',
    type: 'fixed',
    value: 15000,
    minSubtotal: 150000,
  },
  {
    code: 'ONGKIRBPN',
    title: 'Gratis Ongkir Kurir Balikpapan',
    description: 'Bebas biaya pengiriman area Kota Balikpapan min. pembelian 20 pcs produk apa saja.',
    type: 'shipping',
    value: 12000,
    minSubtotal: 0,
    minQty: 20,
  },
  {
    code: 'FOLLOWLS10',
    title: 'Diskon 10% Khusus Follower @lempersepinggan',
    description:
      'Potongan 10% (maks. Rp 25.000) khusus pengikut Instagram & TikTok @lempersepinggan, min. belanja Rp 75.000.',
    type: 'percent',
    value: 10,
    minSubtotal: 75000,
    maxDiscount: 25000,
  },
];

export const PRODUCTS: Product[] = [
  // LEMPER BAKAR
  {
    id: 'lemper-ayam-suwir',
    name: 'Lemper Bakar Ayam Suwir',
    category: 'Lemper Bakar',
    shortNote: 'Signature sejak 2015 · Gurih & harum daun pisang',
    description:
      'Ketan pulen pilihan berbalut aroma daun pisang panggang dengan isian ayam suwir berbumbu rempah khas Lemper Sepinggan. Menu perintis sejak 2015 yang tetap menjadi favorit utama.',
    price: 11000,
    unitLabel: 'per pcs',
    image: IMAGES.lemperAyamSuwir,
    imageAlt: 'Lemper Bakar isi Ayam Suwir bumbu gurih dibungkus daun pisang panggang',
    highlight: 'Terlaris',
    isBestSeller: true,
    variants: [
      { id: 'satuan', label: 'Satuan (1 pcs)', priceDelta: 0 },
      { id: 'box-5', label: 'Box Isi 5 pcs', priceDelta: 41000 },
      { id: 'box-10', label: 'Box Isi 10 pcs (Hemat)', priceDelta: 89000 },
    ],
  },
  {
    id: 'lemper-ayam-rica',
    name: 'Lemper Bakar Ayam Rica',
    category: 'Lemper Bakar',
    shortNote: 'Perpaduan pedas cabe merah, cabe keriting dan bawang putih yang dimasak dengan sempurna',
    description:
      'Perpaduan pedas cabe merah, cabe keriting dan bawang putih yang dimasak dengan sempurna, dibalut ketan santan gurih dan dipanggang harum dalam daun pisang.',
    price: 11000,
    unitLabel: 'per pcs',
    image: IMAGES.lemperAyamRica,
    imageAlt: 'Lemper Bakar isi Ayam Rica merah pedas',
    isBestSeller: true,
    variants: [
      { id: 'satuan', label: 'Satuan (1 pcs)', priceDelta: 0 },
      { id: 'box-5', label: 'Box Isi 5 pcs', priceDelta: 41000 },
      { id: 'box-10', label: 'Box Isi 10 pcs (Hemat)', priceDelta: 89000 },
    ],
  },
  {
    id: 'lemper-tuna-pedas',
    name: 'Lemper Bakar Tuna Pedas',
    category: 'Lemper Bakar',
    shortNote: 'Tuna suwir merah sambal · Cita rasa pedas gurih',
    description:
      'Isian suwiran ikan tuna segar yang dimasak perlahan bersama sambal cabai merah dan rempah Nusantara, dibalut ketan lembut dan dipanggang harum.',
    price: 12000,
    unitLabel: 'per pcs',
    image: IMAGES.lemperTunaPedas,
    imageAlt: 'Lemper Bakar isi Tuna Suwir Pedas merah sambal',
    variants: [
      { id: 'satuan', label: 'Satuan (1 pcs)', priceDelta: 0 },
      { id: 'box-5', label: 'Box Isi 5 pcs', priceDelta: 45000 },
      { id: 'box-10', label: 'Box Isi 10 pcs (Hemat)', priceDelta: 98000 },
    ],
  },
  {
    id: 'lemper-rendang-ayam',
    name: 'Lemper Bakar Rendang Ayam',
    category: 'Lemper Bakar',
    shortNote: 'Rendang ayam kecoklatan · Kaya rempah Nusantara',
    description:
      'Suwiran ayam dimasak perlahan bersama santan dan bumbu rendang kecoklatan yang pekat serta kaya rempah, berpadu lembut dengan ketan bakar.',
    price: 12000,
    unitLabel: 'per pcs',
    image: IMAGES.lemperRendangAyam,
    imageAlt: 'Lemper Bakar isi Rendang Ayam kecoklatan berbumbu pekat',
    variants: [
      { id: 'satuan', label: 'Satuan (1 pcs)', priceDelta: 0 },
      { id: 'box-5', label: 'Box Isi 5 pcs', priceDelta: 45000 },
      { id: 'box-10', label: 'Box Isi 10 pcs (Hemat)', priceDelta: 98000 },
    ],
  },
  {
    id: 'paket-hampers-lemper-10',
    name: 'Paket Mix Lemper Bakar (Isi 10)',
    category: 'Lemper Bakar',
    shortNote: 'Promo Hemat · Semua varian rasa lengkap dalam satu box',
    description:
      'Kotak spesial berisi 10 pcs Lemper Bakar campuran rasa favorit Lemper Sepinggan. Cocok untuk hantaran, acara keluarga, dan suguhan rapat.',
    price: 100000,
    originalPrice: 120000,
    unitLabel: 'per box (10 pcs)',
    image: IMAGES.lemperPaketMix10,
    imageAlt: 'Paket Mix Lemper Bakar isi 10 pcs aneka isian',
    imagePosition: 'object-[center_85%]',
    highlight: 'Hemat Hingga Rp 20.000',
    isBestSeller: true,
    isPromo: true,
  },

  // KUE TRADISIONAL
  {
    id: 'pastel-risoles-classic',
    name: 'Pastel & Risoles Klasik',
    category: 'Kue Tradisional',
    shortNote: 'Kulit renyah · Isian sayur telur & ragout creamy',
    description:
      'Pilihan jajanan tradisional gurih dengan kulit renyah tipis dan isian penuh. Tersedia Pastel Sayur Telur, Risoles Ragout Ayam, atau Risoles Smoked Beef Mayo.',
    price: 8000,
    unitLabel: 'per pcs',
    isBestSeller: true,
    variants: [
      { id: 'pastel', label: 'Pastel Sayur & Telur', priceDelta: 0 },
      { id: 'risoles-ragout', label: 'Risoles Ragout Ayam', priceDelta: 500 },
      { id: 'risoles-mayo', label: 'Risoles Smoked Beef Mayo', priceDelta: 1500 },
    ],
  },
  {
    id: 'sosis-solo-dadar-gulung',
    name: 'Sosis Solo & Dadar Gulung Pandan',
    category: 'Kue Tradisional',
    shortNote: 'Kulit dadar tipis lembut · Gurih & manis autentik',
    description:
      'Sosis Solo isi ayam suwir manis gurih yang lembut serta Dadar Gulung pandan harum dengan isian unti kelapa gula merah asli.',
    price: 6000,
    unitLabel: 'per pcs',
    variants: [
      { id: 'sosis-solo', label: 'Sosis Solo Ayam', priceDelta: 1000 },
      { id: 'dadar-gulung', label: 'Dadar Gulung Pandan Unti', priceDelta: 0 },
      { id: 'paket-snack-6', label: 'Box Campur 6 Kue Tradisional', priceDelta: 29000 },
    ],
  },

  // BAKPAO & MANTAU
  {
    id: 'bakpao-lembut',
    name: 'Bakpao Kukus Lembut',
    category: 'Bakpao & Mantau',
    shortNote: 'Tekstur empuk berserat · Pilihan isian gurih & manis',
    description:
      'Bakpao putih lembut yang dikukus segar dengan isian melimpah. Ideal untuk sarapan cepat, bekal anak, hingga teman minum teh.',
    price: 9000,
    unitLabel: 'per pcs',
    variants: [
      { id: 'ayam-kecap', label: 'Isi Ayam Kecap Gurih', priceDelta: 0 },
      { id: 'cokelat-lumer', label: 'Isi Cokelat Lumer', priceDelta: 0 },
      { id: 'kacang-merah', label: 'Isi Kacang Merah Lembut', priceDelta: 0 },
      { id: 'paket-4', label: 'Paket 4 pcs Campur', priceDelta: 25000 },
    ],
  },
  {
    id: 'mantau-balikpapan',
    name: 'Mantau Goreng Khas Balikpapan',
    category: 'Bakpao & Mantau',
    shortNote: 'Paket isi 6 pcs · Pilihan Original, Keju Manis, Coklat, Ayam/Sapi Lada Hitam & Chicken Teriyaki',
    description:
      'Mantau goreng ikonik khas Balikpapan paket isi 6 pcs, renyah keemasan di luar dan tetap lembut di dalam. Tersedia pilihan Original, Keju Manis, Coklat, serta varian isi Ayam Lada Hitam, Sapi Lada Hitam, dan Chicken Teriyaki.',
    price: 40000,
    unitLabel: 'per paket (isi 6 pcs)',
    isBestSeller: true,
    variants: [
      { id: 'mantau-original-6', label: 'Original (Isi 6 pcs)', priceDelta: 0 },
      { id: 'mantau-keju-manis-6', label: 'Keju Manis (Isi 6 pcs)', priceDelta: 0 },
      { id: 'mantau-coklat-6', label: 'Coklat (Isi 6 pcs)', priceDelta: 0 },
      { id: 'mantau-ayam-lada-6', label: 'Isi Ayam Lada Hitam (Isi 6 pcs)', priceDelta: 20000 },
      { id: 'mantau-sapi-lada-6', label: 'Isi Sapi Lada Hitam (Isi 6 pcs)', priceDelta: 40000 },
      { id: 'mantau-teriyaki-6', label: 'Isi Chicken Teriyaki (Isi 6 pcs)', priceDelta: 40000 },
    ],
  },

  // BAKERY
  {
    id: 'donat-bomboloni',
    name: 'DONAT GANAL, Donat Berukuran Besar',
    category: 'Bakery',
    shortNote:
      'Donat yang besar, bersih dan rapi, tidak bikin tangan dan mulut belepotan, makan donat tetap bisa cantik dan bersih.',
    description:
      'Donat yang besar, bersih dan rapi, tidak bikin tangan dan mulut belepotan, makan donat tetap bisa cantik dan bersih.',
    price: 10000,
    unitLabel: 'per pcs (90 gram)',
    image: IMAGES.donatGanal,
    imageAlt: 'DONAT GANAL Donat Berukuran Besar aneka toping kacang, coklat, almond, matcha, ubee, dan abon sapi',
    variants: [
      { id: 'donat-kacang', label: 'DONAT KACANG - PCS 90 Gram', priceDelta: 0 },
      { id: 'donat-coklat', label: 'DONAT COKLAT - PCS 90 Gram', priceDelta: 0 },
      { id: 'donat-almond', label: 'DONAT ALMOND - PCS 90 Gram', priceDelta: 0 },
      { id: 'donat-matcha', label: 'DONAT MATCHA - PCS 90 Gram', priceDelta: 0 },
      { id: 'donat-ubee', label: 'DONAT UBEE - PCS 90 Gram', priceDelta: 0 },
      { id: 'donat-abon-sapi', label: 'DONAT ABON SAPI - PCS 90 Gram', priceDelta: 0 },
      {
        id: 'box-6-mix-toping',
        label: 'Box Isi 6 MIX TOPING',
        priceDelta: 40000,
        originalPrice: 60000,
      },
    ],
  },

  // PASTRY
  {
    id: 'butter-croissant',
    name: 'French Butter Croissant',
    category: 'Pastry',
    shortNote: 'Lapisan renyah berongga · Standar pasokan kafe Balikpapan',
    description:
      'Croissant laminasi mentega murni dengan kerak keemasan renyah dan aroma butter yang kaya. Produk andalan yang rutin dipasok untuk kafe-kafe mitra kami.',
    price: 18000,
    unitLabel: 'per pcs',
    isBestSeller: true,
    variants: [
      { id: 'plain-butter', label: 'Classic Butter Croissant', priceDelta: 0 },
      { id: 'pain-au-chocolat', label: 'Pain au Chocolat', priceDelta: 3000 },
      { id: 'almond-croissant', label: 'Almond Cream Croissant', priceDelta: 6000 },
    ],
  },

  // ONIGIRI
  {
    id: 'onigiri-riceball',
    name: 'Onigiri — Japanese Rice Ball',
    category: 'Onigiri',
    shortNote:
      'Nasi kepal segitiga khas Jepang dengan lembaran nori renyah terpisah yang higienis, siap santap untuk sarapan sekolah, kuliah, bekal di kantor hingga perjalanan keluar kota.',
    description:
      'Nasi kepal segitiga khas Jepang dengan lembaran nori renyah terpisah yang higienis, siap santap untuk sarapan sekolah, kuliah, bekal di kantor hingga perjalanan keluar kota.',
    price: 15000,
    unitLabel: 'per pcs',
    highlight: 'Favorit Ritel',
    isBestSeller: true,
    variants: [
      { id: 'tuna-mayo', label: 'Tuna Mayo', priceDelta: 0 },
      { id: 'chicken-teriyaki', label: 'Chicken Teriyaki', priceDelta: 0 },
      { id: 'ayam-geprek', label: 'Ayam Geprek', priceDelta: 0 },
      { id: 'chicken-mayo', label: 'Chicken Mayo', priceDelta: 0 },
      { id: 'sosis-blackpepper', label: 'Sosis Blackpepper', priceDelta: 0 },
    ],
  },
];
