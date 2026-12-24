import { useState } from 'react';
import { Bell, Package } from 'lucide-react';
import type { AppRoute, CustomerProfile, NotificationLog, Order } from '../types';
import { formatDateTime, formatINR } from '../lib/format';

interface OrdersPageProps {
  customer: CustomerProfile | null;
  orders: Order[];
  notifications: NotificationLog[];
  onNavigate: (page: AppRoute) => void;
}

export function OrdersPage({ customer, orders, notifications, onNavigate }: OrdersPageProps) {
  const [tab, setTab] = useState<'orders' | 'notifications'>('orders');

  return (
    <div className="max-w-[1040px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12">
      <div className="pb-6 border-b border-[#E4D9C8]">
        <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-1.5">
          Customer Records
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1918]">
          Orders & notifications
        </h1>
      </div>

      {!customer ? (
        <div className="mt-10 bg-white border border-[#E4D9C8] p-10 text-center max-w-xl mx-auto">
          <Package className="h-8 w-8 text-[#B8860B] mx-auto mb-3" strokeWidth={1.5} />
          <h2 className="font-display text-2xl font-semibold text-[#1F1918]">
            Sign in to view your order history
          </h2>
          <p className="mt-2 text-sm text-[#5C4F4C]">
            Past demo orders and simulated confirmation notifications are linked to your customer
            account.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="mt-6 px-6 py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] cursor-pointer"
          >
            Sign in / Register
          </button>
        </div>
      ) : (
        <div className="mt-6">
          <div className="inline-flex border border-[#E4D9C8] bg-white mb-6" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'orders'}
              onClick={() => setTab('orders')}
              className={`px-5 py-2.5 text-sm font-medium cursor-pointer ${
                tab === 'orders' ? 'bg-[#58111A] text-white' : 'text-[#5C4F4C] hover:text-[#1F1918]'
              }`}
            >
              Demo orders ({orders.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'notifications'}
              onClick={() => setTab('notifications')}
              className={`px-5 py-2.5 text-sm font-medium cursor-pointer ${
                tab === 'notifications' ? 'bg-[#58111A] text-white' : 'text-[#5C4F4C] hover:text-[#1F1918]'
              }`}
            >
              Notification log ({notifications.length})
            </button>
          </div>

          {tab === 'orders' ? (
            orders.length === 0 ? (
              <div className="bg-white border border-[#E4D9C8] p-10 text-center">
                <Package className="h-8 w-8 text-[#B8860B] mx-auto mb-3" strokeWidth={1.5} />
                <p className="text-sm text-[#5C4F4C]">You have not placed any demo orders yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="mt-5 px-5 py-2.5 text-xs font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] cursor-pointer"
                >
                  Explore collection
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <article key={order.order_id} className="bg-white border border-[#E4D9C8]">
                    <div className="px-5 sm:px-6 py-4 bg-[#FAF7F2] border-b border-[#E4D9C8] flex flex-wrap items-center justify-between gap-3 text-sm">
                      <div>
                        <span className="font-semibold text-[#58111A] tabular-nums">
                          {order.order_id}
                        </span>
                        <span className="mx-2 text-[#C8B9A6]">·</span>
                        <span className="text-[#5C4F4C]">{formatDateTime(order.created_at)}</span>
                      </div>
                      <span className="text-xs font-medium text-[#1F1918]">
                        {order.order_status}
                      </span>
                    </div>

                    <div className="p-5 sm:p-6">
                      <ul className="divide-y divide-[#EFE8DC] text-sm">
                        {order.products.map((item) => (
                          <li key={item.product_id} className="py-2.5 flex justify-between gap-4">
                            <span>
                              {item.name}{' '}
                              <span className="text-[#5C4F4C] tabular-nums">× {item.quantity}</span>
                            </span>
                            <span className="font-medium tabular-nums">
                              {formatINR(item.line_total)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-4 pt-4 border-t border-[#EFE8DC] flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-sm">
                        <div className="text-xs text-[#5C4F4C]">
                          <p>Delivered to: {order.delivery_address}</p>
                          {order.coupon_code && (
                            <p className="mt-0.5 text-[#58111A]">
                              Coupon applied: {order.coupon_code} (-{formatINR(order.discount)})
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-[#5C4F4C] block">Total (Demo)</span>
                          <span className="text-lg font-semibold text-[#58111A] tabular-nums">
                            {formatINR(order.total_amount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : (
            <div className="bg-white border border-[#E4D9C8] divide-y divide-[#EFE8DC]">
              {notifications.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#5C4F4C]">
                  <Bell className="h-7 w-7 text-[#B8860B] mx-auto mb-2" strokeWidth={1.5} />
                  No notifications recorded yet.
                </div>
              ) : (
                notifications.map((n) => (
                  <div key={n.notification_id} className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C4F4C]">
                      <span>
                        {n.event_type.replace(/_/g, ' ')} · {n.channel}
                      </span>
                      <span>{formatDateTime(n.created_at)}</span>
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[#1F1918] mt-1">
                      {n.subject}
                    </h2>
                    <p className="text-sm text-[#5C4F4C] mt-1 leading-relaxed">{n.message}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
