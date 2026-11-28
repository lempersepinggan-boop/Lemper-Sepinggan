import type { CartItem, CheckoutFormData, DeliveryMethod, PaymentMethod } from '../types';

export const BRAND_CONTACT = {
  name: 'Lemper Sepinggan Official',
  city: 'Balikpapan, Kalimantan Timur',
  foundedYear: 2015,
  whatsappRaw: '6285752275515',
  whatsappDisplay: '0857-5227-5515',
  instagramHandle: '@lempersepinggan',
  instagramUrl: 'https://instagram.com/lempersepinggan',
  facebookHandle: '@lempersepinggan',
  facebookUrl: 'https://facebook.com/lempersepinggan',
  tiktokHandle: '@lempersepinggan',
  tiktokUrl: 'https://tiktok.com/@lempersepinggan',
} as const;

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDeliveryLabel(method: DeliveryMethod): string {
  switch (method) {
    case 'kurir_balikpapan':
      return 'Kurir Instan Area Balikpapan';
    case 'ambil_sendiri':
      return 'Ambil Sendiri (Self-Pickup Sepinggan)';
    case 'katering_rapat':
      return 'Pengiriman Pesanan Rapat / Katering';
  }
}

export function getPaymentLabel(method: PaymentMethod): string {
  switch (method) {
    case 'transfer_bank':
      return 'Transfer Bank (BCA / Mandiri / BRI)';
    case 'qris':
      return 'QRIS (Semua E-Wallet & Mobile Banking)';
    case 'cod_balikpapan':
      return 'Bayar di Tempat / COD (Khusus Balikpapan)';
  }
}

export function generateOrderNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `LS-${yy}${mm}${dd}-${rand}`;
}

export function buildOrderSummaryText(params: {
  orderNumber: string;
  items: CartItem[];
  subtotal: number;
  promoCode: string | null;
  discountAmount: number;
  deliveryFee: number;
  grandTotal: number;
  customer: CheckoutFormData;
}): string {
  const {
    orderNumber,
    items,
    subtotal,
    promoCode,
    discountAmount,
    deliveryFee,
    grandTotal,
    customer,
  } = params;

  const itemLines = items
    .map((item, idx) => {
      const variantText = item.variantLabel ? ` (${item.variantLabel})` : '';
      const noteText = item.note ? ` — Catatan: ${item.note}` : '';
      return `${idx + 1}. ${item.name}${variantText} x${item.quantity} = ${formatRupiah(item.unitPrice * item.quantity)}${noteText}`;
    })
    .join('\n');

  const lines = [
    `Halo Lemper Sepinggan Official, saya ingin konfirmasi pesanan:`,
    ``,
    `No. Pesanan: ${orderNumber}`,
    `Nama: ${customer.customerName}`,
    `No. WA: ${customer.phone}`,
    `Layanan: ${getDeliveryLabel(customer.deliveryMethod)}`,
    customer.deliveryMethod !== 'ambil_sendiri' ? `Alamat: ${customer.address}` : `Lokasi Ambil: Dapur Produksi Sepinggan, Balikpapan`,
    `Jadwal: ${customer.scheduleDate} (${customer.scheduleTime})`,
    `Pembayaran: ${getPaymentLabel(customer.paymentMethod)}`,
    ``,
    `Rincian Pesanan:`,
    itemLines,
    ``,
    `Subtotal: ${formatRupiah(subtotal)}`,
  ];

  if (promoCode && discountAmount > 0) {
    lines.push(`Promo (${promoCode}): -${formatRupiah(discountAmount)}`);
  }

  lines.push(
    `Estimasi Ongkir: ${deliveryFee === 0 ? 'Gratis' : formatRupiah(deliveryFee)}`,
    `Total Bayar: ${formatRupiah(grandTotal)}`
  );

  if (customer.orderNote.trim()) {
    lines.push(``, `Catatan Tambahan: ${customer.orderNote.trim()}`);
  }

  lines.push(``, `Mohon info ketersediaan & instruksi pembayaran selanjutnya. Terima kasih.`);

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND_CONTACT.whatsappRaw}?text=${encodeURIComponent(message)}`;
}

export function buildPartnershipInquiryUrl(): string {
  const message =
    'Halo Lemper Sepinggan Official, saya tertarik menanyakan informasi pemesanan Snack Box / Rapat atau Kemitraan Ritel & Kafe di Balikpapan.';
  return buildWhatsAppUrl(message);
}
