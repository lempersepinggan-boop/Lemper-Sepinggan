import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  Maximize2,
  MessageCircle,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { Navbar } from './components/Navbar';
import { ProductModal } from './components/ProductModal';
import { SafeImage } from './components/SafeImage';
import { SocialGrowthSection } from './components/SocialGrowthSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import {
  BRAND_LOGO_URL,
  CATEGORIES,
  COMPANY_MILESTONES,
  IMAGES,
  PRODUCTS,
  PROMO_CODES,
  RETAIL_PARTNERS,
} from './data/catalog';
import type { CartItem, Product, ProductCategory, ProductVariant } from './types';
import {
  initAnalytics,
  trackAddToCart,
  trackPromoApplied,
  trackSocialFollowClick,
  trackViewProduct,
  trackWhatsAppOrderClick,
} from './utils/analytics';
import {
  BRAND_CONTACT,
  buildPartnershipInquiryUrl,
  buildWhatsAppUrl,
  formatRupiah,
} from './utils/format';

type SortOption = 'featured' | 'price_asc' | 'price_desc';

const CART_STORAGE_KEY = 'lemper_sepinggan_cart_v1';

const FAQ_ITEMS = [
  {
    question: 'Di mana tempat membeli Lemper Sepinggan dan Lemper Balikpapan?',
    answer:
      'Lemper Sepinggan dapat dipesan langsung melalui website resmi www.lempersepinggan.com atau WhatsApp 0857-5227-5515 dengan pengiriman kurir area Kota Balikpapan. Produk Lemper Balikpapan ini juga bermitra dengan jaringan ritel modern seperti Indomaret, Alfamart, Alfamidi, Maxi Lux, Yova Bakery, dan AVA Frozen.',
  },
  {
    question: 'Mengapa Lemper Sepinggan populer sebagai oleh-oleh khas Balikpapan?',
    answer:
      'Berdiri sejak 2015 dan mulai dikenal luas melalui 5 outlet di Bandara SAMS Sepinggan pada 2018, Lemper Sepinggan menjadi ikon kuliner Balikpapan dan oleh-oleh Balikpapan favorit wisatawan maupun warga lokal berkat lemper bakar ketan pulen beraroma daun pisang dengan varian Ayam Suwir, Ayam Rica, Tuna Pedas, dan Rendang Ayam.',
  },
  {
    question: 'Apakah Lemper Sepinggan merupakan pemasok Lemper Indomaret?',
    answer:
      'Ya. Sejak 2019 Lemper Sepinggan dipercaya sebagai pemasok lemper di lebih dari 50 toko Indomaret di Balikpapan dan Samarinda, sehingga banyak dikenal masyarakat sebagai Lemper Indomaret. Selain Indomaret, sejak 2023 Lemper Sepinggan juga dipercaya memasok ke Alfamart dan Alfamidi.',
  },
  {
    question: 'Apa itu Onigiri Sugoi dan bagaimana cara pesan Onigiri Balikpapan?',
    answer:
      'Onigiri Sugoi adalah brand nasi kepal Jepang buatan Lemper Sepinggan yang pernah terpilih menjadi pemasok onigiri Indomaret (2021–2023) di Samarinda, Balikpapan, dan Manado. Anda bisa memesan Onigiri Balikpapan varian Tuna Mayo, Chicken Teriyaki, Ayam Geprek, Chicken Mayo, dan Sosis Blackpepper langsung melalui katalog di www.lempersepinggan.com.',
  },
  {
    question: 'Selain Lemper, apa saja pilihan jajanan Balikpapan dan kuliner lainnya?',
    answer:
      'Selain Lemper Bakar, Lemper Sepinggan menyediakan beragam jajanan Balikpapan dan kuliner Balikpapan berkualitas seperti Pastel, Risoles, Sosis Solo, Dadar Gulung, Bakpao Fresh & Frozen 10 varian rasa, Mantau Goreng Khas Balikpapan, DONAT GANAL 90 gram, French Butter Croissant, serta paket snack box rapat dan kemitraan kafe.',
  },
] as const;

function loadSavedCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [showPromoStrip, setShowPromoStrip] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [cart, setCart] = useState<CartItem[]>(loadSavedCart);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activePoster, setActivePoster] = useState<{ src: string; alt: string; label?: string } | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    if (!activeProduct) return;
    trackViewProduct(activeProduct.name, activeProduct.category, activeProduct.price);
  }, [activeProduct]);

  useEffect(() => {
    if (!activePoster) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePoster(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePoster]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [cart]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === 'Semua' || product.category === selectedCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.shortNote.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [selectedCategory, searchQuery, sortBy]);

  const handleAddToCart = ({
    product,
    variant,
    quantity,
    note,
  }: {
    product: Product;
    variant?: ProductVariant;
    quantity: number;
    note?: string;
  }) => {
    const chosenVariant = variant ?? product.variants?.[0];
    const unitPrice = product.price + (chosenVariant?.priceDelta ?? 0);
    const key = `${product.id}__${chosenVariant?.id ?? 'default'}__${note ?? ''}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          category: product.category,
          variantLabel: chosenVariant?.label,
          unitPrice,
          quantity,
          image: product.image,
          note,
        },
      ];
    });

    trackAddToCart(product.name, product.category, unitPrice, quantity);
    setToastMessage(`${product.name} ditambahkan ke keranjang`);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => {
    setCart([]);
    setAppliedPromoCode(null);
  };

  const handleApplyPromoFromBanner = (code: string) => {
    setAppliedPromoCode(code);
    trackPromoApplied(code);
    setToastMessage(`Kode promo ${code} siap digunakan di keranjang`);
    if (cart.length > 0) {
      setIsCartOpen(true);
    }
  };

  const partnershipUrl = buildPartnershipInquiryUrl();
  const directWaUrl = buildWhatsAppUrl(
    'Halo Lemper Sepinggan Official, saya ingin bertanya mengenai produk & pemesanan hari ini.'
  );

  return (
    <div id="beranda" className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1A1C19]">
      {/* Slim Dismissible Announcement Bar (Non-Sticky) */}
      {showPromoStrip && (
        <div className="bg-[#1B4332] text-white text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[38px] py-1.5 flex items-center justify-between gap-4">
            <p className="truncate">
              Promo Paket Rapat &amp; Keluarga · Gunakan kode{' '}
              <button
                type="button"
                onClick={() => handleApplyPromoFromBanner('SEPINGGAN10')}
                className="font-semibold underline underline-offset-4 hover:text-white/85 cursor-pointer"
              >
                SEPINGGAN10
              </button>{' '}
              untuk diskon 10% (min. belanja Rp 100.000)
            </p>
            <button
              type="button"
              onClick={() => setShowPromoStrip(false)}
              aria-label="Tutup info promo"
              className="p-1 text-white/80 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* SECTION 1: HERO & RETAIL PROOF STRIP */}
        <section className="border-b border-[#E4E4DD] bg-[#FAFAF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-6 flex flex-col justify-between py-2">
                <div>
                  <h1 className="font-display text-[clamp(2.5rem,4.5vw,3.9rem)] font-bold tracking-tight text-[#1A1C19] leading-[1.08] max-w-xl">
                    Seporsi Tradisi untuk Semua Generasi
                  </h1>

                  <p className="mt-3 font-display italic text-xl sm:text-2xl font-semibold text-[#1B4332]">
                    Melestarikan Tradisi Sejak 2015
                  </p>

                  <p className="mt-5 text-[15px] sm:text-base text-[#4A4E47] leading-relaxed max-w-xl">
                    Berawal dari dapur rumahan tanpa outlet pada 2015, Lemper Sepinggan kini
                    menghadirkan enam lini kudapan segar harian — mulai dari Lemper Bakar khas, Kue
                    Tradisional, Bakpao &amp; Mantau, Bakery, Pastry, hingga Onigiri yang dipercaya
                    jaringan ritel modern nasional dan kafe pilihan di Balikpapan.
                  </p>
                </div>

                {/* Poster Lemper Sepinggan mengisi penuh ruang kosong Hero kiri */}
                <button
                  type="button"
                  onClick={() =>
                    setActivePoster({
                      src: '/assets/aistudio/lemper_gambar_asap01_aa326144.jpg',
                      alt: 'Poster Lemper Sepinggan — Oleh-Oleh Khas Balikpapan Sejak 2015, Lemper Bakar Balikpapan',
                      label: 'Lemper Sepinggan · Oleh-Oleh Khas Balikpapan Sejak 2015',
                    })
                  }
                  aria-label="Perbesar poster Lemper Sepinggan"
                  className="group relative mt-6 w-full aspect-[9/16] lg:aspect-auto lg:flex-1 lg:min-h-[360px] rounded-2xl overflow-hidden border border-[#E4E4DD] bg-[#F2EDE2] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                >
                  <img
                    src="/assets/aistudio/lemper_gambar_asap01_aa326144.jpg"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-55"
                  />
                  <img
                    src="/assets/aistudio/lemper_gambar_asap01_aa326144.jpg"
                    alt="Poster Lemper Sepinggan — Oleh-Oleh Khas Balikpapan Sejak 2015, Lemper Bakar Balikpapan"
                    loading="eager"
                    className="relative z-10 w-full h-full lg:absolute lg:inset-0 object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                  />
                </button>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#katalog"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    <span>Jelajahi Katalog Menu</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </a>

                  <a
                    href={partnershipUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-[#D4D6CC] bg-white hover:bg-[#F3F3EF] text-[#1A1C19] text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    <span>Pesan Rapat &amp; Kemitraan</span>
                  </a>
                </div>
              </div>

              {/* Right Hero Media (Foto asli pajangan tradisional dengan proporsi ideal) */}
              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[420px] sm:min-h-[480px] lg:min-h-[520px] rounded-2xl overflow-hidden bg-[#241A12] border border-[#E4E4DD]">
                  <SafeImage
                    src={IMAGES.heroMainDisplay}
                    alt="Pajangan tradisional Lemper Sepinggan berisi Lemper, Risoles, Pastel, Donat, Bakpao, Mantau, Bakery dan Pastry"
                    fallbackTitle="Lemper Sepinggan"
                    loading="eager"
                    className="w-full h-full object-cover object-[center_58%] lg:h-full"
                  />
                  {/* Watermark Lemper Sepinggan (Segoe Print) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute top-4 left-5 sm:top-5 sm:left-6 font-watermark text-base sm:text-lg text-white/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)] tracking-wide"
                  >
                    Lemper Sepinggan
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-5 pt-14 pb-5 sm:px-6 sm:pb-6">
                    <p className="font-display text-2xl sm:text-[28px] font-semibold text-white leading-tight drop-shadow-sm">
                      Since 2015 - The Heritage of Indonesia
                    </p>
                    <p className="text-sm sm:text-[15px] text-white/90 font-medium mt-1.5 leading-snug">
                      Lemper, Risoles, Pastel, Donat, Bakpao, Mantau, Bakery &amp; Pastry
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width Retail Proof & Key Facts Row Below Hero Split */}
            <div className="mt-12 pt-8 border-t border-[#E4E4DD] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 grid grid-cols-3 gap-4 sm:gap-5">
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1C19] tabular-nums">
                    2015
                  </div>
                  <div className="text-xs text-[#575B53] mt-1">Berdiri di Balikpapan</div>
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1C19] tabular-nums">
                    6 Lini
                  </div>
                  <div className="text-xs text-[#575B53] mt-1">Kudapan &amp; Bakery</div>
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1C19] tabular-nums">
                    10+ Mitra
                  </div>
                  <div className="text-xs text-[#575B53] mt-1">Ritel Modern &amp; Kafe</div>
                </div>
              </div>

              <div className="lg:col-span-8 lg:border-l lg:border-[#E4E4DD] lg:pl-8">
                <p className="text-xs font-medium text-[#575B53] mb-3.5">
                  Dipercaya oleh jaringan ritel modern nasional, ritel lokal &amp; kafe di Balikpapan
                </p>
                <div className="flex flex-nowrap overflow-x-auto sm:grid sm:grid-cols-6 gap-2.5 pb-1 sm:pb-0">
                  {RETAIL_PARTNERS.map((partner) => (
                    <a
                      key={partner.id}
                      href="#tentang"
                      aria-label={`Mitra ${partner.name} — ${partner.segment}`}
                      title={`${partner.name} — ${partner.segment}`}
                      className="group shrink-0 w-[86px] sm:w-full aspect-[4/5] rounded-xl bg-white border border-[#E4E4DD] hover:border-[#1B4332]/50 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-150 flex items-center justify-center overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                    >
                      <img
                        src={partner.logoSrc}
                        alt={`Logo ${partner.name}`}
                        className={partner.imgClass || 'w-full h-full object-contain'}
                        referrerPolicy="no-referrer"
                      />
                    </a>
                  ))}
                </div>
                <p className="mt-2.5 text-[11px] text-[#787C73]">
                  Serta dipercaya oleh berbagai kafe dan coffee shop ternama di Balikpapan.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: KATALOG PRODUK & PROMO */}
        <section id="katalog" className="py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#575B53]">Katalog Resmi &amp; Harga</p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1A1C19] tracking-tight">
                  Sajikan di Meja Makan, atau Jadikan Bekal
                </h2>
                <p className="mt-3 text-[15px] text-[#4A4E47] leading-relaxed">
                  Semua produk diproduksi harian dengan bahan baku terseleksi. Pilih satuan untuk
                  sajian keluarga atau paket box untuk rapat, arisan, dan hantaran.
                </p>
              </div>

              <div className="text-xs text-[#575B53] tabular-nums">
                Menampilkan {filteredProducts.length} dari {PRODUCTS.length} menu
              </div>
            </div>

            {/* Interactive Category Tabs + Search + Sort */}
            <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E4E4DD]">
              {/* Category Segmented Buttons */}
              <div
                role="tablist"
                aria-label="Filter kategori produk"
                className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 -mx-1 px-1"
              >
                {CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#1B4332] text-white'
                          : 'bg-[#F3F3EF] text-[#4A4E47] hover:bg-[#E8E9E2] hover:text-[#1A1C19]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              {/* Search & Sort Controls */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#787C73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari lemper, mantau, croissant..."
                    aria-label="Cari produk"
                    className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E4E4DD] bg-white text-[#1A1C19] placeholder:text-[#8A8E85] focus:outline-none focus:border-[#1B4332]"
                  />
                </div>

                <div className="relative inline-flex items-center">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#575B53] absolute left-3 pointer-events-none" />
                  <select
                    aria-label="Urutkan produk"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="w-full sm:w-auto pl-8 pr-8 py-2 text-sm rounded-lg border border-[#E4E4DD] bg-white text-[#1A1C19] focus:outline-none focus:border-[#1B4332] cursor-pointer"
                  >
                    <option value="featured">Urutkan: Rekomendasi</option>
                    <option value="price_asc">Harga Terendah</option>
                    <option value="price_desc">Harga Tertinggi</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Product Grid (Uniform 3-Column Desktop, 2-Column Tablet, 4:3 Imagery) */}
            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-2xl border border-[#E4E4DD] mt-8">
                <p className="font-display text-lg font-semibold text-[#1A1C19]">
                  Menu tidak ditemukan
                </p>
                <p className="text-sm text-[#575B53] mt-1">
                  Coba ubah kata kunci pencarian atau pilih kategori Semua.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Semua');
                    setSearchQuery('');
                  }}
                  className="mt-4 px-4 py-2 text-sm font-semibold rounded-lg border border-[#1B4332] text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition-colors cursor-pointer"
                >
                  Tampilkan Semua Menu
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredProducts.map((product) => {
                  const hasMultipleVariants = (product.variants?.length ?? 0) > 1;
                  const hasImage = Boolean(product.image);
                  return (
                    <article
                      key={product.id}
                      className="group bg-white rounded-xl border border-[#E4E4DD] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      {/* 4:3 Product Media (Hanya ditampilkan untuk produk yang memiliki foto) */}
                      {hasImage && product.image && (
                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F3EF] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1B4332]"
                          aria-label={`Lihat detail ${product.name}`}
                        >
                          <SafeImage
                            src={product.image}
                            alt={product.imageAlt || product.name}
                            fallbackTitle={product.name}
                            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                              product.imagePosition || ''
                            }`}
                          />
                        </button>
                      )}

                      {/* Uniform Metadata & Action Layout */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          {/* Clean Unboxed Metadata Line (Zero-Pill Discipline) */}
                          <div className="flex items-center gap-2 text-xs text-[#575B53]">
                            <span className="font-medium">{product.category}</span>
                            {product.highlight && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-[#A16207]">
                                  {product.highlight}
                                </span>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => setActiveProduct(product)}
                            className="mt-1.5 text-left block w-full cursor-pointer"
                          >
                            <h3 className="font-display text-lg font-semibold text-[#1A1C19] group-hover:text-[#1B4332] transition-colors leading-snug">
                              {product.name}
                            </h3>
                          </button>

                          <p className="mt-1.5 text-xs sm:text-[13px] text-[#575B53] leading-relaxed">
                            {hasImage ? product.shortNote : product.description}
                          </p>

                          {!hasImage && product.variants && product.variants.length > 0 && (
                            <p className="mt-3 text-xs text-[#4A4E47] leading-relaxed">
                              <span className="font-semibold text-[#1A1C19]">Pilihan:</span>{' '}
                              {product.variants.map((v) => v.label).join(' - ')}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 pt-4 border-t border-[#EFEFE9] flex items-end justify-between gap-3">
                          <div>
                            <div className="flex items-baseline gap-2">
                              <span className="text-base font-bold text-[#1A1C19] tabular-nums">
                                {formatRupiah(product.price)}
                              </span>
                              {product.originalPrice && (
                                <span className="text-xs text-[#8A8E85] line-through tabular-nums">
                                  {formatRupiah(product.originalPrice)}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#787C73] mt-0.5">
                              {hasMultipleVariants
                                ? `Mulai ${product.unitLabel} · ${product.variants?.length} pilihan`
                                : product.unitLabel}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              if (hasMultipleVariants) {
                                setActiveProduct(product);
                              } else {
                                handleAddToCart({ product, quantity: 1 });
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#F3F3EF] hover:bg-[#1B4332] text-[#1A1C19] hover:text-white text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 shrink-0" />
                            <span>{hasMultipleVariants ? 'Pilih Varian' : 'Tambah'}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Promo & Voucher Official Strip */}
            <div id="promo" className="mt-16 pt-12 border-t border-[#E4E4DD]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-medium text-[#575B53]">Penawaran Khusus Website Resmi</p>
                  <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1A1C19]">
                    Kode Promo &amp; Paket Hemat
                  </h3>
                </div>
                <p className="text-xs text-[#575B53]">
                  Klik kode promo untuk langsung diterapkan pada keranjang belanja Anda.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {PROMO_CODES.filter((p) => p.code !== 'FOLLOWLS10').map((promo) => {
                  const isApplied = appliedPromoCode === promo.code;
                  return (
                    <div
                      key={promo.code}
                      className="p-5 rounded-xl bg-white border border-[#E4E4DD] flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#575B53]">
                          <span className="font-semibold text-[#A16207]">Kode: {promo.code}</span>
                          <span className="tabular-nums">
                            {promo.minQty
                              ? `Min. ${promo.minQty} pcs`
                              : `Min. ${formatRupiah(promo.minSubtotal)}`}
                          </span>
                        </div>
                        <h4 className="mt-2 font-display text-lg font-semibold text-[#1A1C19]">
                          {promo.title}
                        </h4>
                        <p className="mt-1.5 text-xs text-[#575B53] leading-relaxed">
                          {promo.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleApplyPromoFromBanner(promo.code)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          isApplied
                            ? 'bg-[#1B4332] text-white'
                            : 'border border-[#1B4332] text-[#1B4332] hover:bg-[#1B4332] hover:text-white'
                        }`}
                      >
                        {isApplied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Kode Aktif di Keranjang</span>
                          </>
                        ) : (
                          <span>Gunakan Kode {promo.code}</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: COMPANY PROFILE & PERJALANAN SEJAK 2015 */}
        <section id="tentang" className="py-16 lg:py-24 bg-[#F3F3EF] border-y border-[#E4E4DD]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-[#575B53]">Profil Perusahaan · Balikpapan</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1A1C19] tracking-tight leading-tight">
                Dari Media Sosial Tanpa Outlet Hingga Rak Ritel Modern
              </h2>
              <p className="mt-4 text-[15px] text-[#4A4E47] leading-relaxed">
                Lemper Sepinggan lahir di Balikpapan pada tahun 2015 dengan keyakinan sederhana:
                kudapan tradisional yang dibuat jujur, bersih, dan konsisten akan selalu dicari.
                Pada masa awal, kami berjualan tanpa outlet fisik — hanya menawarkan Lemper Bakar
                melalui Facebook dan Instagram. Kepercayaan pelanggan setia mendorong kami tumbuh
                menjadi mitra pangan bagi ritel modern nasional dan lokal.
              </p>
            </div>

            {/* Clean Timeline Grid (6 Milestones: 2015, 2018, 2019, 2023, 2026, 2027) */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 pt-8 border-t border-[#DFDFD7]">
              {COMPANY_MILESTONES.map((milestone) => (
                <div key={milestone.year} className="flex flex-col">
                  <div className="text-xs font-semibold text-[#1B4332] tabular-nums">
                    {milestone.year}
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#1A1C19] leading-snug">
                    {milestone.title}
                  </h3>
                  {milestone.detail && (
                    <p className="mt-2 text-xs sm:text-[13px] text-[#575B53] leading-relaxed">
                      {milestone.detail}
                    </p>
                  )}
                  {milestone.posterSrc && (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() =>
                          setActivePoster({
                            src: milestone.posterSrc!,
                            alt: milestone.posterAlt || milestone.title,
                            label: milestone.posterLabel,
                          })
                        }
                        aria-label={`Perbesar ${milestone.posterLabel || 'poster'}`}
                        className="group relative block w-full max-w-[230px] rounded-xl overflow-hidden border border-[#DFDFD7] bg-white shadow-xs hover:border-[#1B4332] hover:shadow-md transition-all duration-150 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                      >
                        <img
                          src={milestone.posterSrc}
                          alt={milestone.posterAlt || milestone.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-auto object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                        />
                        <div className="px-3 py-2 bg-white border-t border-[#EFEFE9] flex items-center justify-between gap-2 text-[11px] font-semibold text-[#1B4332]">
                          <span className="truncate">Klik untuk perbesar HD</span>
                          <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Partner Roster & B2B Callout */}
            <div className="mt-10 pt-6 border-t border-[#DFDFD7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-[#4A4E47] leading-relaxed">
                <span className="font-semibold text-[#1A1C19]">Mitra Ritel &amp; Kafe:</span>{' '}
                Indomaret, Alfamart, Alfamidi, Maxi Lux, Yova Bakery, AVA Frozen, serta kafe
                pilihan di Balikpapan.
              </div>
              <a
                href={partnershipUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppOrderClick('partnership_section')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Hubungi Tim Kemitraan</span>
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 4: CARA PESAN & TRANSAKSI */}
        <section id="cara-pesan" className="py-16 lg:py-24 bg-[#FAFAF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#575B53]">Alur Pemesanan Langsung</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1A1C19] tracking-tight">
                Cara Pesan Hingga Transaksi Selesai
              </h2>
              <p className="mt-3 text-[15px] text-[#4A4E47] leading-relaxed">
                Dirancang praktis untuk pemesanan harian, suguhan rapat kantor, maupun hampers
                keluarga di Balikpapan dengan konfirmasi langsung melalui layanan konsumen resmi.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: '01.',
                  title: 'Pilih Menu & Varian',
                  desc: 'Jelajahi 6 lini produk di katalog, pilih varian rasa atau kemasan satuan hingga paket box, lalu masukkan ke keranjang.',
                },
                {
                  step: '02.',
                  title: 'Terapkan Kode Promo',
                  desc: 'Buka keranjang belanja dan masukkan kode promo aktif (SEPINGGAN10, HEMAT15, atau ONGKIRBPN) untuk potongan otomatis.',
                },
                {
                  step: '03.',
                  title: 'Isi Detail Pengiriman',
                  desc: 'Lengkapi nama, nomor WhatsApp, jadwal kirim atau ambil sendiri, serta metode pembayaran (Transfer Bank, QRIS, atau COD Balikpapan).',
                },
                {
                  step: '04.',
                  title: 'Konfirmasi via WhatsApp',
                  desc: 'Sistem membuat ringkasan pesanan otomatis beserta nomor order. Kirim ke WhatsApp 0857-5227-5515 untuk proses segera.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="p-6 rounded-xl bg-white border border-[#E4E4DD] flex flex-col justify-between"
                >
                  <div>
                    <div className="font-display text-xl font-semibold text-[#1B4332] tabular-nums">
                      {item.step}
                    </div>
                    <h3 className="mt-3 font-display text-lg font-semibold text-[#1A1C19]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-[13px] text-[#575B53] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Customer Service Callout */}
            <div className="mt-10 p-6 sm:p-8 rounded-2xl bg-[#1B4332] text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-xl">
                <p className="text-xs text-white/80">
                  Layanan Konsumen &amp; Pesanan Khusus · Setiap Hari
                </p>
                <h3 className="mt-1.5 font-display text-2xl sm:text-[28px] font-semibold leading-snug">
                  Butuh Paket Snack Box, Katering Rapat, atau Pasokan Ritel?
                </h3>
                <p className="mt-2 text-sm text-white/85 leading-relaxed">
                  Tim kami siap membantu rekomendasi paket sesuai anggaran acara Anda maupun
                  kemitraan konsinyasi untuk toko dan kafe di Balikpapan.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppOrderClick('direct_cs_callout')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-white text-[#1B4332] hover:bg-[#F3F3EF] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Chat WA {BRAND_CONTACT.whatsappDisplay}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: FAQ RESMI LEMPER SEPINGGAN & KULINER BALIKPAPAN */}
        <section id="faq" className="py-14 lg:py-20 bg-[#F3F3EF] border-t border-[#E4E4DD]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-xs font-medium text-[#575B53]">
                Informasi &amp; Tanya Jawab · Kuliner Balikpapan
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#1A1C19] tracking-tight">
                Pertanyaan Seputar Lemper Sepinggan, Oleh-Oleh &amp; Onigiri Sugoi
              </h2>
            </div>

            <div className="mt-8 divide-y divide-[#DFDFD7] border-y border-[#DFDFD7]">
              {FAQ_ITEMS.map((item, index) => (
                <details
                  key={item.question}
                  open={index === 0}
                  className="group py-4 sm:py-5"
                >
                  <summary className="flex items-center justify-between gap-4 list-none cursor-pointer text-left font-display text-base sm:text-lg font-semibold text-[#1A1C19] hover:text-[#1B4332] transition-colors">
                    <span>{item.question}</span>
                    <ChevronDown className="w-4 h-4 text-[#575B53] shrink-0 transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 pr-6 text-xs sm:text-sm text-[#4A4E47] leading-relaxed">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: TESTIMONIAL & ULASAN PELANGGAN (LOCAL SEO & SOCIAL PROOF) */}
        <TestimonialsSection />

        {/* SECTION 7: KOMUNITAS @LEMPERSEPINGGAN & PROMO KHUSUS FOLLOWER */}
        <SocialGrowthSection
          appliedPromoCode={appliedPromoCode}
          onApplyFollowerPromo={handleApplyPromoFromBanner}
        />
      </main>

      {/* CLEAN EDITORIAL FOOTER */}
      <footer className="bg-white border-t border-[#E4E4DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5">
              <div className="font-display text-xl font-semibold text-[#1A1C19]">
                Lemper Sepinggan Official
              </div>
              <p className="mt-3 text-sm text-[#575B53] leading-relaxed max-w-sm">
                Usaha kuliner asal Balikpapan sejak 2015. Menyediakan Lemper Bakar, Kue Tradisional,
                Bakpao &amp; Mantau, Bakery, Pastry, serta Onigiri untuk keluarga dan mitra ritel
                modern.
              </p>
              <p className="mt-4 text-xs text-[#787C73]">{BRAND_CONTACT.city}</p>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-xs font-semibold text-[#1A1C19] mb-3">Navigasi</h4>
              <ul className="space-y-2.5 text-sm text-[#575B53]">
                <li>
                  <a href="#katalog" className="hover:text-[#1B4332] transition-colors">
                    Katalog Produk
                  </a>
                </li>
                <li>
                  <a href="#promo" className="hover:text-[#1B4332] transition-colors">
                    Promo &amp; Voucher
                  </a>
                </li>
                <li>
                  <a href="#tentang" className="hover:text-[#1B4332] transition-colors">
                    Tentang Kami
                  </a>
                </li>
                <li>
                  <a href="#cara-pesan" className="hover:text-[#1B4332] transition-colors">
                    Cara Pesan
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[#1B4332] transition-colors">
                    Tanya Jawab (FAQ)
                  </a>
                </li>
                <li>
                  <a href="#ulasan" className="hover:text-[#1B4332] transition-colors">
                    Ulasan Pelanggan
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="text-xs font-semibold text-[#1A1C19] mb-3">
                Layanan Konsumen &amp; Media Sosial Resmi
              </h4>
              <div className="mb-4">
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppOrderClick('footer_whatsapp')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>WhatsApp {BRAND_CONTACT.whatsappDisplay}</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* Instagram Button */}
                <a
                  href={BRAND_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackSocialFollowClick('instagram')}
                  aria-label="Instagram resmi Lemper Sepinggan"
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#E4E4DD] bg-[#FAFAF8] hover:bg-[#1B4332] hover:border-[#1B4332] text-[#1A1C19] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>Instagram</span>
                </a>

                {/* TikTok Button */}
                <a
                  href={BRAND_CONTACT.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackSocialFollowClick('tiktok')}
                  aria-label="TikTok resmi Lemper Sepinggan"
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#E4E4DD] bg-[#FAFAF8] hover:bg-[#1B4332] hover:border-[#1B4332] text-[#1A1C19] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
                  </svg>
                  <span>TikTok</span>
                </a>

                {/* Facebook Button */}
                <a
                  href={BRAND_CONTACT.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackSocialFollowClick('facebook')}
                  aria-label="Facebook resmi Lemper Sepinggan"
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#E4E4DD] bg-[#FAFAF8] hover:bg-[#1B4332] hover:border-[#1B4332] text-[#1A1C19] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                  </svg>
                  <span>Facebook</span>
                </a>
              </div>

              <p className="mt-3 text-xs text-[#787C73]">
                Akun resmi: {BRAND_CONTACT.instagramHandle}
              </p>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#EFEFE9] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#787C73]">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <img
                src={BRAND_LOGO_URL}
                alt="Logo Lemper Sepinggan Official"
                className="h-9 w-auto max-w-[180px] object-contain rounded"
                referrerPolicy="no-referrer"
              />
              <p>© 2026 Lemper Sepinggan Official. Seluruh hak cipta dilindungi.</p>
            </div>
            <p>Balikpapan, Kalimantan Timur · Melayani Ritel Modern &amp; Pesanan Langsung</p>
          </div>
        </div>
      </footer>

      {/* Product Detail & Variant Modal */}
      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart, Promo, Checkout & Order Receipt Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        appliedPromoCode={appliedPromoCode}
        onApplyPromoCode={setAppliedPromoCode}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Full-Scale High-Resolution Poster Lightbox Modal */}
      {activePoster && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex flex-col items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activePoster.label || 'Pratinjau Poster Kualitas Penuh'}
          onClick={() => setActivePoster(null)}
        >
          <div
            className="w-full max-w-4xl flex items-center justify-between gap-4 mb-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs sm:text-sm font-medium text-white/90 truncate">
              {activePoster.label || activePoster.alt}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={activePoster.src}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-[#1A1C19] hover:bg-[#F3F3EF] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>Buka di Jendela Baru</span>
              </a>
              <button
                type="button"
                onClick={() => setActivePoster(null)}
                aria-label="Tutup pratinjau poster"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            className="relative max-w-4xl max-h-[84vh] overflow-auto rounded-xl bg-black/40 p-1"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePoster.src}
              alt={activePoster.alt}
              referrerPolicy="no-referrer"
              className="max-h-[82vh] w-auto max-w-full object-contain rounded-lg shadow-2xl mx-auto"
            />
          </div>
        </div>
      )}

      {/* Subtle Bottom Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#1A1C19] text-white text-xs sm:text-sm px-4 py-3 rounded-xl shadow-lg flex items-center gap-3"
        >
          <span className="truncate">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="text-xs font-semibold underline underline-offset-4 text-white hover:text-white/80 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat Keranjang
          </button>
        </div>
      )}
    </div>
  );
}
