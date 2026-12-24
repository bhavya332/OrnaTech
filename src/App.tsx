/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppRoute,
  CartEntry,
  Coupon,
  CustomerProfile,
  JewelleryCategory,
  NotificationLog,
  Order,
  Product,
  QuizAnswerFeedback,
  QuizQuestion,
  QuizResultSummary,
  RouteState,
  WishlistEntry,
} from './types';
import { ApiError, apiRequest } from './lib/api';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Toast, type ToastNotice } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { WishlistPage } from './pages/WishlistPage';
import { CartPage } from './pages/CartPage';
import { AuthPage } from './pages/AuthPage';
import { QuizPage } from './pages/QuizPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { ContactPage } from './pages/ContactPage';

export default function App() {
  const [route, setRoute] = useState<RouteState>({ page: 'home', category: 'All' });
  const [showBanner, setShowBanner] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  const [products, setProducts] = useState<Product[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  // In-memory session token & authenticated customer state (never stored in localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);

  const [wishlistItems, setWishlistItems] = useState<WishlistEntry[]>([]);
  const [cartItems, setCartItems] = useState<CartEntry[]>([]);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResultSummary[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  const [toast, setToast] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((kind: 'success' | 'error', message: string) => {
    const id = Date.now();
    setToast({ id, kind, message });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 4200);
  }, []);

  const loadCatalog = useCallback(async () => {
    setLoadingProducts(true);
    setCatalogError('');
    try {
      const [prodRes, quizRes] = await Promise.all([
        apiRequest<{ products: Product[] }>('/api/products'),
        apiRequest<{ questions: QuizQuestion[] }>('/api/quiz/questions'),
      ]);
      setProducts(prodRes.products);
      setQuizQuestions(quizRes.questions);
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : 'Could not load jewellery catalog.');
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const loadCustomerData = useCallback(async (authToken: string) => {
    try {
      const [wl, ct, qz, ord, ntf] = await Promise.all([
        apiRequest<{ items: WishlistEntry[] }>('/api/wishlist', {}, authToken),
        apiRequest<{ items: CartEntry[]; subtotal: number; item_count: number }>('/api/cart', {}, authToken),
        apiRequest<{ results: QuizResultSummary[]; coupons: Coupon[] }>('/api/quiz/results', {}, authToken),
        apiRequest<{ orders: Order[] }>('/api/orders', {}, authToken),
        apiRequest<{ notifications: NotificationLog[] }>('/api/notifications', {}, authToken),
      ]);
      setWishlistItems(wl.items);
      setCartItems(ct.items);
      setCartSubtotal(ct.subtotal);
      setQuizResults(qz.results);
      setCoupons(qz.coupons);
      setOrders(ord.orders);
      setNotifications(ntf.notifications);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setToken(null);
        setCustomer(null);
      }
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [loadCatalog]);

  // Keep discount amount aligned when cart subtotal changes
  useEffect(() => {
    if (!appliedCoupon || cartSubtotal <= 0) {
      setDiscountAmount(0);
      if (cartSubtotal <= 0 && appliedCoupon) setAppliedCoupon(null);
      return;
    }
    setDiscountAmount(Math.round((cartSubtotal * appliedCoupon.discount_percentage) / 100));
  }, [appliedCoupon, cartSubtotal]);

  const wishlistIds = useMemo(
    () => new Set(wishlistItems.map((entry) => entry.product_id)),
    [wishlistItems]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );

  const navigate = useCallback((page: AppRoute, category?: JewelleryCategory | 'All') => {
    setRoute({
      page,
      category: category ?? 'All',
      productId: undefined,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openProduct = useCallback((productId: string) => {
    setRoute({ page: 'product', productId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      const res = await apiRequest<{ token: string; customer: CustomerProfile }>(
        '/api/auth/login',
        { method: 'POST', body: JSON.stringify({ email, password }) }
      );
      setToken(res.token);
      setCustomer(res.customer);
      await loadCustomerData(res.token);
      notify('success', `Welcome back, ${res.customer.name}.`);
      navigate('home');
    },
    [loadCustomerData, navigate, notify]
  );

  const handleRegister = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      address: string;
      password: string;
    }) => {
      const res = await apiRequest<{ token: string; customer: CustomerProfile }>(
        '/api/auth/register',
        { method: 'POST', body: JSON.stringify(payload) }
      );
      setToken(res.token);
      setCustomer(res.customer);
      await loadCustomerData(res.token);
      notify('success', `Account created for ${res.customer.name}. Welcome to OrnaTech.`);
      navigate('home');
    },
    [loadCustomerData, navigate, notify]
  );

  const handleLogout = useCallback(() => {
    setToken(null);
    setCustomer(null);
    setWishlistItems([]);
    setCartItems([]);
    setCartSubtotal(0);
    setCoupons([]);
    setQuizResults([]);
    setOrders([]);
    setNotifications([]);
    setAppliedCoupon(null);
    setDiscountAmount(0);
    notify('success', 'You have been signed out.');
    navigate('home');
  }, [navigate, notify]);

  const handleToggleWishlist = useCallback(
    async (productId: string) => {
      if (!token || !customer) {
        notify('error', 'Please sign in to save jewellery to your wishlist.');
        navigate('auth');
        return;
      }
      const alreadySaved = wishlistIds.has(productId);
      try {
        if (alreadySaved) {
          const res = await apiRequest<{ items: WishlistEntry[] }>(
            `/api/wishlist/${encodeURIComponent(productId)}`,
            { method: 'DELETE' },
            token
          );
          setWishlistItems(res.items);
          notify('success', 'Removed from your wishlist.');
        } else {
          const res = await apiRequest<{ items: WishlistEntry[] }>(
            '/api/wishlist',
            { method: 'POST', body: JSON.stringify({ product_id: productId }) },
            token
          );
          setWishlistItems(res.items);
          notify('success', 'Saved to your wishlist.');
        }
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Could not update wishlist.');
      }
    },
    [customer, navigate, notify, token, wishlistIds]
  );

  const handleAddToCart = useCallback(
    async (productId: string, quantity = 1) => {
      if (!token || !customer) {
        notify('error', 'Please sign in to add jewellery to your shopping bag.');
        navigate('auth');
        return;
      }
      try {
        const res = await apiRequest<{ items: CartEntry[]; subtotal: number }>(
          '/api/cart',
          { method: 'POST', body: JSON.stringify({ product_id: productId, quantity }) },
          token
        );
        setCartItems(res.items);
        setCartSubtotal(res.subtotal);
        notify('success', 'Added to your shopping bag.');
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Could not add item to bag.');
      }
    },
    [customer, navigate, notify, token]
  );

  const handleMoveToCart = useCallback(
    async (productId: string) => {
      if (!token) return;
      try {
        const cartRes = await apiRequest<{ items: CartEntry[]; subtotal: number }>(
          '/api/cart',
          { method: 'POST', body: JSON.stringify({ product_id: productId, quantity: 1 }) },
          token
        );
        const wlRes = await apiRequest<{ items: WishlistEntry[] }>(
          `/api/wishlist/${encodeURIComponent(productId)}`,
          { method: 'DELETE' },
          token
        );
        setCartItems(cartRes.items);
        setCartSubtotal(cartRes.subtotal);
        setWishlistItems(wlRes.items);
        notify('success', 'Moved from wishlist to your shopping bag.');
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Could not move item to bag.');
      }
    },
    [notify, token]
  );

  const handleUpdateCartQty = useCallback(
    async (productId: string, quantity: number) => {
      if (!token) return;
      try {
        const res = await apiRequest<{ items: CartEntry[]; subtotal: number }>(
          `/api/cart/${encodeURIComponent(productId)}`,
          { method: 'PATCH', body: JSON.stringify({ quantity }) },
          token
        );
        setCartItems(res.items);
        setCartSubtotal(res.subtotal);
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Could not update quantity.');
      }
    },
    [notify, token]
  );

  const handleRemoveCartItem = useCallback(
    async (productId: string) => {
      if (!token) return;
      try {
        const res = await apiRequest<{ items: CartEntry[]; subtotal: number }>(
          `/api/cart/${encodeURIComponent(productId)}`,
          { method: 'DELETE' },
          token
        );
        setCartItems(res.items);
        setCartSubtotal(res.subtotal);
        notify('success', 'Removed item from your shopping bag.');
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Could not remove item.');
      }
    },
    [notify, token]
  );

  const handleApplyCoupon = useCallback(
    async (code: string) => {
      if (!token) {
        notify('error', 'Please sign in to apply a coupon.');
        return;
      }
      try {
        const res = await apiRequest<{
          valid: boolean;
          coupon: Coupon;
          discount: number;
        }>(
          '/api/coupons/validate',
          { method: 'POST', body: JSON.stringify({ coupon_code: code }) },
          token
        );
        setAppliedCoupon(res.coupon);
        setDiscountAmount(res.discount);
        notify('success', `Coupon ${res.coupon.coupon_code} applied (${res.coupon.discount_percentage}% off).`);
      } catch (err) {
        setAppliedCoupon(null);
        setDiscountAmount(0);
        notify('error', err instanceof Error ? err.message : 'Invalid coupon code.');
      }
    },
    [notify, token]
  );

  const handleSubmitQuiz = useCallback(
    async (answers: Record<string, number>) => {
      if (!token) {
        throw new Error('Please sign in before submitting the quiz.');
      }
      const res = await apiRequest<{
        result: QuizResultSummary;
        coupon: Coupon | null;
        feedback: QuizAnswerFeedback[];
      }>('/api/quiz/submit', { method: 'POST', body: JSON.stringify({ answers }) }, token);
      await loadCustomerData(token);
      if (res.coupon) {
        notify('success', `Coupon ${res.coupon.coupon_code} unlocked (${res.coupon.discount_percentage}% off)!`);
      }
      return res;
    },
    [loadCustomerData, notify, token]
  );

  const handlePlaceOrder = useCallback(
    async (payload: {
      customer_name: string;
      customer_phone: string;
      delivery_address: string;
      coupon_code: string;
    }) => {
      if (!token) {
        throw new Error('Please sign in to place a demo order.');
      }
      const res = await apiRequest<{ order: Order; notification: NotificationLog }>(
        '/api/orders',
        { method: 'POST', body: JSON.stringify(payload) },
        token
      );
      setAppliedCoupon(null);
      setDiscountAmount(0);
      await Promise.all([loadCatalog(), loadCustomerData(token)]);
      notify('success', `Demo order ${res.order.order_id} confirmed.`);
      return res;
    },
    [loadCatalog, loadCustomerData, notify, token]
  );

  const handleSubmitContact = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
    }) => {
      const res = await apiRequest<{ notification: NotificationLog }>(
        '/api/contact',
        { method: 'POST', body: JSON.stringify(payload) },
        token
      );
      if (token) {
        await loadCustomerData(token);
      }
      notify('success', 'Your inquiry has been received.');
      return res;
    },
    [loadCustomerData, notify, token]
  );

  const handleCopyCode = useCallback(
    (code: string) => {
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(code).then(
          () => notify('success', `Copied coupon ${code}.`),
          () => notify('success', `Coupon code: ${code}`)
        );
      } else {
        notify('success', `Coupon code: ${code}`);
      }
    },
    [notify]
  );

  const activeProduct = useMemo(
    () => (route.page === 'product' ? products.find((p) => p.product_id === route.productId) ?? null : null),
    [products, route.page, route.productId]
  );

  const relatedProducts = useMemo(() => {
    if (!activeProduct) return [];
    return products
      .filter((p) => p.product_id !== activeProduct.product_id && (p.category === activeProduct.category || p.featured))
      .slice(0, 3);
  }, [activeProduct, products]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F1918]">
      <Navbar
        currentPage={route.page}
        customer={customer}
        wishlistCount={wishlistItems.length}
        cartCount={cartCount}
        showBanner={showBanner}
        onDismissBanner={() => setShowBanner(false)}
        onNavigate={(page) => navigate(page, 'All')}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {loadingProducts && products.length === 0 ? (
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-24 text-center text-sm text-[#5C4F4C]">
            Loading South Indian bridal jewellery collection...
          </div>
        ) : catalogError && products.length === 0 ? (
          <div className="max-w-[600px] mx-auto px-5 sm:px-8 py-20 text-center">
            <h1 className="font-display text-3xl font-semibold text-[#1F1918]">
              Unable to load the collection
            </h1>
            <p className="mt-2 text-sm text-[#5C4F4C]">{catalogError}</p>
            <button
              type="button"
              onClick={() => void loadCatalog()}
              className="mt-5 px-5 py-2.5 text-sm font-semibold bg-[#58111A] text-white cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : route.page === 'home' ? (
          <HomePage
            products={products}
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onOpenProduct={openProduct}
            onToggleWishlist={(pid) => void handleToggleWishlist(pid)}
            onAddToCart={(pid) => void handleAddToCart(pid, 1)}
          />
        ) : route.page === 'explore' ? (
          <ExplorePage
            key={route.category ?? 'All'}
            products={products}
            initialCategory={route.category ?? 'All'}
            wishlistIds={wishlistIds}
            onOpenProduct={openProduct}
            onToggleWishlist={(pid) => void handleToggleWishlist(pid)}
            onAddToCart={(pid) => void handleAddToCart(pid, 1)}
          />
        ) : route.page === 'product' && activeProduct ? (
          <ProductDetailsPage
            key={activeProduct.product_id}
            product={activeProduct}
            related={relatedProducts}
            isWishlisted={wishlistIds.has(activeProduct.product_id)}
            wishlistIds={wishlistIds}
            onBack={() => navigate('explore', 'All')}
            onOpenProduct={openProduct}
            onToggleWishlist={(pid) => void handleToggleWishlist(pid)}
            onAddToCart={(pid, qty) => void handleAddToCart(pid, qty)}
          />
        ) : route.page === 'wishlist' ? (
          <WishlistPage
            customer={customer}
            items={wishlistItems}
            onNavigate={(page) => navigate(page, 'All')}
            onOpenProduct={openProduct}
            onRemove={(pid) => void handleToggleWishlist(pid)}
            onMoveToCart={(pid) => void handleMoveToCart(pid)}
          />
        ) : route.page === 'cart' ? (
          <CartPage
            customer={customer}
            items={cartItems}
            subtotal={cartSubtotal}
            coupons={coupons}
            appliedCoupon={appliedCoupon}
            discountAmount={discountAmount}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={() => {
              setAppliedCoupon(null);
              setDiscountAmount(0);
              notify('success', 'Coupon removed.');
            }}
            onUpdateQty={(pid, qty) => void handleUpdateCartQty(pid, qty)}
            onRemoveItem={(pid) => void handleRemoveCartItem(pid)}
            onOpenProduct={openProduct}
            onNavigate={(page) => navigate(page, 'All')}
          />
        ) : route.page === 'auth' ? (
          <AuthPage
            customer={customer}
            coupons={coupons}
            initialTab={route.authTab ?? 'login'}
            onLogin={handleLogin}
            onRegister={handleRegister}
            onLogout={handleLogout}
            onNavigate={(page) => navigate(page, 'All')}
            onCopyCode={handleCopyCode}
          />
        ) : route.page === 'quiz' ? (
          <QuizPage
            customer={customer}
            questions={quizQuestions}
            coupons={coupons}
            pastResults={quizResults}
            onSubmitQuiz={handleSubmitQuiz}
            onNavigate={(page) => navigate(page, 'All')}
            onCopyCode={handleCopyCode}
          />
        ) : route.page === 'checkout' ? (
          <CheckoutPage
            customer={customer}
            items={cartItems}
            subtotal={cartSubtotal}
            appliedCoupon={appliedCoupon}
            discountAmount={discountAmount}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={() => {
              setAppliedCoupon(null);
              setDiscountAmount(0);
            }}
            onPlaceOrder={handlePlaceOrder}
            onNavigate={(page) => navigate(page, 'All')}
          />
        ) : route.page === 'orders' ? (
          <OrdersPage
            customer={customer}
            orders={orders}
            notifications={notifications}
            onNavigate={(page) => navigate(page, 'All')}
          />
        ) : (
          <ContactPage customer={customer} onSubmitContact={handleSubmitContact} />
        )}
      </main>

      <Footer onNavigate={navigate} />
      <Toast notice={toast} onClose={() => setToast(null)} />
    </div>
  );
}
