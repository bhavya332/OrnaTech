import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { AppRoute, CustomerProfile } from '../types';

interface NavbarProps {
  currentPage: AppRoute;
  customer: CustomerProfile | null;
  wishlistCount: number;
  cartCount: number;
  showBanner: boolean;
  onDismissBanner: () => void;
  onNavigate: (page: AppRoute) => void;
  onLogout: () => void;
}

export function Navbar({
  currentPage,
  customer,
  wishlistCount,
  cartCount,
  showBanner,
  onDismissBanner,
  onNavigate,
  onLogout,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; page: AppRoute; count?: number }[] = [
    { label: 'Explore', page: 'explore' },
    { label: 'Quiz', page: 'quiz' },
    { label: 'Wishlist', page: 'wishlist', count: wishlistCount > 0 ? wishlistCount : undefined },
    { label: 'Orders', page: 'orders' },
    { label: 'Contact', page: 'contact' },
  ];

  const handleNav = (page: AppRoute) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <div className="sticky top-0 z-40">
      {showBanner && (
        <div className="bg-[#58111A] text-[#FAF7F2] text-xs px-4 py-2 flex items-center justify-center relative">
          <p className="text-center pr-6 leading-snug">
            Earn up to 20% off your bridal order in our South Indian heritage quiz.{' '}
            <button
              type="button"
              onClick={() => handleNav('quiz')}
              className="underline underline-offset-4 hover:text-[#EFE4C8] font-medium cursor-pointer"
            >
              Take the quiz
            </button>
          </p>
          <button
            type="button"
            onClick={onDismissBanner}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#EFE4C8] hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E4D9C8]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-[1.75rem] font-semibold tracking-tight text-[#58111A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58111A]"
          >
            OrnaTech
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C4F4C]"
          >
            {navItems.map((item) => {
              const active =
                currentPage === item.page ||
                (item.page === 'explore' && currentPage === 'product');
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#58111A] ${
                    active
                      ? 'text-[#58111A] border-[#B8860B]'
                      : 'border-transparent hover:text-[#58111A] hover:border-[#E4D9C8]'
                  }`}
                >
                  {item.label}
                  {typeof item.count === 'number' ? (
                    <span className="ml-1 text-xs text-[#5C4F4C] tabular-nums">({item.count})</span>
                  ) : null}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('auth')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#58111A] ${
                currentPage === 'auth'
                  ? 'text-[#58111A] border-[#B8860B]'
                  : 'border-transparent hover:text-[#58111A] hover:border-[#E4D9C8]'
              }`}
            >
              {customer ? customer.name.split(' ')[0] : 'Sign in'}
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('cart')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wide bg-[#58111A] text-[#FAF7F2] hover:bg-[#3D0B12] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58111A]"
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Bag</span>
              <span className="tabular-nums">({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden h-10 w-10 flex items-center justify-center border border-[#E4D9C8] text-[#58111A] bg-white cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-[#FAF7F2] border-t border-[#E4D9C8] px-5 py-4 flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className={`text-left py-2.5 px-2 text-sm font-medium border-b border-[#EFE8DC] ${
                currentPage === 'home' ? 'text-[#58111A] font-semibold' : 'text-[#5C4F4C]'
              }`}
            >
              Home
            </button>
            {navItems.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`text-left py-2.5 px-2 text-sm font-medium border-b border-[#EFE8DC] flex items-center justify-between ${
                  currentPage === item.page ? 'text-[#58111A] font-semibold' : 'text-[#5C4F4C]'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' ? (
                  <span className="text-xs tabular-nums">{item.count}</span>
                ) : null}
              </button>
            ))}
            {customer ? (
              <div className="pt-3 flex items-center justify-between px-2">
                <button
                  type="button"
                  onClick={() => handleNav('auth')}
                  className="text-sm font-semibold text-[#58111A]"
                >
                  Account ({customer.name.split(' ')[0]})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="text-xs text-[#5C4F4C] underline"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('auth')}
                className="text-left py-2.5 px-2 text-sm font-semibold text-[#58111A]"
              >
                Sign in / Register
              </button>
            )}
          </div>
        )}
      </header>
    </div>
  );
}
