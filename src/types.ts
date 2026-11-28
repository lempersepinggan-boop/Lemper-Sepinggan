export type ProductCategory =
  | 'Semua'
  | 'Lemper Bakar'
  | 'Kue Tradisional'
  | 'Bakpao & Mantau'
  | 'Bakery'
  | 'Pastry'
  | 'Onigiri';

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
  originalPrice?: number;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'Semua'>;
  shortNote: string;
  description: string;
  price: number;
  originalPrice?: number;
  unitLabel: string;
  image?: string;
  imageAlt?: string;
  imagePosition?: string;
  highlight?: string;
  variants?: ProductVariant[];
  isBestSeller?: boolean;
  isPromo?: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  category: Exclude<ProductCategory, 'Semua'>;
  variantLabel?: string;
  unitPrice: number;
  quantity: number;
  image?: string;
  note?: string;
}

export interface PromoCode {
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'fixed' | 'shipping';
  value: number;
  minSubtotal: number;
  minQty?: number;
  maxDiscount?: number;
}

export type DeliveryMethod = 'kurir_balikpapan' | 'ambil_sendiri' | 'katering_rapat';
export type PaymentMethod = 'transfer_bank' | 'qris' | 'cod_balikpapan';

export interface CheckoutFormData {
  customerName: string;
  phone: string;
  deliveryMethod: DeliveryMethod;
  address: string;
  scheduleDate: string;
  scheduleTime: string;
  paymentMethod: PaymentMethod;
  orderNote: string;
}

export interface ConfirmedOrder {
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  promoCode: string | null;
  discountAmount: number;
  deliveryFee: number;
  grandTotal: number;
  customer: CheckoutFormData;
  whatsappUrl: string;
  plainSummary: string;
}
