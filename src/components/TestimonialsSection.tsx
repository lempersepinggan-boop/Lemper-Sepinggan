import { useEffect, useMemo, useState } from 'react';
import { Check, MessageCircle, PenLine, Star, Trash2, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/format';

export type ReviewTopic =
  | 'Semua'
  | 'Lemper Bakar'
  | 'Oleh-Oleh'
  | 'Onigiri Sugoi'
  | 'Bakery & Kue';

export interface CustomerReview {
  id: string;
  author: string;
  city: string;
  product: string;
  topic: Exclude<ReviewTopic, 'Semua'>;
  rating: number;
  dateLabel: string;
  dateIso: string;
  comment: string;
  isUserSubmitted?: boolean;
}

const REVIEWS_STORAGE_KEY = 'lemper_sepinggan_reviews_v1';

const REVIEW_TOPICS: ReviewTopic[] = [
  'Semua',
  'Lemper Bakar',
  'Oleh-Oleh',
  'Onigiri Sugoi',
  'Bakery & Kue',
];

const PRODUCT_OPTIONS: { label: string; topic: Exclude<ReviewTopic, 'Semua'> }[] = [
  { label: 'Lemper Bakar Ayam Suwir / Ayam Rica', topic: 'Lemper Bakar' },
  { label: 'Paket Mix Lemper Bakar (Oleh-Oleh Balikpapan)', topic: 'Oleh-Oleh' },
  { label: 'Onigiri Sugoi — Japanese Rice Ball', topic: 'Onigiri Sugoi' },
  { label: 'DONAT GANAL 90 Gram', topic: 'Bakery & Kue' },
  { label: 'Bakpao Fresh & Frozen / Mantau Balikpapan', topic: 'Bakery & Kue' },
  { label: 'Kue Tradisional & Paket Snack Box Rapat', topic: 'Bakery & Kue' },
];

export const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Rina Kusumawati',
    city: 'Balikpapan Selatan',
    product: 'Lemper Bakar Ayam Suwir & Ayam Rica',
    topic: 'Lemper Bakar',
    rating: 5,
    dateLabel: 'Nov 2026',
    dateIso: '2026-11-18',
    comment:
      'Langganan Lemper Sepinggan sejak dulu sering beli di Indomaret Balikpapan. Sekarang pesan langsung lewat website untuk snack rapat kantor jauh lebih praktis — ketannya pulen, aroma daun pisang bakarnya wangi, dan isian ayam ricanya pedas gurih pas.',
  },
  {
    id: 'rev-2',
    author: 'Hendra Wijaya',
    city: 'Jakarta Selatan',
    product: 'Paket Mix Lemper Bakar (Isi 10)',
    topic: 'Oleh-Oleh',
    rating: 5,
    dateLabel: 'Nov 2026',
    dateIso: '2026-11-12',
    comment:
      'Setiap dinas ke Balikpapan selalu cari oleh-oleh khas Balikpapan ini sejak dulu kenal di Bandara SAMS Sepinggan. Kemarin pesan 4 box Paket Mix buat dibawa pulang ke Jakarta, packing rapi, sampai rumah masih enak banget buat keluarga.',
  },
  {
    id: 'rev-3',
    author: 'Nadia Putri Pratama',
    city: 'Balikpapan Kota',
    product: 'Onigiri Sugoi — Tuna Mayo & Chicken Teriyaki',
    topic: 'Onigiri Sugoi',
    rating: 5,
    dateLabel: 'Okt 2026',
    dateIso: '2026-10-29',
    comment:
      'Senang banget Onigiri Sugoi sekarang bisa dipesan langsung. Jadi andalan sarapan sebelum ngantor dan bekal kuliah — norinya terpisah jadi tetap renyah pas dimakan. Varian Tuna Mayo sama Ayam Geprek wajib coba kalau cari onigiri Balikpapan.',
  },
  {
    id: 'rev-4',
    author: 'Budi Santoso',
    city: 'Samarinda',
    product: 'DONAT GANAL Box Isi 6 Mix Toping',
    topic: 'Bakery & Kue',
    rating: 5,
    dateLabel: 'Okt 2026',
    dateIso: '2026-10-21',
    comment:
      'Baru nyobain Donat Ganal 90 gramnya, ukurannya memang besar dan yang paling saya suka topingnya rapi tidak belepotan ke tangan. Favorit keluarga di rumah yang toping Almond sama Abon Sapi.',
  },
  {
    id: 'rev-5',
    author: 'Dewi Anggraini',
    city: 'Balikpapan Baru',
    product: 'Kue Tradisional & Bakpao Frozen',
    topic: 'Bakery & Kue',
    rating: 5,
    dateLabel: 'Okt 2026',
    dateIso: '2026-10-14',
    comment:
      'Pesan 60 pcs campuran Lemper, Risoles, dan Pastel untuk acara arisan keluarga — dapat gratis ongkir kurir Balikpapan. Semua jajanan Balikpapan datang hangat dan tepat waktu, tamu-tamu banyak yang tanya belinya di mana.',
  },
  {
    id: 'rev-6',
    author: 'Fajar Ramadhan',
    city: 'Surabaya',
    product: 'Mantau Goreng & Lemper Tuna Pedas',
    topic: 'Oleh-Oleh',
    rating: 5,
    dateLabel: 'Sep 2026',
    dateIso: '2026-09-27',
    comment:
      'Salah satu rekomendasi kuliner Balikpapan terbaik yang pernah saya coba. Mantau goreng isi sapi lada hitam dan lemper tuna pedasnya autentik banget, cocok untuk oleh-oleh Balikpapan selain camilan kering biasa.',
  },
];

function loadUserReviews(): CustomerReview[] {
  try {
    const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatCurrentMonthYear(): { label: string; iso: string } {
  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const label = `${months[now.getMonth()]} ${now.getFullYear()}`;
  const iso = now.toISOString().slice(0, 10);
  return { label, iso };
}

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const iconClass = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`Rating ${rating} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${iconClass} ${
            n <= rating ? 'fill-[#B47B1B] text-[#B47B1B]' : 'text-[#D6D6CE]'
          }`}
        />
      ))}
    </div>
  );
}

export function TestimonialsSection() {
  const [userReviews, setUserReviews] = useState<CustomerReview[]>(loadUserReviews);
  const [selectedTopic, setSelectedTopic] = useState<ReviewTopic>('Semua');
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Form fields
  const [author, setAuthor] = useState('');
  const [city, setCity] = useState('');
  const [productIndex, setProductIndex] = useState(0);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [justSubmitted, setJustSubmitted] = useState<CustomerReview | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(userReviews));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [userReviews]);

  const allReviews = useMemo(() => [...userReviews, ...INITIAL_REVIEWS], [userReviews]);

  const averageRating = useMemo(() => {
    if (allReviews.length === 0) return '5.0';
    const sum = allReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / allReviews.length).toFixed(1);
  }, [allReviews]);

  const filteredReviews = useMemo(() => {
    if (selectedTopic === 'Semua') return allReviews;
    return allReviews.filter((r) => r.topic === selectedTopic);
  }, [allReviews, selectedTopic]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedAuthor = author.trim();
    const trimmedCity = city.trim();
    const trimmedComment = comment.trim();

    if (trimmedAuthor.length < 2) {
      setFormError('Mohon isi nama Anda (minimal 2 karakter).');
      return;
    }
    if (trimmedCity.length < 2) {
      setFormError('Mohon isi kota atau area Anda (mis. Balikpapan).');
      return;
    }
    if (trimmedComment.length < 12) {
      setFormError('Mohon tulis ulasan singkat minimal 12 karakter.');
      return;
    }

    const chosenProduct = PRODUCT_OPTIONS[productIndex] ?? PRODUCT_OPTIONS[0];
    const { label, iso } = formatCurrentMonthYear();

    const newReview: CustomerReview = {
      id: `user-rev-${Date.now()}`,
      author: trimmedAuthor,
      city: trimmedCity,
      product: chosenProduct.label,
      topic: chosenProduct.topic,
      rating,
      dateLabel: label,
      dateIso: iso,
      comment: trimmedComment,
      isUserSubmitted: true,
    };

    setUserReviews((prev) => [newReview, ...prev]);
    setJustSubmitted(newReview);
    setSelectedTopic('Semua');
    setAuthor('');
    setCity('');
    setProductIndex(0);
    setRating(5);
    setComment('');
    setFormError(null);
    setIsFormOpen(false);
  };

  const handleRemoveUserReview = (id: string) => {
    setUserReviews((prev) => prev.filter((r) => r.id !== id));
    if (justSubmitted?.id === id) {
      setJustSubmitted(null);
    }
  };

  const buildShareReviewWaUrl = (rev: CustomerReview) => {
    const text = [
      'Halo Lemper Sepinggan Official, saya ingin membagikan ulasan pelanggan dari website www.lempersepinggan.com:',
      '',
      `Nama: ${rev.author} (${rev.city})`,
      `Produk: ${rev.product}`,
      `Rating: ${rev.rating}/5 bintang`,
      `Ulasan: "${rev.comment}"`,
    ].join('\n');
    return buildWhatsAppUrl(text);
  };

  return (
    <section
      id="ulasan"
      aria-labelledby="ulasan-heading"
      className="py-16 lg:py-24 bg-[#FAFAF8] border-t border-[#E4E4DD]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header + Aggregate Rating Summary */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#575B53]">
              Ulasan Pelanggan · Balikpapan &amp; Nusantara
            </p>
            <h2
              id="ulasan-heading"
              className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1A1C19] tracking-tight"
            >
              Kata Pelanggan Tentang Lemper Sepinggan
            </h2>
            <p className="mt-3 text-[15px] text-[#4A4E47] leading-relaxed">
              Pengalaman nyata pelanggan ritel, pembeli oleh-oleh khas Balikpapan, hingga pemesan
              snack box rapat dan Onigiri Sugoi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-3 pr-5 border-r border-[#E4E4DD]">
              <span className="font-display text-3xl sm:text-4xl font-bold text-[#1A1C19] tabular-nums leading-none">
                {averageRating}
              </span>
              <div>
                <StarRow rating={5} size="md" />
                <p className="text-[11px] text-[#575B53] mt-1 tabular-nums">
                  Dari {allReviews.length} ulasan pelanggan
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsFormOpen((prev) => !prev);
                setFormError(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              {isFormOpen ? (
                <>
                  <X className="w-4 h-4 shrink-0" />
                  <span>Tutup Form</span>
                </>
              ) : (
                <>
                  <PenLine className="w-4 h-4 shrink-0" />
                  <span>Tulis Ulasan Anda</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Newly Submitted Review Confirmation Banner */}
        {justSubmitted && (
          <div
            role="status"
            className="mt-6 p-4 sm:p-5 rounded-xl bg-white border border-[#1B4332]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1A1C19]">
                  Terima kasih, {justSubmitted.author}! Ulasan Anda sudah ditampilkan.
                </p>
                <p className="text-xs text-[#575B53] mt-0.5">
                  Ingin ulasan Anda juga diverifikasi tim kami agar tampil permanen untuk seluruh
                  pengunjung? Kirim salinannya lewat WhatsApp resmi.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={buildShareReviewWaUrl(justSubmitted)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Kirim ke WA Admin</span>
              </a>
              <button
                type="button"
                onClick={() => setJustSubmitted(null)}
                aria-label="Tutup pemberitahuan"
                className="p-2 text-[#575B53] hover:text-[#1A1C19] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Collapsible User-Generated Review Form */}
        {isFormOpen && (
          <form
            onSubmit={handleSubmit}
            className="mt-6 p-6 sm:p-7 rounded-2xl bg-white border border-[#DFDFD7] shadow-xs"
            noValidate
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EFEFE9]">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#1A1C19]">
                  Bagikan Pengalaman Anda
                </h3>
                <p className="text-xs text-[#575B53] mt-0.5">
                  Ulasan Anda membantu pelanggan lain memilih lemper, oleh-oleh, dan jajanan favorit
                  di Balikpapan.
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="review-author"
                  className="block text-xs font-semibold text-[#1A1C19] mb-1.5"
                >
                  Nama Anda
                </label>
                <input
                  id="review-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Contoh: Siti Rahmawati"
                  maxLength={60}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFDFD7] bg-[#FAFAF8] text-sm text-[#1A1C19] placeholder:text-[#8A8E85] focus:outline-none focus:border-[#1B4332]"
                />
              </div>

              <div>
                <label
                  htmlFor="review-city"
                  className="block text-xs font-semibold text-[#1A1C19] mb-1.5"
                >
                  Kota / Kecamatan
                </label>
                <input
                  id="review-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Contoh: Balikpapan Selatan / Samarinda"
                  maxLength={50}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFDFD7] bg-[#FAFAF8] text-sm text-[#1A1C19] placeholder:text-[#8A8E85] focus:outline-none focus:border-[#1B4332]"
                />
              </div>

              <div>
                <label
                  htmlFor="review-product"
                  className="block text-xs font-semibold text-[#1A1C19] mb-1.5"
                >
                  Produk yang Dipesan
                </label>
                <select
                  id="review-product"
                  value={productIndex}
                  onChange={(e) => setProductIndex(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFDFD7] bg-[#FAFAF8] text-sm text-[#1A1C19] focus:outline-none focus:border-[#1B4332]"
                >
                  {PRODUCT_OPTIONS.map((opt, idx) => (
                    <option key={opt.label} value={idx}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#1A1C19] mb-1.5">
                  Penilaian Anda
                </span>
                <div className="flex items-center gap-1.5 h-[42px]">
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const active = starValue <= (hoverRating ?? rating);
                    return (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => setRating(starValue)}
                        onMouseEnter={() => setHoverRating(starValue)}
                        onMouseLeave={() => setHoverRating(null)}
                        aria-label={`Beri ${starValue} bintang`}
                        className="p-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B4332] rounded"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            active ? 'fill-[#B47B1B] text-[#B47B1B]' : 'text-[#D6D6CE]'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-xs font-medium text-[#575B53] tabular-nums">
                    {hoverRating ?? rating} / 5
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="review-comment"
                className="block text-xs font-semibold text-[#1A1C19] mb-1.5"
              >
                Ulasan Anda
              </label>
              <textarea
                id="review-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ceritakan rasa, kemasan, atau pengalaman memesan Lemper Sepinggan..."
                maxLength={450}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFDFD7] bg-[#FAFAF8] text-sm text-[#1A1C19] placeholder:text-[#8A8E85] focus:outline-none focus:border-[#1B4332]"
              />
            </div>

            {formError && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#991B1B]">
                {formError}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2.5 rounded-lg border border-[#DFDFD7] text-xs font-semibold text-[#4A4E47] hover:bg-[#F3F3EF] transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                Publikasikan Ulasan
              </button>
            </div>
          </form>
        )}

        {/* Clean Underline Filter Tabs (Zero-Pill Discipline) */}
        <div
          className="mt-8 flex items-center gap-6 overflow-x-auto border-b border-[#E4E4DD]"
          role="tablist"
          aria-label="Filter topik ulasan"
        >
          {REVIEW_TOPICS.map((topic) => {
            const isSelected = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedTopic(topic)}
                className={`pb-3 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#1B4332] text-[#1B4332] font-semibold'
                    : 'border-transparent text-[#575B53] hover:text-[#1A1C19]'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>

        {/* Reviews Grid (3-Column Desktop, 2-Column Tablet, 1-Column Mobile) */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReviews.map((review) => (
            <article
              key={review.id}
              className="p-6 rounded-xl bg-white border border-[#E4E4DD] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <StarRow rating={review.rating} />
                  <div className="flex items-center gap-2">
                    <time
                      dateTime={review.dateIso}
                      className="text-[11px] text-[#787C73] tabular-nums"
                    >
                      {review.dateLabel}
                    </time>
                    {review.isUserSubmitted && (
                      <button
                        type="button"
                        onClick={() => handleRemoveUserReview(review.id)}
                        aria-label="Hapus ulasan Anda"
                        title="Hapus ulasan Anda"
                        className="text-[#8A8E85] hover:text-[#991B1B] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-3.5 text-xs sm:text-[13px] text-[#3B3F38] leading-relaxed">
                  “{review.comment}”
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#EFEFE9]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-[#1A1C19] leading-snug">
                    {review.author}
                  </h3>
                  {review.isUserSubmitted && (
                    <span className="text-[11px] font-semibold text-[#1B4332]">Ulasan Anda</span>
                  )}
                </div>
                <p className="text-xs text-[#575B53] mt-0.5">
                  {review.city} · <span className="text-[#787C73]">{review.product}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
