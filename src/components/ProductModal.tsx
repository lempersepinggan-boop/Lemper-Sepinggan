import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import type { Product, ProductVariant } from '../types';
import { formatRupiah } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (params: {
    product: Product;
    variant?: ProductVariant;
    quantity: number;
    note?: string;
  }) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants?.[0]?.id ?? '');
      setQuantity(1);
      setNote('');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant = product.variants?.find((v) => v.id === selectedVariantId);
  const unitPrice = product.price + (activeVariant?.priceDelta ?? 0);
  const totalPrice = unitPrice * quantity;

  const handleSubmit = () => {
    onAddToCart({
      product,
      variant: activeVariant,
      quantity,
      note: note.trim() || undefined,
    });
    onClose();
  };

  const hasImage = Boolean(product.image);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1C19]/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className={`relative w-full bg-white rounded-2xl border border-[#E4E4DD] shadow-xl overflow-hidden max-h-[92vh] flex flex-col ${
          hasImage ? 'max-w-3xl md:grid md:grid-cols-12' : 'max-w-xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/95 border border-[#E4E4DD] text-[#1A1C19] hover:bg-[#F3F3EF] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Product Photography (Only when product has image) */}
        {hasImage && product.image && (
          <div className="md:col-span-5 bg-[#F3F3EF] relative min-h-[220px] md:min-h-full">
            <SafeImage
              src={product.image}
              alt={product.imageAlt || product.name}
              fallbackTitle={product.name}
              loading="eager"
              className={`w-full h-full object-cover aspect-[4/3] md:aspect-auto ${
                product.imagePosition || ''
              }`}
            />
          </div>
        )}

        {/* Right: Contiguous Purchase Module */}
        <div
          className={`${
            hasImage ? 'md:col-span-7' : 'w-full'
          } p-6 sm:p-8 overflow-y-auto flex flex-col justify-between gap-6`}
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#575B53] mb-2">
              <span>{product.category}</span>
              {product.highlight && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#A16207] font-semibold">{product.highlight}</span>
                </>
              )}
            </div>

            <h3
              id="product-modal-title"
              className="font-display text-2xl sm:text-[26px] font-semibold text-[#1A1C19] leading-tight pr-8"
            >
              {product.name}
            </h3>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="text-xl font-bold text-[#1B4332] tabular-nums">
                {formatRupiah(unitPrice)}
              </span>
              {(activeVariant?.originalPrice ||
                (product.originalPrice && !activeVariant?.priceDelta)) && (
                <span className="text-sm text-[#787C73] line-through tabular-nums">
                  {formatRupiah(activeVariant?.originalPrice ?? product.originalPrice!)}
                </span>
              )}
              <span className="text-xs text-[#575B53]">
                {activeVariant ? activeVariant.label : product.unitLabel}
              </span>
            </div>

            <p className="mt-4 text-sm text-[#4A4E47] leading-relaxed">{product.description}</p>

            {/* Variant Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="mt-6">
                <label className="block text-xs font-semibold text-[#1A1C19] mb-2.5">
                  Pilih Varian / Kemasan
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === selectedVariantId;
                    const variantFinalPrice = product.price + variant.priceDelta;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-xs transition-all duration-150 cursor-pointer ${
                          isSelected
                            ? 'border-[#1B4332] bg-[#1B4332]/5 text-[#1A1C19]'
                            : 'border-[#E4E4DD] bg-white text-[#4A4E47] hover:border-[#BFC3B8]'
                        }`}
                      >
                        <div className="font-semibold text-[#1A1C19] leading-snug">
                          {variant.label}
                        </div>
                        <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                          <span className="text-[#1B4332] font-semibold">
                            {formatRupiah(variantFinalPrice)}
                          </span>
                          {variant.originalPrice && (
                            <span className="text-[11px] text-[#8A8E85] line-through">
                              {formatRupiah(variant.originalPrice)}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional Note */}
            <div className="mt-5">
              <label
                htmlFor="item-note-input"
                className="block text-xs font-semibold text-[#1A1C19] mb-1.5"
              >
                Catatan Khusus (Opsional)
              </label>
              <input
                id="item-note-input"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Hangat saat kirim, sambal dipisah, tanpa keju"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E4E4DD] bg-[#FAFAF8] text-[#1A1C19] placeholder:text-[#8A8E85] focus:outline-none focus:border-[#1B4332] focus:bg-white transition-colors"
              />
            </div>
          </div>

          {/* Quantity & Primary Buy Action */}
          <div className="pt-4 border-t border-[#E4E4DD] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="inline-flex items-center justify-between border border-[#E4E4DD] rounded-lg bg-[#FAFAF8] px-1.5 h-11 sm:w-32 shrink-0">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Kurangi jumlah"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#1A1C19] hover:bg-[#E4E4DD]/60 transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-semibold tabular-nums text-[#1A1C19]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Tambah jumlah"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#1A1C19] hover:bg-[#E4E4DD]/60 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 h-11 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>Tambah ke Keranjang</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatRupiah(totalPrice)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
