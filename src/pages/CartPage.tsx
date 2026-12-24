import { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import type { AppRoute, CartEntry, Coupon, CustomerProfile } from '../types';
import { formatDate, formatINR } from '../lib/format';
import { JewelleryImage } from '../components/JewelleryImage';

interface CartPageProps {
  customer: CustomerProfile | null;
  items: CartEntry[];
  subtotal: number;
  coupons: Coupon[];
  appliedCoupon: Coupon | null;
  discountAmount: number;
  onApplyCoupon: (code: string) => Promise<void>;
  onRemoveCoupon: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onOpenProduct: (productId: string) => void;
  onNavigate: (page: AppRoute) => void;
}

export function CartPage({
  customer,
  items,
  subtotal,
  coupons,
  appliedCoupon,
  discountAmount,
  onApplyCoupon,
  onRemoveCoupon,
  onUpdateQty,
  onRemoveItem,
  onOpenProduct,
  onNavigate,
}: CartPageProps) {
  const [codeInput, setCodeInput] = useState(appliedCoupon?.coupon_code ?? '');
  const [busy, setBusy] = useState(false);

  const finalTotal = Math.max(0, subtotal - discountAmount);
  const activeCoupons = coupons.filter(
    (c) => !c.is_used && new Date(c.expiry_date).getTime() > Date.now()
  );

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setBusy(true);
    try {
      await onApplyCoupon(codeInput.trim());
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12">
      <div className="pb-6 border-b border-[#E4D9C8]">
        <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-1.5">
          Shopping Bag
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1918]">
          Your selected heirlooms
        </h1>
      </div>

      {!customer ? (
        <div className="mt-10 bg-white border border-[#E4D9C8] p-10 text-center max-w-xl mx-auto">
          <ShoppingBag className="h-8 w-8 text-[#B8860B] mx-auto mb-3" strokeWidth={1.5} />
          <h2 className="font-display text-2xl font-semibold text-[#1F1918]">
            Sign in to manage your shopping bag
          </h2>
          <p className="mt-2 text-sm text-[#5C4F4C]">
            Your bag items, quiz coupons, and order confirmations are linked securely to your
            customer account.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="mt-6 px-6 py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors cursor-pointer"
          >
            Sign in or register
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 bg-white border border-[#E4D9C8] p-12 text-center max-w-xl mx-auto">
          <ShoppingBag className="h-8 w-8 text-[#B8860B] mx-auto mb-3" strokeWidth={1.5} />
          <h2 className="font-display text-2xl font-semibold text-[#1F1918]">
            Your shopping bag is empty
          </h2>
          <p className="mt-2 text-sm text-[#5C4F4C]">
            Discover temple necklaces, kemp chokers, jhumkas, and bridal oddiyanams to begin your
            selection.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="mt-6 px-6 py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors cursor-pointer"
          >
            Explore collection
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Item List */}
          <div className="lg:col-span-8 bg-white border border-[#E4D9C8] divide-y divide-[#EFE8DC]">
            {items.map((entry) => (
              <div key={entry.product_id} className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5">
                <button
                  type="button"
                  onClick={() => onOpenProduct(entry.product_id)}
                  className="w-full sm:w-36 aspect-[4/3] bg-[#F2EBE0] shrink-0 overflow-hidden cursor-pointer"
                >
                  <JewelleryImage
                    src={entry.product.image_url}
                    alt={entry.product.name}
                    className="w-full h-full object-cover"
                  />
                </button>

                <div className="flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#5C4F4C]">{entry.product.category}</p>
                      <button
                        type="button"
                        onClick={() => onOpenProduct(entry.product_id)}
                        className="text-left"
                      >
                        <h2 className="font-display text-2xl font-semibold text-[#1F1918] hover:text-[#58111A] leading-snug">
                          {entry.product.name}
                        </h2>
                      </button>
                      <p className="text-xs text-[#5C4F4C] mt-0.5 tabular-nums">
                        {formatINR(entry.product.price)} each · {entry.product.stock} in stock
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(entry.product_id)}
                      aria-label={`Remove ${entry.product.name}`}
                      className="p-2 text-[#5C4F4C] hover:text-[#58111A] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between gap-4">
                    <div className="inline-flex items-center border border-[#E4D9C8] bg-[#FAF7F2]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(entry.product_id, entry.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="h-9 w-9 flex items-center justify-center hover:bg-[#EFE8DC] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold tabular-nums">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={entry.quantity >= entry.product.stock}
                        onClick={() => onUpdateQty(entry.product_id, entry.quantity + 1)}
                        aria-label="Increase quantity"
                        className="h-9 w-9 flex items-center justify-center hover:bg-[#EFE8DC] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="text-base font-semibold text-[#1F1918] tabular-nums">
                      {formatINR(entry.line_total)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Panel */}
          <aside className="lg:col-span-4 bg-white border border-[#E4D9C8] p-6 sm:p-7 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-semibold text-[#1F1918] pb-4 border-b border-[#EFE8DC]">
              Order summary
            </h2>

            <form onSubmit={handleApply} className="mt-5">
              <label htmlFor="cart-coupon" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                Bridal quiz discount coupon
              </label>
              <div className="flex gap-2">
                <input
                  id="cart-coupon"
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  placeholder="ORNA20-XXXXXX"
                  className="flex-1 min-w-0 px-3 py-2 text-sm uppercase bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                />
                <button
                  type="submit"
                  disabled={busy || !codeInput.trim()}
                  className="px-4 py-2 text-xs font-semibold border border-[#58111A] text-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Apply
                </button>
              </div>
            </form>

            {appliedCoupon && (
              <div className="mt-3 flex items-center justify-between gap-2 text-xs bg-[#F2EBE0] border border-[#E4D9C8] px-3 py-2">
                <span className="inline-flex items-center gap-1.5 text-[#58111A] font-medium">
                  <Tag className="h-3.5 w-3.5" />
                  {appliedCoupon.coupon_code} ({appliedCoupon.discount_percentage}% off)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onRemoveCoupon();
                    setCodeInput('');
                  }}
                  className="text-[#5C4F4C] underline hover:text-[#58111A] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            {activeCoupons.length > 0 && !appliedCoupon && (
              <div className="mt-3 text-xs text-[#5C4F4C] space-y-1.5">
                <p>Available earned coupons:</p>
                {activeCoupons.slice(0, 3).map((c) => (
                  <button
                    key={c.coupon_code}
                    type="button"
                    onClick={() => {
                      setCodeInput(c.coupon_code);
                      void onApplyCoupon(c.coupon_code);
                    }}
                    className="w-full text-left flex items-center justify-between px-2.5 py-1.5 bg-[#FAF7F2] border border-[#E4D9C8] hover:border-[#58111A] cursor-pointer"
                  >
                    <span className="font-medium text-[#58111A] tabular-nums">{c.coupon_code}</span>
                    <span>
                      {c.discount_percentage}% · exp {formatDate(c.expiry_date)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {activeCoupons.length === 0 && !appliedCoupon && (
              <p className="mt-3 text-xs text-[#5C4F4C]">
                No unused coupon yet?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="text-[#58111A] underline cursor-pointer"
                >
                  Take the bridal quiz
                </button>{' '}
                to earn up to 20% off.
              </p>
            )}

            <dl className="mt-6 pt-4 border-t border-[#EFE8DC] space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#5C4F4C]">Subtotal</dt>
                <dd className="font-medium text-[#1F1918] tabular-nums">{formatINR(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5C4F4C]">Coupon discount</dt>
                <dd className="font-medium text-[#58111A] tabular-nums">
                  {discountAmount > 0 ? `- ${formatINR(discountAmount)}` : '₹0'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5C4F4C]">Delivery</dt>
                <dd className="font-medium text-[#1F1918]">Complimentary (Demo)</dd>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#EFE8DC] text-base">
                <dt className="font-semibold text-[#1F1918]">Total payable</dt>
                <dd className="font-semibold text-[#58111A] tabular-nums">{formatINR(finalTotal)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors cursor-pointer"
            >
              <span>Proceed to demo checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="mt-3 text-xs text-[#5C4F4C] text-center">
              All totals and coupons are verified on the server. Demo order process only.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
