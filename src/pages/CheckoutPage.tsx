import { useState } from 'react';
import { CheckCircle2, Info, Tag } from 'lucide-react';
import type {
  AppRoute,
  CartEntry,
  Coupon,
  CustomerProfile,
  NotificationLog,
  Order,
} from '../types';
import { formatINR } from '../lib/format';

interface CheckoutPageProps {
  customer: CustomerProfile | null;
  items: CartEntry[];
  subtotal: number;
  appliedCoupon: Coupon | null;
  discountAmount: number;
  onApplyCoupon: (code: string) => Promise<void>;
  onRemoveCoupon: () => void;
  onPlaceOrder: (payload: {
    customer_name: string;
    customer_phone: string;
    delivery_address: string;
    coupon_code: string;
  }) => Promise<{ order: Order; notification: NotificationLog }>;
  onNavigate: (page: AppRoute) => void;
}

export function CheckoutPage({
  customer,
  items,
  subtotal,
  appliedCoupon,
  discountAmount,
  onApplyCoupon,
  onRemoveCoupon,
  onPlaceOrder,
  onNavigate,
}: CheckoutPageProps) {
  const [name, setName] = useState(customer?.name ?? '');
  const [phone, setPhone] = useState(customer?.phone ?? '');
  const [address, setAddress] = useState(customer?.address ?? '');
  const [couponInput, setCouponInput] = useState(appliedCoupon?.coupon_code ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [couponBusy, setCouponBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    order: Order;
    notification: NotificationLog;
  } | null>(null);

  if (confirmation) {
    const { order, notification } = confirmation;
    return (
      <div className="max-w-[760px] mx-auto px-5 sm:px-8 pt-12">
        <div className="bg-white border border-[#E4D9C8] p-8 sm:p-10">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-7 w-7 text-[#B8860B] shrink-0 mt-1" />
            <div>
              <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C]">
                Demo Order Confirmed
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1918] mt-1">
                Order {order.order_id} placed
              </h1>
              <p className="mt-2 text-sm text-[#5C4F4C]">
                Thank you, {order.customer_name}. This order was recorded in demo mode — no real
                payment was charged.
              </p>
            </div>
          </div>

          <dl className="mt-7 py-5 border-y border-[#EFE8DC] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#5C4F4C]">Recipient</dt>
              <dd className="font-medium text-[#1F1918]">{order.customer_name}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C4F4C]">Phone</dt>
              <dd className="font-medium text-[#1F1918] tabular-nums">{order.customer_phone}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#5C4F4C]">Delivery address</dt>
              <dd className="font-medium text-[#1F1918]">{order.delivery_address}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C4F4C]">Subtotal</dt>
              <dd className="font-medium text-[#1F1918] tabular-nums">{formatINR(order.subtotal)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C4F4C]">
                Discount {order.coupon_code ? `(${order.coupon_code})` : ''}
              </dt>
              <dd className="font-medium text-[#58111A] tabular-nums">
                {order.discount > 0 ? `- ${formatINR(order.discount)}` : '₹0'}
              </dd>
            </div>
            <div className="sm:col-span-2 pt-3 border-t border-[#EFE8DC] flex justify-between text-base">
              <dt className="font-semibold text-[#1F1918]">Total confirmed (Demo)</dt>
              <dd className="font-semibold text-[#58111A] tabular-nums">
                {formatINR(order.total_amount)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 bg-[#FAF7F2] border border-[#E4D9C8] p-4 text-xs text-[#5C4F4C]">
            <p className="font-semibold text-[#1F1918] mb-1">
              Simulated notification logged ({notification.notification_id})
            </p>
            <p>{notification.message}</p>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="px-5 py-2.5 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] cursor-pointer"
            >
              View order history
            </button>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="px-5 py-2.5 text-sm font-semibold border border-[#E4D9C8] text-[#1F1918] hover:border-[#58111A] cursor-pointer"
            >
              Continue browsing
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="max-w-[600px] mx-auto px-5 sm:px-8 pt-14 text-center">
        <div className="bg-white border border-[#E4D9C8] p-10">
          <h1 className="font-display text-3xl font-semibold text-[#1F1918]">
            Sign in to complete checkout
          </h1>
          <p className="mt-2 text-sm text-[#5C4F4C]">
            Please sign in or register so your demo order confirmation and coupon redemption are
            recorded properly.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="mt-6 px-6 py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] cursor-pointer"
          >
            Sign in / Register
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-[600px] mx-auto px-5 sm:px-8 pt-14 text-center">
        <div className="bg-white border border-[#E4D9C8] p-10">
          <h1 className="font-display text-3xl font-semibold text-[#1F1918]">
            Your shopping bag is empty
          </h1>
          <p className="mt-2 text-sm text-[#5C4F4C]">
            Add South Indian bridal jewellery pieces to your bag before checking out.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="mt-6 px-6 py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] cursor-pointer"
          >
            Explore collection
          </button>
        </div>
      </div>
    );
  }

  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponBusy(true);
    try {
      await onApplyCoupon(couponInput.trim());
    } finally {
      setCouponBusy(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const outcome = await onPlaceOrder({
        customer_name: name,
        customer_phone: phone,
        delivery_address: address,
        coupon_code: appliedCoupon?.coupon_code ?? '',
      });
      setConfirmation(outcome);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place demo order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12">
      <div className="pb-6 border-b border-[#E4D9C8]">
        <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-1.5">
          Demo Checkout
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1918]">
          Complete your demo order
        </h1>
      </div>

      <div className="mt-6 bg-[#F2EBE0] border border-[#E4D9C8] px-4 py-3 flex items-start gap-2.5 text-sm text-[#1F1918]">
        <Info className="h-4 w-4 text-[#58111A] shrink-0 mt-0.5" />
        <span>
          <strong>Demo order process:</strong> This checkout is strictly for college demonstration.
          No real payment gateway is connected and no card or bank details are requested.
        </span>
      </div>

      <form onSubmit={handleSubmitOrder} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E4D9C8] p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#1F1918] pb-3 border-b border-[#EFE8DC]">
            Delivery details
          </h2>

          {error && (
            <div role="alert" className="p-3 text-xs bg-[#58111A]/8 border border-[#58111A]/30 text-[#58111A]">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="chk-name" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
              Recipient full name
            </label>
            <input
              id="chk-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="chk-email" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                Email (for order notification)
              </label>
              <input
                id="chk-email"
                type="email"
                disabled
                value={customer.email}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F2EBE0] border border-[#E4D9C8] text-[#5C4F4C]"
              />
            </div>

            <div>
              <label htmlFor="chk-phone" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                Phone number
              </label>
              <input
                id="chk-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="chk-address" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
              Full delivery address
            </label>
            <textarea
              id="chk-address"
              rows={3}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
            />
          </div>
        </div>

        <aside className="lg:col-span-5 bg-white border border-[#E4D9C8] p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-[#1F1918] pb-3 border-b border-[#EFE8DC]">
            Order summary
          </h2>

          <ul className="mt-4 divide-y divide-[#EFE8DC] text-sm">
            {items.map((item) => (
              <li key={item.product_id} className="py-3 flex justify-between gap-4">
                <div>
                  <p className="font-medium text-[#1F1918]">{item.product.name}</p>
                  <p className="text-xs text-[#5C4F4C] tabular-nums">
                    Qty {item.quantity} × {formatINR(item.product.price)}
                  </p>
                </div>
                <span className="font-medium text-[#1F1918] tabular-nums shrink-0">
                  {formatINR(item.line_total)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-4 border-t border-[#EFE8DC]">
            <label htmlFor="chk-coupon" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
              Apply discount coupon
            </label>
            <div className="flex gap-2">
              <input
                id="chk-coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="ORNA20-XXXXXX"
                className="flex-1 min-w-0 px-3 py-2 text-sm uppercase bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
              />
              <button
                type="button"
                disabled={couponBusy || !couponInput.trim()}
                onClick={handleApplyCoupon}
                className="px-4 py-2 text-xs font-semibold border border-[#58111A] text-[#58111A] hover:bg-[#58111A] hover:text-white cursor-pointer disabled:opacity-40"
              >
                Apply
              </button>
            </div>

            {appliedCoupon && (
              <div className="mt-2.5 flex items-center justify-between text-xs bg-[#F2EBE0] px-3 py-2">
                <span className="inline-flex items-center gap-1 text-[#58111A] font-medium">
                  <Tag className="h-3.5 w-3.5" />
                  {appliedCoupon.coupon_code} ({appliedCoupon.discount_percentage}% off)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onRemoveCoupon();
                    setCouponInput('');
                  }}
                  className="underline text-[#5C4F4C] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <dl className="mt-5 pt-4 border-t border-[#EFE8DC] space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#5C4F4C]">Subtotal</dt>
              <dd className="font-medium text-[#1F1918] tabular-nums">{formatINR(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#5C4F4C]">Discount</dt>
              <dd className="font-medium text-[#58111A] tabular-nums">
                {discountAmount > 0 ? `- ${formatINR(discountAmount)}` : '₹0'}
              </dd>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#EFE8DC] text-base">
              <dt className="font-semibold text-[#1F1918]">Final demo total</dt>
              <dd className="font-semibold text-[#58111A] tabular-nums">{formatINR(finalTotal)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Placing demo order...' : 'Place demo order'}
          </button>
        </aside>
      </form>
    </div>
  );
}
