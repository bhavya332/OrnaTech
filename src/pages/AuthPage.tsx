import { useState } from 'react';
import { Copy, LogOut } from 'lucide-react';
import type { AppRoute, Coupon, CustomerProfile } from '../types';
import { formatDate } from '../lib/format';

interface AuthPageProps {
  customer: CustomerProfile | null;
  coupons: Coupon[];
  initialTab?: 'login' | 'register';
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (payload: {
    name: string;
    email: string;
    phone: string;
    address: string;
    password: string;
  }) => Promise<void>;
  onLogout: () => void;
  onNavigate: (page: AppRoute) => void;
  onCopyCode: (code: string) => void;
}

export function AuthPage({
  customer,
  coupons,
  initialTab = 'login',
  onLogin,
  onRegister,
  onLogout,
  onNavigate,
  onCopyCode,
}: AuthPageProps) {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');

  if (customer) {
    return (
      <div className="max-w-[980px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E4D9C8]">
          <div>
            <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-1.5">
              Customer Account
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1918]">
              Welcome, {customer.name}
            </h1>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[#E4D9C8] bg-white text-[#58111A] hover:border-[#58111A] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 bg-white border border-[#E4D9C8] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1F1918] mb-4">
              Profile details
            </h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#5C4F4C]">Customer ID</dt>
                <dd className="font-medium text-[#1F1918] tabular-nums">{customer.customer_id}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C4F4C]">Email</dt>
                <dd className="font-medium text-[#1F1918] break-all">{customer.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C4F4C]">Phone</dt>
                <dd className="font-medium text-[#1F1918] tabular-nums">{customer.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C4F4C]">Delivery address</dt>
                <dd className="font-medium text-[#1F1918] leading-relaxed">{customer.address}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C4F4C]">Member since</dt>
                <dd className="font-medium text-[#1F1918]">{formatDate(customer.created_at)}</dd>
              </div>
            </dl>
          </div>

          <div className="md:col-span-7 bg-white border border-[#E4D9C8] p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-2xl font-semibold text-[#1F1918]">
                Your earned coupons
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="text-xs font-semibold text-[#58111A] underline underline-offset-4 cursor-pointer"
              >
                Take quiz
              </button>
            </div>

            {coupons.length === 0 ? (
              <div className="py-8 text-center border border-[#EFE8DC] bg-[#FAF7F2] px-4">
                <p className="text-sm text-[#5C4F4C]">
                  You have not earned any discount coupons yet.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="mt-4 px-5 py-2.5 text-xs font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] cursor-pointer"
                >
                  Start bridal heritage quiz
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#EFE8DC]">
                {coupons.map((c) => {
                  const expired = new Date(c.expiry_date).getTime() < Date.now();
                  return (
                    <div key={c.coupon_code} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-[#58111A] tabular-nums text-sm">
                          {c.coupon_code}
                        </p>
                        <p className="text-xs text-[#5C4F4C] mt-0.5">
                          {c.discount_percentage}% off · Expires {formatDate(c.expiry_date)} ·{' '}
                          {c.is_used ? 'Used' : expired ? 'Expired' : 'Active'}
                        </p>
                      </div>
                      {!c.is_used && !expired && (
                        <button
                          type="button"
                          onClick={() => onCopyCode(c.coupon_code)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E4D9C8] text-[#58111A] hover:border-[#58111A] cursor-pointer shrink-0"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-[#EFE8DC] flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('wishlist')}
                className="px-4 py-2 text-xs font-semibold border border-[#E4D9C8] text-[#1F1918] hover:border-[#58111A] cursor-pointer"
              >
                View wishlist
              </button>
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="px-4 py-2 text-xs font-semibold border border-[#E4D9C8] text-[#1F1918] hover:border-[#58111A] cursor-pointer"
              >
                View orders
              </button>
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="px-4 py-2 text-xs font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] cursor-pointer"
              >
                Explore jewellery
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onLogin(loginEmail, loginPassword);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onRegister({ name, email, phone, address, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[540px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14">
      <div className="text-center mb-8">
        <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-1.5">
          Customer Access
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1918]">
          {tab === 'login' ? 'Sign in to OrnaTech' : 'Create your account'}
        </h1>
        <p className="mt-2 text-sm text-[#5C4F4C]">
          Passwords are securely salted and hashed on the server.
        </p>
      </div>

      <div className="bg-white border border-[#E4D9C8]">
        <div className="grid grid-cols-2 border-b border-[#E4D9C8]" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`py-3.5 text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'login'
                ? 'bg-[#58111A] text-white'
                : 'bg-[#FAF7F2] text-[#5C4F4C] hover:text-[#1F1918]'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'register'}
            onClick={() => {
              setTab('register');
              setError('');
            }}
            className={`py-3.5 text-sm font-semibold transition-colors cursor-pointer ${
              tab === 'register'
                ? 'bg-[#58111A] text-white'
                : 'bg-[#FAF7F2] text-[#5C4F4C] hover:text-[#1F1918]'
            }`}
          >
            Register
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {error && (
            <div role="alert" className="mb-5 p-3 text-xs bg-[#58111A]/8 border border-[#58111A]/30 text-[#58111A]">
              {error}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="ananya@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {busy ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ananya Krishnan"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                    Email address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ananya@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                    Phone number
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98400 00000"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-address" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                  Delivery address
                </label>
                <textarea
                  id="reg-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="14 Luz Church Road, Mylapore, Chennai 600004"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                />
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-xs font-medium text-[#5C4F4C] mb-1.5">
                  Password (minimum 6 characters)
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Choose a strong password"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {busy ? 'Creating account...' : 'Create customer account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
