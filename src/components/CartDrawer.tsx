import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { PROMO_CODES } from '../data/catalog';
import type {
  CartItem,
  CheckoutFormData,
  ConfirmedOrder,
  DeliveryMethod,
  PaymentMethod,
} from '../types';
import {
  trackCheckoutCreated,
  trackPromoApplied,
  trackWhatsAppOrderClick,
} from '../utils/analytics';
import {
  BRAND_CONTACT,
  buildOrderSummaryText,
  buildWhatsAppUrl,
  formatRupiah,
  generateOrderNumber,
  getDeliveryLabel,
  getPaymentLabel,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  appliedPromoCode: string | null;
  onApplyPromoCode: (code: string | null) => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'receipt';

const DEFAULT_DELIVERY_FEE = 12000;

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  appliedPromoCode,
  onApplyPromoCode,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  const [form, setForm] = useState<CheckoutFormData>({
    customerName: '',
    phone: '',
    deliveryMethod: 'kurir_balikpapan',
    address: '',
    scheduleDate: getTodayDateString(),
    scheduleTime: '09:00 - 11:00 WITA',
    paymentMethod: 'transfer_bank',
    orderNote: '',
  });

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const activePromo = PROMO_CODES.find((p) => p.code === appliedPromoCode) ?? null;

  const baseDeliveryFee =
    form.deliveryMethod === 'ambil_sendiri' ? 0 : DEFAULT_DELIVERY_FEE;

  let discountAmount = 0;
  let effectiveDeliveryFee = baseDeliveryFee;
  let promoEligible = false;

  if (activePromo) {
    const meetsRequirement = activePromo.minQty
      ? totalQty >= activePromo.minQty
      : subtotal >= activePromo.minSubtotal;
    if (meetsRequirement) {
      promoEligible = true;
      if (activePromo.type === 'percent') {
        const raw = Math.round((subtotal * activePromo.value) / 100);
        discountAmount = activePromo.maxDiscount ? Math.min(raw, activePromo.maxDiscount) : raw;
      } else if (activePromo.type === 'fixed') {
        discountAmount = Math.min(activePromo.value, subtotal);
      } else if (activePromo.type === 'shipping') {
        effectiveDeliveryFee = 0;
        discountAmount = baseDeliveryFee;
      }
    }
  }

  const grandTotal =
    activePromo?.type === 'shipping' && promoEligible
      ? subtotal
      : Math.max(0, subtotal - discountAmount + effectiveDeliveryFee);

  const handlePromoSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) return;
    const found = PROMO_CODES.find((p) => p.code === cleaned);
    if (!found) {
      setPromoError(
        'Kode promo tidak ditemukan. Coba SEPINGGAN10, HEMAT15, ONGKIRBPN, atau FOLLOWLS10.'
      );
      return;
    }
    if (found.minQty && totalQty < found.minQty) {
      setPromoError(
        `Kode ${found.code} membutuhkan minimal pembelian ${found.minQty} pcs produk apa saja (saat ini ${totalQty} pcs).`
      );
      return;
    }
    if (!found.minQty && subtotal < found.minSubtotal) {
      setPromoError(
        `Kode ${found.code} membutuhkan minimal belanja ${formatRupiah(found.minSubtotal)}.`
      );
      return;
    }
    setPromoError(null);
    onApplyPromoCode(found.code);
    trackPromoApplied(found.code);
    setPromoInput('');
  };

  const handleSelectQuickPromo = (code: string) => {
    const found = PROMO_CODES.find((p) => p.code === code);
    if (!found) return;
    if (found.minQty && totalQty < found.minQty) {
      setPromoError(
        `Tambahkan ${found.minQty - totalQty} pcs lagi untuk memakai ${found.code} (min. ${found.minQty} pcs produk apa saja).`
      );
      return;
    }
    if (!found.minQty && subtotal < found.minSubtotal) {
      setPromoError(
        `Tambahkan belanja ${formatRupiah(found.minSubtotal - subtotal)} lagi untuk memakai ${found.code}.`
      );
      return;
    }
    setPromoError(null);
    onApplyPromoCode(code);
    trackPromoApplied(code);
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.customerName.trim()) {
      setFormError('Mohon isi nama lengkap pemesan.');
      return;
    }
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 9) {
      setFormError('Mohon isi nomor WhatsApp yang aktif (minimal 9 digit).');
      return;
    }
    if (form.deliveryMethod !== 'ambil_sendiri' && !form.address.trim()) {
      setFormError('Mohon isi alamat lengkap pengiriman di Balikpapan.');
      return;
    }

    setFormError(null);
    const orderNumber = generateOrderNumber();
    const actualDiscount = promoEligible ? discountAmount : 0;
    const usedPromo = promoEligible && activePromo ? activePromo.code : null;
    const finalDeliveryFee =
      activePromo?.type === 'shipping' && promoEligible ? 0 : baseDeliveryFee;
    const finalGrandTotal =
      activePromo?.type === 'shipping' && promoEligible
        ? subtotal
        : Math.max(0, subtotal - actualDiscount + finalDeliveryFee);

    const plainSummary = buildOrderSummaryText({
      orderNumber,
      items,
      subtotal,
      promoCode: usedPromo,
      discountAmount: activePromo?.type === 'shipping' ? 0 : actualDiscount,
      deliveryFee: finalDeliveryFee,
      grandTotal: finalGrandTotal,
      customer: form,
    });

    const order: ConfirmedOrder = {
      orderNumber,
      createdAt: new Date().toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      items: [...items],
      subtotal,
      promoCode: usedPromo,
      discountAmount: actualDiscount,
      deliveryFee: finalDeliveryFee,
      grandTotal: finalGrandTotal,
      customer: { ...form },
      whatsappUrl: buildWhatsAppUrl(plainSummary),
      plainSummary,
    };

    trackCheckoutCreated(orderNumber, finalGrandTotal, totalQty);
    setConfirmedOrder(order);
    onClearCart();
    setStep('receipt');
  };

  const handleCopySummary = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(confirmedOrder.plainSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleCloseDrawer = () => {
    if (step === 'receipt') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1A1C19]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang dan Pemesanan Lemper Sepinggan"
      onClick={handleCloseDrawer}
    >
      <div
        className="w-full max-w-lg bg-white h-full flex flex-col border-l border-[#E4E4DD] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E4E4DD] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Kembali ke keranjang"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E4E4DD] text-[#1A1C19] hover:bg-[#F3F3EF] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1A1C19]">
                {step === 'cart' && 'Keranjang Belanja'}
                {step === 'checkout' && 'Data Pemesanan'}
                {step === 'receipt' && 'Ringkasan Pesanan'}
              </h2>
              <p className="text-xs text-[#575B53]">
                {step === 'cart' && `${items.reduce((acc, i) => acc + i.quantity, 0)} item dipilih`}
                {step === 'checkout' && 'Lengkapi detail kirim & pembayaran'}
                {step === 'receipt' && 'Siap dikirim ke WhatsApp Layanan Konsumen'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Tutup keranjang"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#4A4E47] hover:bg-[#F3F3EF] hover:text-[#1A1C19] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: CART */}
        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {items.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#F3F3EF] flex items-center justify-center text-[#575B53] mb-4">
                    <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#1A1C19]">
                    Keranjang masih kosong
                  </h3>
                  <p className="text-sm text-[#575B53] mt-1.5 max-w-xs mx-auto">
                    Pilih Lemper Bakar, Kue Tradisional, Bakery, Pastry, atau Onigiri dari katalog kami.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors cursor-pointer"
                  >
                    Lihat Katalog Menu
                  </button>
                </div>
              ) : (
                <>
                  {/* Cart Items */}
                  <ul className="divide-y divide-[#E4E4DD]">
                    {items.map((item) => (
                      <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                        {item.image && (
                          <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F3F3EF] shrink-0">
                            <SafeImage
                              src={item.image}
                              alt={item.name}
                              fallbackTitle={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="text-sm font-semibold text-[#1A1C19] truncate">
                                {item.name}
                              </h4>
                              {item.variantLabel && (
                                <p className="text-xs text-[#575B53] mt-0.5">{item.variantLabel}</p>
                              )}
                              {item.note && (
                                <p className="text-xs text-[#787C73] mt-0.5 italic">
                                  Catatan: {item.note}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Hapus ${item.name}`}
                              className="p-1.5 text-[#787C73] hover:text-red-700 transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-3">
                            <span className="text-sm font-semibold text-[#1B4332] tabular-nums">
                              {formatRupiah(item.unitPrice * item.quantity)}
                            </span>

                            <div className="inline-flex items-center border border-[#E4E4DD] rounded-lg bg-[#FAFAF8]">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, -1)}
                                aria-label="Kurangi jumlah"
                                className="w-8 h-8 inline-flex items-center justify-center text-[#1A1C19] hover:bg-[#E4E4DD]/60 transition-colors cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center text-xs font-semibold tabular-nums text-[#1A1C19]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, 1)}
                                aria-label="Tambah jumlah"
                                className="w-8 h-8 inline-flex items-center justify-center text-[#1A1C19] hover:bg-[#E4E4DD]/60 transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo Code Section */}
                  <div className="pt-4 border-t border-[#E4E4DD]">
                    <label
                      htmlFor="promo-code-input"
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1C19] mb-2"
                    >
                      <Tag className="w-3.5 h-3.5 text-[#1B4332]" />
                      <span>Kode Promo</span>
                    </label>

                    <form onSubmit={handlePromoSubmit} className="flex gap-2">
                      <input
                        id="promo-code-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => {
                          setPromoInput(e.target.value);
                          setPromoError(null);
                        }}
                        placeholder="Masukkan kode (cth. SEPINGGAN10)"
                        className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E4DD] bg-[#FAFAF8] text-[#1A1C19] uppercase placeholder:normal-case placeholder:text-[#8A8E85] focus:outline-none focus:border-[#1B4332] focus:bg-white"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 text-xs font-semibold rounded-lg border border-[#1B4332] text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Terapkan
                      </button>
                    </form>

                    {promoError && (
                      <p className="mt-2 text-xs text-red-700" role="alert">
                        {promoError}
                      </p>
                    )}

                    {activePromo && (
                      <div className="mt-2.5 flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F3F3EF] text-xs">
                        <div>
                          <span className="font-semibold text-[#1B4332]">{activePromo.code}</span>
                          <span className="text-[#575B53] ml-1.5">
                            {promoEligible
                              ? 'Aktif digunakan'
                              : activePromo.minQty
                                ? `Min. ${activePromo.minQty} pcs produk apa saja`
                                : `Min. belanja ${formatRupiah(activePromo.minSubtotal)}`}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onApplyPromoCode(null)}
                          className="text-[#575B53] hover:text-[#1A1C19] underline cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    )}

                    {/* Quick Apply Promos */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {PROMO_CODES.map((promo) => (
                        <button
                          key={promo.code}
                          type="button"
                          onClick={() => handleSelectQuickPromo(promo.code)}
                          className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                            appliedPromoCode === promo.code
                              ? 'border-[#1B4332] bg-[#1B4332] text-white'
                              : 'border-[#E4E4DD] bg-white text-[#4A4E47] hover:border-[#1B4332]'
                          }`}
                        >
                          {promo.code}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-[#E4E4DD] bg-[#FAFAF8] space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#575B53]">
                    <span>Subtotal Produk</span>
                    <span className="tabular-nums font-medium text-[#1A1C19]">
                      {formatRupiah(subtotal)}
                    </span>
                  </div>
                  {promoEligible && activePromo && (
                    <div className="flex justify-between text-[#1B4332]">
                      <span>Promo ({activePromo.code})</span>
                      <span className="tabular-nums font-medium">
                        {activePromo.type === 'shipping'
                          ? 'Gratis Ongkir Balikpapan'
                          : `-${formatRupiah(discountAmount)}`}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#1A1C19] font-semibold pt-2 border-t border-[#E4E4DD]">
                    <span>Estimasi Total</span>
                    <span className="tabular-nums text-base">
                      {formatRupiah(
                        activePromo?.type === 'shipping' && promoEligible
                          ? subtotal
                          : Math.max(0, subtotal - (promoEligible ? discountAmount : 0))
                      )}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3 px-4 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Lanjut ke Data Pemesanan
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: CHECKOUT FORM */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
                >
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="checkout-name" className="block text-xs font-semibold text-[#1A1C19] mb-1.5">
                  Nama Lengkap Pemesan *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                  placeholder="Nama Anda atau nama instansi"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E4DD] bg-[#FAFAF8] text-[#1A1C19] focus:outline-none focus:border-[#1B4332] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-semibold text-[#1A1C19] mb-1.5">
                  Nomor WhatsApp Aktif *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="Contoh: 0812-xxxx-xxxx"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E4DD] bg-[#FAFAF8] text-[#1A1C19] focus:outline-none focus:border-[#1B4332] focus:bg-white"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#1A1C19] mb-1.5">
                  Metode Pengambilan / Pengiriman *
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {(
                    [
                      {
                        value: 'kurir_balikpapan',
                        label: 'Kurir Instan Area Balikpapan',
                        desc: 'Rp 12.000 · Gratis dengan kode ONGKIRBPN min. pembelian 20 pcs produk apa saja',
                      },
                      {
                        value: 'ambil_sendiri',
                        label: 'Ambil Sendiri (Self-Pickup Sepinggan)',
                        desc: 'Gratis ongkir · Diambil sesuai jadwal pilihan',
                      },
                      {
                        value: 'katering_rapat',
                        label: 'Pesanan Rapat / Snack Box / Katering',
                        desc: 'Pengiriman terjadwal untuk kantor, instansi & acara',
                      },
                    ] as { value: DeliveryMethod; label: string; desc: string }[]
                  ).map((option) => (
                    <label
                      key={option.value}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        form.deliveryMethod === option.value
                          ? 'border-[#1B4332] bg-[#1B4332]/5'
                          : 'border-[#E4E4DD] hover:border-[#BFC3B8]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryMethod"
                        value={option.value}
                        checked={form.deliveryMethod === option.value}
                        onChange={() =>
                          setForm((f) => ({ ...f, deliveryMethod: option.value }))
                        }
                        className="mt-0.5 accent-[#1B4332]"
                      />
                      <div className="text-xs">
                        <div className="font-semibold text-[#1A1C19]">{option.label}</div>
                        <div className="text-[#575B53] mt-0.5">{option.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {form.deliveryMethod !== 'ambil_sendiri' && (
                <div>
                  <label htmlFor="checkout-address" className="block text-xs font-semibold text-[#1A1C19] mb-1.5">
                    Alamat Lengkap Pengiriman (Balikpapan) *
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    required
                    value={form.address}
                    onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                    placeholder="Nama jalan, nomor rumah/gedung, kelurahan, patokan..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E4DD] bg-[#FAFAF8] text-[#1A1C19] focus:outline-none focus:border-[#1B4332] focus:bg-white resize-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="checkout-date" className="block text-xs font-semibold text-[#1A1C19] mb-1.5">
                    Tanggal Kirim / Ambil
                  </label>
                  <input
                    id="checkout-date"
                    type="date"
                    value={form.scheduleDate}
                    onChange={(e) => setForm((f) => ({ ...f, scheduleDate: e.target.value }))}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#E4E4DD] bg-[#FAFAF8] text-[#1A1C19] focus:outline-none focus:border-[#1B4332] focus:bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-time" className="block text-xs font-semibold text-[#1A1C19] mb-1.5">
                    Sesi Waktu
                  </label>
                  <select
                    id="checkout-time"
                    value={form.scheduleTime}
                    onChange={(e) => setForm((f) => ({ ...f, scheduleTime: e.target.value }))}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#E4E4DD] bg-[#FAFAF8] text-[#1A1C19] focus:outline-none focus:border-[#1B4332] focus:bg-white"
                  >
                    <option value="07:00 - 09:00 WITA">07:00 - 09:00 WITA</option>
                    <option value="09:00 - 11:00 WITA">09:00 - 11:00 WITA</option>
                    <option value="11:00 - 14:00 WITA">11:00 - 14:00 WITA</option>
                    <option value="14:00 - 17:00 WITA">14:00 - 17:00 WITA</option>
                    <option value="17:00 - 20:00 WITA">17:00 - 20:00 WITA</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#1A1C19] mb-1.5">
                  Metode Pembayaran *
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {(
                    [
                      { value: 'transfer_bank', label: 'Transfer Bank (BCA / Mandiri / BRI)' },
                      { value: 'qris', label: 'QRIS (Semua E-Wallet & Mobile Banking)' },
                      { value: 'cod_balikpapan', label: 'Bayar di Tempat / COD (Khusus Balikpapan)' },
                    ] as { value: PaymentMethod; label: string }[]
                  ).map((option) => (
                    <label
                      key={option.value}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg border cursor-pointer text-xs font-medium transition-colors ${
                        form.paymentMethod === option.value
                          ? 'border-[#1B4332] bg-[#1B4332]/5 text-[#1A1C19]'
                          : 'border-[#E4E4DD] text-[#4A4E47] hover:border-[#BFC3B8]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.value}
                        checked={form.paymentMethod === option.value}
                        onChange={() =>
                          setForm((f) => ({ ...f, paymentMethod: option.value }))
                        }
                        className="accent-[#1B4332]"
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-note" className="block text-xs font-semibold text-[#1A1C19] mb-1.5">
                  Catatan Pesanan (Opsional)
                </label>
                <input
                  id="checkout-note"
                  type="text"
                  value={form.orderNote}
                  onChange={(e) => setForm((f) => ({ ...f, orderNote: e.target.value }))}
                  placeholder="Contoh: Kartu ucapan untuk hampers atau nota resmi kantor"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E4DD] bg-[#FAFAF8] text-[#1A1C19] focus:outline-none focus:border-[#1B4332] focus:bg-white"
                />
              </div>
            </div>

            <div className="px-6 py-5 border-t border-[#E4E4DD] bg-[#FAFAF8] space-y-3">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-[#575B53]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#1A1C19]">{formatRupiah(subtotal)}</span>
                </div>
                {promoEligible && activePromo && activePromo.type !== 'shipping' && (
                  <div className="flex justify-between text-[#1B4332]">
                    <span>Diskon ({activePromo.code})</span>
                    <span className="tabular-nums">-{formatRupiah(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#575B53]">
                  <span>Estimasi Ongkir</span>
                  <span className="tabular-nums text-[#1A1C19]">
                    {effectiveDeliveryFee === 0 ? 'Gratis' : formatRupiah(effectiveDeliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#1A1C19] pt-2 border-t border-[#E4E4DD]">
                  <span>Total Pembayaran</span>
                  <span className="tabular-nums">{formatRupiah(grandTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Buat Pesanan &amp; Lanjut Konfirmasi
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER RECEIPT & WHATSAPP CHECKOUT */}
        {step === 'receipt' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
            <div className="p-4 rounded-xl bg-[#F3F3EF] border border-[#E4E4DD]">
              <div className="text-xs font-semibold text-[#1B4332]">
                Pesanan #{confirmedOrder.orderNumber} Terbentuk
              </div>
              <p className="text-xs text-[#4A4E47] mt-1 leading-relaxed">
                Klik tombol WhatsApp di bawah untuk mengirim rincian pesanan langsung ke admin resmi
                Lemper Sepinggan ({BRAND_CONTACT.whatsappDisplay}) guna konfirmasi stok dan pembayaran.
              </p>
            </div>

            <div className="space-y-2 text-xs text-[#4A4E47] border-b border-[#E4E4DD] pb-4">
              <div className="flex justify-between">
                <span>Pemesan</span>
                <span className="font-medium text-[#1A1C19]">{confirmedOrder.customer.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span>Layanan</span>
                <span className="font-medium text-[#1A1C19]">
                  {getDeliveryLabel(confirmedOrder.customer.deliveryMethod)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Jadwal</span>
                <span className="font-medium text-[#1A1C19]">
                  {confirmedOrder.customer.scheduleDate} · {confirmedOrder.customer.scheduleTime}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Pembayaran</span>
                <span className="font-medium text-[#1A1C19]">
                  {getPaymentLabel(confirmedOrder.customer.paymentMethod)}
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#1A1C19] mb-2.5">Rincian Item</h3>
              <ul className="space-y-2 text-xs">
                {confirmedOrder.items.map((item) => (
                  <li key={item.key} className="flex justify-between gap-3">
                    <span className="text-[#4A4E47]">
                      {item.name}
                      {item.variantLabel ? ` (${item.variantLabel})` : ''} × {item.quantity}
                    </span>
                    <span className="font-medium text-[#1A1C19] tabular-nums shrink-0">
                      {formatRupiah(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-3 border-t border-[#E4E4DD] flex justify-between text-sm font-bold text-[#1A1C19]">
                <span>Total Tagihan</span>
                <span className="tabular-nums text-[#1B4332]">
                  {formatRupiah(confirmedOrder.grandTotal)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <a
                href={confirmedOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackWhatsAppOrderClick('checkout_receipt_whatsapp', confirmedOrder.grandTotal)
                }
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Kirim Pesanan ke WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#E4E4DD] bg-white hover:bg-[#F3F3EF] text-[#1A1C19] text-xs font-semibold transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#1B4332]" />
                    <span>Ringkasan Pesanan Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Salin Ringkasan Pesanan</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full py-2.5 text-xs font-medium text-[#575B53] hover:text-[#1A1C19] transition-colors cursor-pointer"
              >
                Kembali ke Katalog
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
