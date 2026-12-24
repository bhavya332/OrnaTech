export type JewelleryCategory =
  | 'Temple Jewellery'
  | 'Bridal Necklace Sets'
  | 'Haram'
  | 'Gold Bangles'
  | 'Jhumkas'
  | 'Earrings'
  | 'Mangalsutra'
  | 'Rings'
  | 'Maang Tikka'
  | 'Waist Belts'
  | 'Antique Jewellery';

export const JEWELLERY_CATEGORIES: JewelleryCategory[] = [
  'Temple Jewellery',
  'Bridal Necklace Sets',
  'Haram',
  'Gold Bangles',
  'Jhumkas',
  'Earrings',
  'Mangalsutra',
  'Rings',
  'Maang Tikka',
  'Waist Belts',
  'Antique Jewellery',
];

export interface Product {
  product_id: string;
  name: string;
  category: JewelleryCategory;
  price: number;
  description: string;
  heritage_notes: string;
  craft_origin: string;
  purity_weight: string;
  image_url: string;
  stock: number;
  featured: boolean;
  bestseller: boolean;
  created_at: string;
}

export interface CustomerProfile {
  customer_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  created_at: string;
}

export interface WishlistEntry {
  customer_id: string;
  product_id: string;
  added_at: string;
  product: Product;
}

export interface CartEntry {
  customer_id: string;
  product_id: string;
  quantity: number;
  added_at: string;
  product: Product;
  line_total: number;
}

export interface Coupon {
  coupon_code: string;
  customer_id: string;
  discount_percentage: number;
  expiry_date: string;
  is_used: boolean;
  created_at: string;
  used_order_id?: string | null;
}

export interface QuizQuestion {
  id: number;
  topic: string;
  question: string;
  options: string[];
}

export interface QuizResultSummary {
  result_id: string;
  customer_id: string;
  score: number;
  total_questions: number;
  coupon_earned: string | null;
  discount_percentage: number;
  created_at: string;
}

export interface QuizAnswerFeedback {
  id: number;
  question: string;
  selected_index: number;
  correct_index: number;
  is_correct: boolean;
  explanation: string;
}

export interface OrderItem {
  product_id: string;
  name: string;
  category: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  image_url: string;
}

export interface Order {
  order_id: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  products: OrderItem[];
  subtotal: number;
  discount: number;
  discount_percentage: number;
  total_amount: number;
  coupon_code: string | null;
  order_status: string;
  payment_mode: string;
  created_at: string;
}

export interface NotificationLog {
  notification_id: string;
  event_type: string;
  recipient: string;
  subject: string;
  message: string;
  channel: string;
  created_at: string;
}

export type AppRoute =
  | 'home'
  | 'explore'
  | 'product'
  | 'wishlist'
  | 'cart'
  | 'auth'
  | 'quiz'
  | 'checkout'
  | 'orders'
  | 'contact';

export interface RouteState {
  page: AppRoute;
  productId?: string;
  category?: JewelleryCategory | 'All';
  authTab?: 'login' | 'register';
}
