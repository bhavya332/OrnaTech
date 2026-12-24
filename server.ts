import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

function resolvePort(): number {
  const portFlagIdx = process.argv.indexOf('--port');
  if (portFlagIdx !== -1 && process.argv[portFlagIdx + 1]) {
    const cliPort = Number(process.argv[portFlagIdx + 1]);
    if (Number.isInteger(cliPort) && cliPort > 0) return cliPort;
  }
  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  if (Number.isInteger(envPort) && envPort > 0 && envPort !== nginxPort) {
    return envPort;
  }
  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT);
  if (Number.isInteger(defaultAppPort) && defaultAppPort > 0) return defaultAppPort;
  return 3000;
}

const PORT = resolvePort();
const INSTANCE_DIR = path.resolve(process.cwd(), 'instance');
const DATA_FILE = path.resolve(INSTANCE_DIR, 'demo_data.json');
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const HERO_IMG = '/src/assets/images/hero_bridal_temple_set_1798003259176.jpg';
const HARAM_IMG = '/src/assets/images/product_temple_haram_1798003258069.jpg';
const CHOKER_IMG = '/src/assets/images/product_bridal_necklace_1798003259131.jpg';
const BANGLES_IMG = '/src/assets/images/product_gold_bangles_1798003259205.jpg';
const JHUMKA_IMG = '/src/assets/images/product_jhumkas_1798003260332.jpg';
const WAIST_IMG = '/src/assets/images/product_waist_belt_oddiyanam_1798003260625.jpg';

interface ProductRecord {
  product_id: string;
  name: string;
  category: string;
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

interface CustomerRecord {
  customer_id: string;
  name: string;
  email: string;
  password_hash: string;
  phone: string;
  address: string;
  created_at: string;
}

interface WishlistRecord {
  customer_id: string;
  product_id: string;
  added_at: string;
}

interface CartRecord {
  customer_id: string;
  product_id: string;
  quantity: number;
  added_at: string;
}

interface CouponRecord {
  coupon_code: string;
  customer_id: string;
  discount_percentage: number;
  expiry_date: string;
  is_used: boolean;
  used_order_id?: string | null;
  created_at: string;
}

interface QuizResultRecord {
  result_id: string;
  customer_id: string;
  score: number;
  total_questions: number;
  coupon_earned: string | null;
  discount_percentage: number;
  created_at: string;
}

interface OrderProductItem {
  product_id: string;
  name: string;
  category: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  image_url: string;
}

interface OrderRecord {
  order_id: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  products: OrderProductItem[];
  subtotal: number;
  discount: number;
  discount_percentage: number;
  total_amount: number;
  coupon_code: string | null;
  order_status: string;
  payment_mode: string;
  created_at: string;
}

interface NotificationRecord {
  notification_id: string;
  customer_id: string | null;
  event_type: string;
  recipient: string;
  subject: string;
  message: string;
  channel: string;
  created_at: string;
}

interface ContactMessageRecord {
  message_id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  created_at: string;
}

interface DatabaseSchema {
  JewelleryProducts: ProductRecord[];
  Customers: CustomerRecord[];
  Wishlists: WishlistRecord[];
  ShoppingCarts: CartRecord[];
  Orders: OrderRecord[];
  Coupons: CouponRecord[];
  QuizResults: QuizResultRecord[];
  Notifications: NotificationRecord[];
  ContactMessages: ContactMessageRecord[];
}

interface QuizQuestionInternal {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

const QUIZ_QUESTIONS: QuizQuestionInternal[] = [
  {
    id: 1,
    topic: 'Temple Jewellery',
    question: 'Which historic temple town in Tamil Nadu is most celebrated as the birthplace of classical South Indian Temple Jewellery?',
    options: ['Nagercoil', 'Udupi', 'Mysuru', 'Warangal'],
    correct_index: 0,
    explanation: 'Nagercoil in southern Tamil Nadu has crafted kemp-set gold temple ornaments for Chola and Pandya-era shrines and Bharatanatyam dancers for centuries.',
  },
  {
    id: 2,
    topic: 'Traditional Bridal Ornaments',
    question: 'What does "Kasu" traditionally refer to in the iconic South Indian Kasu Mala necklace?',
    options: ['Freshwater pearls', 'Overlapping gold coins', 'Carved lotus buds', 'Hand-strung coral beads'],
    correct_index: 1,
    explanation: 'A Kasu Mala arranges overlapping gold coins bearing motifs of Goddess Lakshmi, symbolizing prosperity and auspicious beginnings.',
  },
  {
    id: 3,
    topic: 'Bridal Waist Belts',
    question: 'Which traditional ornament is worn around the bride’s waist to hold the Kanjeevaram silk saree pleats elegantly in place?',
    options: ['Netti Chutti', 'Oddiyanam / Vaddanam', 'Jimikki', 'Mullai Mottu'],
    correct_index: 1,
    explanation: 'Known as Oddiyanam in Tamil and Vaddanam in Telugu, this sculpted gold waist belt anchors the bridal drape while showcasing temple relief carvings.',
  },
  {
    id: 4,
    topic: 'Gemstone Heritage',
    question: 'What are the deep crimson cabochon stones widely set into antique South Indian temple jewellery called?',
    options: ['Kemp stones', 'Navratna pearls', 'Polki diamonds', 'Pachai glass'],
    correct_index: 0,
    explanation: 'Kemp (deep red ruby or spinel cabochons) creates striking contrast against matte antique yellow gold and pairs harmoniously with maroon silk sarees.',
  },
  {
    id: 5,
    topic: 'Craftsmanship',
    question: 'What is "Nakshi" work in traditional South Indian goldsmithing?',
    options: ['Enamelling the reverse side', 'Hand-hammered deep relief embossing', 'Weaving fine gold mesh', 'Electroplating silver beads'],
    correct_index: 1,
    explanation: 'Nakshi artisans hammer and chisel gold sheet from both sides using fine steel punches to create three-dimensional deities, peacocks, and temple gopurams.',
  },
  {
    id: 6,
    topic: 'Head Ornaments',
    question: 'Which traditional ornament adorns the center parting of a South Indian bride’s forehead?',
    options: ['Netti Chutti / Maang Tikka', 'Kasu Haram', 'Vanki', 'Mattal'],
    correct_index: 0,
    explanation: 'The Netti Chutti (or Maang Tikka) rests delicately at the center forehead hairline, often flanked by matching crescent Surya and Chandra hair ornaments.',
  },
  {
    id: 7,
    topic: 'Traditional Names',
    question: 'In South Indian bridal styling, what is the auspicious bell-shaped dangling earring fringed with pearl drops called?',
    options: ['Thoda', 'Jhumka / Jimikki', 'Mookuthi', 'Olagai'],
    correct_index: 1,
    explanation: 'Jhumkas (known as Jimikki in Tamil and Malayalam) evolved from ancient Chola bronze temple bells, softened with clusters of seed pearls.',
  },
  {
    id: 8,
    topic: 'Mangalsutra Traditions',
    question: 'In Tamil Nadu and Kerala, what traditional pendant motif is commonly engraved on the sacred bridal Thaali (Mangalsutra)?',
    options: ['Simple hexagon', 'Temple emblem or lotus motif', 'Anchor crest', 'Star compass'],
    correct_index: 1,
    explanation: 'Regional South Indian Thaali pendants carry sacred community motifs—such as temple silhouettes, lotus buds, or tulasi symbols—honoring family lineage.',
  },
];

function nowIso(): string {
  return new Date().toISOString();
}

function seedProducts(): ProductRecord[] {
  const created = '2026-11-15T10:00:00.000Z';
  return [
    {
      product_id: 'OT-101',
      name: 'Nagercoil Kasu Lakshmi Haram',
      category: 'Haram',
      price: 184500,
      description: 'Long heirloom kasu mala crafted with overlapping coin reliefs framing a sculpted Gajalakshmi pendant, finished with hand-set kemp rubies and South Sea pearl drops.',
      heritage_notes: 'Inspired by 18th-century Chola temple treasuries, each coin is individually stamped and burnished to a warm antique patina before being linked on flexible silk-backed clasps.',
      craft_origin: 'Nagercoil, Tamil Nadu',
      purity_weight: '22K Antique Gold Finish · 68g approx.',
      image_url: HARAM_IMG,
      stock: 5,
      featured: true,
      bestseller: true,
      created_at: created,
    },
    {
      product_id: 'OT-102',
      name: 'Madurai Kemp Bridal Choker Set',
      category: 'Bridal Necklace Sets',
      price: 142000,
      description: 'Regal close-fitting bridal choker featuring twin dancing peacocks, deep crimson kemp cabochons, emerald bead accents, and multi-strand pearl tassels with matching studs.',
      heritage_notes: 'Designed to frame the collarbone above Kanjeevaram zari borders, this choker balances crisp kemp geometry with soft pearl movement during muhurtham ceremonies.',
      craft_origin: 'Madurai, Tamil Nadu',
      purity_weight: '22K Heritage Gold · 52g approx.',
      image_url: CHOKER_IMG,
      stock: 7,
      featured: true,
      bestseller: true,
      created_at: created,
    },
    {
      product_id: 'OT-103',
      name: 'Mayura Gopuram Nakshi Kadas',
      category: 'Gold Bangles',
      price: 116000,
      description: 'Matched pair of wide screw-clasp bridal kada bangles embossed with high-relief peacocks and sculpted temple vimana domes punctuated by ruby cabochons.',
      heritage_notes: 'Master karigars spend over 90 hours hand-chasing the deep Nakshi contours so the raised temple motifs catch warm mandapam candlelight from every angle.',
      craft_origin: 'Coimbatore, Tamil Nadu',
      purity_weight: '22K Antique Gold · 44g pair',
      image_url: BANGLES_IMG,
      stock: 6,
      featured: true,
      bestseller: true,
      created_at: created,
    },
    {
      product_id: 'OT-104',
      name: 'Thanjavur Lotus Temple Jhumkas',
      category: 'Jhumkas',
      price: 54800,
      description: 'Classic bell-shaped bridal jhumkas anchored by crimson lotus ear studs and finely granulated filigree domes fringed with hand-knotted ivory pearl drops.',
      heritage_notes: 'Drawing proportions from Chola bronze sanctuary bells, the hollow-chambered bell offers ceremonial grandeur without pulling heavily during long wedding rituals.',
      craft_origin: 'Thanjavur, Tamil Nadu',
      purity_weight: '22K Antique Gold · 21g pair',
      image_url: JHUMKA_IMG,
      stock: 10,
      featured: true,
      bestseller: true,
      created_at: created,
    },
    {
      product_id: 'OT-105',
      name: 'Srirangam Gopuram Bridal Oddiyanam',
      category: 'Waist Belts',
      price: 228000,
      description: 'Articulated temple waist belt (Vaddanam) featuring a central Ganesha and Lakshmi sanctum flanked by carved shrine towers, strutting peacocks, and delicate gold bell festoons.',
      heritage_notes: 'Engineered with concealed hinged panels and an adjustable gold dori chain so brides can wear it comfortably over pleated Kanjeevaram silk sarees.',
      craft_origin: 'Tiruchirappalli, Tamil Nadu',
      purity_weight: '22K Antique Gold · 86g approx.',
      image_url: WAIST_IMG,
      stock: 3,
      featured: true,
      bestseller: false,
      created_at: created,
    },
    {
      product_id: 'OT-106',
      name: 'Kanchipuram Royal Bridal Suite',
      category: 'Temple Jewellery',
      price: 365000,
      description: 'Complete five-piece wedding trousseau uniting a layered Lakshmi haram, high-collar kemp choker, sculpted temple jhumkas, and matching netti chutti maang tikka.',
      heritage_notes: 'Curated by senior OrnaTech stylists as a harmonious heirloom ensemble where every motif—peacock, lotus, and temple deity—shares identical antique patina.',
      craft_origin: 'Kanchipuram, Tamil Nadu',
      purity_weight: '22K Antique Gold · 138g complete set',
      image_url: HERO_IMG,
      stock: 2,
      featured: true,
      bestseller: true,
      created_at: created,
    },
    {
      product_id: 'OT-107',
      name: 'Ashtalakshmi Long Temple Haram',
      category: 'Haram',
      price: 198000,
      description: 'Grand sweeping haram adorned with eight sacred forms of Goddess Lakshmi along twin curved arcs, finished with uncut ruby accents and woven pearl fringe.',
      heritage_notes: 'Traditionally presented to brides during the betrothal ceremony as an invocation of wealth, wisdom, and enduring family harmony.',
      craft_origin: 'Nagercoil, Tamil Nadu',
      purity_weight: '22K Matte Gold · 74g approx.',
      image_url: HERO_IMG,
      stock: 4,
      featured: false,
      bestseller: true,
      created_at: created,
    },
    {
      product_id: 'OT-108',
      name: 'Kemp Rubies Heritage Thodu Studs',
      category: 'Earrings',
      price: 36400,
      description: 'Compact floral temple ear studs centered with deep pigeon-blood kemp cabochons encircled by fine gold rava granulation.',
      heritage_notes: 'Rooted in Chettinad and Kongu heirloom aesthetics, these versatile studs pair gracefully with silk half-sarees and festive cotton weaves alike.',
      craft_origin: 'Karaikudi, Tamil Nadu',
      purity_weight: '22K Antique Gold · 14g pair',
      image_url: JHUMKA_IMG,
      stock: 12,
      featured: false,
      bestseller: false,
      created_at: created,
    },
    {
      product_id: 'OT-109',
      name: 'Thirumangalyam Lakshmi Mugappu Chain',
      category: 'Mangalsutra',
      price: 94500,
      description: 'Sacred bridal mangalsutra featuring a flat hand-woven gold cord anchored by symmetrical Lakshmi side mugappu clasps and a traditional lotus pendant.',
      heritage_notes: 'Crafted with rounded inner edges and a secure box clasp tailored for uninterrupted daily wear after the muhurtham knot ceremony.',
      craft_origin: 'Thrissur, Kerala',
      purity_weight: '22K Yellow Gold · 36g approx.',
      image_url: HARAM_IMG,
      stock: 8,
      featured: false,
      bestseller: false,
      created_at: created,
    },
    {
      product_id: 'OT-110',
      name: 'Padma Kemp Bridal Netti Chutti',
      category: 'Maang Tikka',
      price: 42900,
      description: 'Delicate temple forehead ornament with a sculpted lotus medallion pendant, ruby accents, pearl edging, and flexible beaded side chain hook.',
      heritage_notes: 'Lightweight inner backing prevents slippage during classical dance or long wedding rituals while keeping the centerpiece aligned cleanly at the brow.',
      craft_origin: 'Nagercoil, Tamil Nadu',
      purity_weight: '22K Antique Gold · 16g approx.',
      image_url: CHOKER_IMG,
      stock: 9,
      featured: false,
      bestseller: false,
      created_at: created,
    },
    {
      product_id: 'OT-111',
      name: 'Chola Peacock Antique Statement Ring',
      category: 'Rings',
      price: 29800,
      description: 'Adjustable cocktail ring sculpted as a miniature temple crest featuring twin kemp cabochons framed by delicate gold beadwork.',
      heritage_notes: 'Ideal for pairing alongside bridal henna designs; the smooth split shank adapts cleanly across standard ring sizes.',
      craft_origin: 'Mysuru, Karnataka',
      purity_weight: '22K Antique Gold · 11g approx.',
      image_url: BANGLES_IMG,
      stock: 14,
      featured: false,
      bestseller: false,
      created_at: created,
    },
    {
      product_id: 'OT-112',
      name: 'Chettinad Vintage Coin Necklace',
      category: 'Antique Jewellery',
      price: 162000,
      description: 'Heirloom oxidized-gold antique necklace uniting matte temple coins, deep red kempu spacers, and hand-braided silk tassel finishing.',
      heritage_notes: 'Inspired by aristocratic Karaikudi family vaults, this finish softens bright glare into a rich museum-worthy golden warmth.',
      craft_origin: 'Karaikudi, Tamil Nadu',
      purity_weight: '22K Oxidized Antique Gold · 60g approx.',
      image_url: HARAM_IMG,
      stock: 4,
      featured: false,
      bestseller: false,
      created_at: created,
    },
    {
      product_id: 'OT-113',
      name: 'Pachai & Kemp Bridal Addigai',
      category: 'Bridal Necklace Sets',
      price: 128500,
      description: 'Traditional close-throat Addigai necklace studded with alternating green emerald drops and deep crimson kemp flowers fringed with tiny pearls.',
      heritage_notes: 'A hallmark Tamil bridal staple designed to sit directly above a longer Kasu Haram or Mango Mala without overlapping.',
      craft_origin: 'Chennai, Tamil Nadu',
      purity_weight: '22K Antique Gold · 48g approx.',
      image_url: CHOKER_IMG,
      stock: 6,
      featured: false,
      bestseller: false,
      created_at: created,
    },
    {
      product_id: 'OT-114',
      name: 'Mysuru Heritage Lakshmi Vaddanam',
      category: 'Waist Belts',
      price: 205000,
      description: 'Broad articulated gold waist belt featuring royal Mysuru floral scrollwork enveloping central seated Lakshmi imagery with dangling gold ghungroo droplets.',
      heritage_notes: 'Balanced curvature molds smoothly around the waist while protecting delicate silk zari threads with satin-polished reverse plates.',
      craft_origin: 'Mysuru, Karnataka',
      purity_weight: '22K Antique Gold · 78g approx.',
      image_url: WAIST_IMG,
      stock: 3,
      featured: false,
      bestseller: false,
      created_at: created,
    },
    {
      product_id: 'OT-115',
      name: 'Devi Nakshi Heritage Temple Bangles',
      category: 'Temple Jewellery',
      price: 98000,
      description: 'Matched duo of deep-carved temple bangles adorned with repeating lotus shrines, antique patina shading, and sturdy side-pin hinges.',
      heritage_notes: 'Hand-cast and refined in small batches to preserve crisp facial reliefs on every sculpted miniature shrine.',
      craft_origin: 'Nagercoil, Tamil Nadu',
      purity_weight: '22K Antique Gold · 38g pair',
      image_url: BANGLES_IMG,
      stock: 5,
      featured: false,
      bestseller: false,
      created_at: created,
    },
  ];
}

function createInitialDb(): DatabaseSchema {
  return {
    JewelleryProducts: seedProducts(),
    Customers: [],
    Wishlists: [],
    ShoppingCarts: [],
    Orders: [],
    Coupons: [],
    QuizResults: [],
    Notifications: [
      {
        notification_id: 'NTF-WELCOME-1',
        customer_id: null,
        event_type: 'STORE_NOTICE',
        recipient: 'All Visitors',
        subject: 'OrnaTech Bridal Heritage Quiz Active',
        message: 'Complete our 8-question South Indian jewellery heritage quiz to unlock a single-use discount coupon of up to 20% off your demo order.',
        channel: 'Local SNS Simulation',
        created_at: '2026-12-01T09:00:00.000Z',
      },
    ],
    ContactMessages: [],
  };
}

function ensureInstanceDir(): void {
  if (!fs.existsSync(INSTANCE_DIR)) {
    fs.mkdirSync(INSTANCE_DIR, { recursive: true });
  }
}

function loadDb(): DatabaseSchema {
  ensureInstanceDir();
  if (!fs.existsSync(DATA_FILE)) {
    const fresh = createInitialDb();
    saveDb(fresh);
    return fresh;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const defaults = createInitialDb();
    return {
      JewelleryProducts:
        Array.isArray(parsed.JewelleryProducts) && parsed.JewelleryProducts.length > 0
          ? parsed.JewelleryProducts
          : defaults.JewelleryProducts,
      Customers: Array.isArray(parsed.Customers) ? parsed.Customers : [],
      Wishlists: Array.isArray(parsed.Wishlists) ? parsed.Wishlists : [],
      ShoppingCarts: Array.isArray(parsed.ShoppingCarts) ? parsed.ShoppingCarts : [],
      Orders: Array.isArray(parsed.Orders) ? parsed.Orders : [],
      Coupons: Array.isArray(parsed.Coupons) ? parsed.Coupons : [],
      QuizResults: Array.isArray(parsed.QuizResults) ? parsed.QuizResults : [],
      Notifications: Array.isArray(parsed.Notifications) ? parsed.Notifications : defaults.Notifications,
      ContactMessages: Array.isArray(parsed.ContactMessages) ? parsed.ContactMessages : [],
    };
  } catch {
    const fresh = createInitialDb();
    saveDb(fresh);
    return fresh;
  }
}

function saveDb(db: DatabaseSchema): void {
  ensureInstanceDir();
  const tempPath = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tempPath, DATA_FILE);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(keyHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function signToken(customerId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: customerId,
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      sub?: string;
      exp?: number;
    };
    if (!parsed.sub || !parsed.exp || Date.now() > parsed.exp) return null;
    return parsed.sub;
  } catch {
    return null;
  }
}

function sanitizeCustomer(customer: CustomerRecord) {
  return {
    customer_id: customer.customer_id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    address: customer.address,
    created_at: customer.created_at,
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function recordNotification(
  db: DatabaseSchema,
  customerId: string | null,
  eventType: string,
  recipient: string,
  subject: string,
  message: string
): NotificationRecord {
  const entry: NotificationRecord = {
    notification_id: `NTF-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    customer_id: customerId,
    event_type: eventType,
    recipient,
    subject,
    message,
    channel: 'Local SNS Simulation',
    created_at: nowIso(),
  };
  db.Notifications.unshift(entry);
  if (db.Notifications.length > 100) {
    db.Notifications = db.Notifications.slice(0, 100);
  }
  return entry;
}

function validateCouponForCustomer(
  db: DatabaseSchema,
  customerId: string,
  rawCode: string,
  subtotal: number
):
  | { valid: true; coupon: CouponRecord; discount: number; total_amount: number }
  | { valid: false; error: string } {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, error: 'Please enter a coupon code.' };
  }
  const coupon = db.Coupons.find((c) => c.coupon_code === code);
  if (!coupon) {
    return { valid: false, error: 'Coupon code not found.' };
  }
  if (coupon.customer_id !== customerId) {
    return { valid: false, error: 'This coupon belongs to a different customer account.' };
  }
  if (coupon.is_used) {
    return { valid: false, error: 'This coupon has already been redeemed and cannot be reused.' };
  }
  if (new Date(coupon.expiry_date).getTime() < Date.now()) {
    return { valid: false, error: 'This coupon has expired.' };
  }
  const discount = Math.round((subtotal * coupon.discount_percentage) / 100);
  const total_amount = Math.max(0, subtotal - discount);
  return { valid: true, coupon, discount, total_amount };
}

interface AuthedRequest extends Request {
  customer?: CustomerRecord;
}

function extractCustomer(req: Request, db: DatabaseSchema): CustomerRecord | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  const customerId = verifyToken(token);
  if (!customerId) return null;
  return db.Customers.find((c) => c.customer_id === customerId) ?? null;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const db = loadDb();
  const customer = extractCustomer(req, db);
  if (!customer) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return;
  }
  req.customer = customer;
  next();
}

function buildCartResponse(db: DatabaseSchema, customerId: string) {
  const rows = db.ShoppingCarts.filter((item) => item.customer_id === customerId);
  const items = rows
    .map((row) => {
      const product = db.JewelleryProducts.find((p) => p.product_id === row.product_id);
      if (!product) return null;
      return {
        customer_id: row.customer_id,
        product_id: row.product_id,
        quantity: row.quantity,
        added_at: row.added_at,
        product,
        line_total: product.price * row.quantity,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  const subtotal = items.reduce((sum, entry) => sum + entry.line_total, 0);
  const item_count = items.reduce((sum, entry) => sum + entry.quantity, 0);
  return { items, subtotal, item_count };
}

function buildWishlistResponse(db: DatabaseSchema, customerId: string) {
  const rows = db.Wishlists.filter((item) => item.customer_id === customerId);
  return rows
    .map((row) => {
      const product = db.JewelleryProducts.find((p) => p.product_id === row.product_id);
      if (!product) return null;
      return {
        customer_id: row.customer_id,
        product_id: row.product_id,
        added_at: row.added_at,
        product,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
}

async function startServer() {
  ensureInstanceDir();
  loadDb();

  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/products', (req, res) => {
    const db = loadDb();
    let list = [...db.JewelleryProducts];

    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'featured';
    const featured = req.query.featured === 'true';
    const bestseller = req.query.bestseller === 'true';

    if (category && category !== 'All') {
      list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (featured) {
      list = list.filter((p) => p.featured);
    }
    if (bestseller) {
      list = list.filter((p) => p.bestseller);
    }
    if (search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search) ||
          p.craft_origin.toLowerCase().includes(search)
      );
    }

    if (sort === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sort === 'name_asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.bestseller) - Number(a.bestseller));
    }

    res.json({ products: list, total: list.length });
  });

  app.get('/api/products/:productId', (req, res) => {
    const db = loadDb();
    const product = db.JewelleryProducts.find((p) => p.product_id === req.params.productId);
    if (!product) {
      res.status(404).json({ error: 'Jewellery item not found.' });
      return;
    }
    const related = db.JewelleryProducts.filter(
      (p) => p.product_id !== product.product_id && (p.category === product.category || p.featured)
    ).slice(0, 3);
    res.json({ product, related });
  });

  app.post('/api/auth/register', (req, res) => {
    const db = loadDb();
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const address = typeof req.body?.address === 'string' ? req.body.address.trim() : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2 to 80 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 120) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }
    if (phone.length < 8 || phone.length > 20) {
      res.status(400).json({ error: 'Please enter a valid contact phone number.' });
      return;
    }
    if (address.length < 5 || address.length > 300) {
      res.status(400).json({ error: 'Please enter your delivery address.' });
      return;
    }
    if (db.Customers.some((c) => c.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const customer: CustomerRecord = {
      customer_id: `CUST-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      name,
      email,
      password_hash: hashPassword(password),
      phone,
      address,
      created_at: nowIso(),
    };
    db.Customers.push(customer);
    recordNotification(
      db,
      customer.customer_id,
      'CUSTOMER_REGISTRATION',
      customer.email,
      'Welcome to OrnaTech Bridal Heritage',
      `Dear ${customer.name}, your OrnaTech customer account (${customer.customer_id}) is ready. Explore temple jewellery and take the bridal quiz to earn an exclusive coupon.`
    );
    saveDb(db);

    const token = signToken(customer.customer_id);
    res.status(201).json({ token, customer: sanitizeCustomer(customer) });
  });

  app.post('/api/auth/login', (req, res) => {
    const db = loadDb();
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Please provide both email and password.' });
      return;
    }
    const customer = db.Customers.find((c) => c.email === email);
    if (!customer || !verifyPassword(password, customer.password_hash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken(customer.customer_id);
    res.json({ token, customer: sanitizeCustomer(customer) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const customer = req.customer!;
    const wishlist = buildWishlistResponse(db, customer.customer_id);
    const cart = buildCartResponse(db, customer.customer_id);
    res.json({
      customer: sanitizeCustomer(customer),
      wishlist_count: wishlist.length,
      cart_count: cart.item_count,
    });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/wishlist', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const items = buildWishlistResponse(db, req.customer!.customer_id);
    res.json({ items });
  });

  app.post('/api/wishlist', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const productId = typeof req.body?.product_id === 'string' ? req.body.product_id.trim() : '';
    const product = db.JewelleryProducts.find((p) => p.product_id === productId);
    if (!product) {
      res.status(404).json({ error: 'Jewellery item not found.' });
      return;
    }
    const exists = db.Wishlists.some(
      (w) => w.customer_id === req.customer!.customer_id && w.product_id === productId
    );
    if (!exists) {
      db.Wishlists.push({
        customer_id: req.customer!.customer_id,
        product_id: productId,
        added_at: nowIso(),
      });
      saveDb(db);
    }
    res.status(201).json({ items: buildWishlistResponse(db, req.customer!.customer_id) });
  });

  app.delete('/api/wishlist/:productId', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const productId = req.params.productId;
    db.Wishlists = db.Wishlists.filter(
      (w) => !(w.customer_id === req.customer!.customer_id && w.product_id === productId)
    );
    saveDb(db);
    res.json({ items: buildWishlistResponse(db, req.customer!.customer_id) });
  });

  app.get('/api/cart', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    res.json(buildCartResponse(db, req.customer!.customer_id));
  });

  app.post('/api/cart', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const productId = typeof req.body?.product_id === 'string' ? req.body.product_id.trim() : '';
    const requestedQty = Number(req.body?.quantity ?? 1);
    if (!Number.isInteger(requestedQty) || requestedQty < 1 || requestedQty > 20) {
      res.status(400).json({ error: 'Quantity must be between 1 and 20.' });
      return;
    }
    const product = db.JewelleryProducts.find((p) => p.product_id === productId);
    if (!product) {
      res.status(404).json({ error: 'Jewellery item not found.' });
      return;
    }
    if (product.stock < 1) {
      res.status(409).json({ error: 'This heirloom piece is currently out of stock.' });
      return;
    }

    const existing = db.ShoppingCarts.find(
      (c) => c.customer_id === req.customer!.customer_id && c.product_id === productId
    );
    if (existing) {
      const nextQty = existing.quantity + requestedQty;
      if (nextQty > product.stock) {
        res.status(409).json({ error: `Only ${product.stock} piece(s) available in stock.` });
        return;
      }
      existing.quantity = nextQty;
      existing.added_at = nowIso();
    } else {
      if (requestedQty > product.stock) {
        res.status(409).json({ error: `Only ${product.stock} piece(s) available in stock.` });
        return;
      }
      db.ShoppingCarts.push({
        customer_id: req.customer!.customer_id,
        product_id: productId,
        quantity: requestedQty,
        added_at: nowIso(),
      });
    }
    saveDb(db);
    res.status(201).json(buildCartResponse(db, req.customer!.customer_id));
  });

  app.patch('/api/cart/:productId', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const productId = req.params.productId;
    const quantity = Number(req.body?.quantity);
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 20) {
      res.status(400).json({ error: 'Please provide a valid quantity.' });
      return;
    }
    const existing = db.ShoppingCarts.find(
      (c) => c.customer_id === req.customer!.customer_id && c.product_id === productId
    );
    if (!existing) {
      res.status(404).json({ error: 'Item not found in your shopping bag.' });
      return;
    }
    if (quantity === 0) {
      db.ShoppingCarts = db.ShoppingCarts.filter(
        (c) => !(c.customer_id === req.customer!.customer_id && c.product_id === productId)
      );
    } else {
      const product = db.JewelleryProducts.find((p) => p.product_id === productId);
      if (!product) {
        res.status(404).json({ error: 'Jewellery item not found.' });
        return;
      }
      if (quantity > product.stock) {
        res.status(409).json({ error: `Only ${product.stock} piece(s) available in stock.` });
        return;
      }
      existing.quantity = quantity;
    }
    saveDb(db);
    res.json(buildCartResponse(db, req.customer!.customer_id));
  });

  app.delete('/api/cart/:productId', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const productId = req.params.productId;
    db.ShoppingCarts = db.ShoppingCarts.filter(
      (c) => !(c.customer_id === req.customer!.customer_id && c.product_id === productId)
    );
    saveDb(db);
    res.json(buildCartResponse(db, req.customer!.customer_id));
  });

  app.get('/api/quiz/questions', (_req, res) => {
    res.json({
      questions: QUIZ_QUESTIONS.map(({ id, topic, question, options }) => ({
        id,
        topic,
        question,
        options,
      })),
    });
  });

  app.post('/api/quiz/submit', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const answers = req.body?.answers;
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
      res.status(400).json({ error: 'Please answer all quiz questions before submitting.' });
      return;
    }

    let score = 0;
    const feedback = QUIZ_QUESTIONS.map((q) => {
      const selected = Number((answers as Record<string, unknown>)[String(q.id)]);
      const isValidSelection = Number.isInteger(selected) && selected >= 0 && selected < q.options.length;
      const isCorrect = isValidSelection && selected === q.correct_index;
      if (isCorrect) score += 1;
      return {
        id: q.id,
        question: q.question,
        selected_index: isValidSelection ? selected : -1,
        correct_index: q.correct_index,
        is_correct: isCorrect,
        explanation: q.explanation,
      };
    });

    const totalQuestions = QUIZ_QUESTIONS.length;
    let discountPercentage = 0;
    if (score === totalQuestions) discountPercentage = 20;
    else if (score >= 6) discountPercentage = 15;
    else if (score >= 4) discountPercentage = 10;
    else if (score >= 1) discountPercentage = 5;

    let createdCoupon: CouponRecord | null = null;
    if (discountPercentage > 0) {
      const expiry = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString();
      const couponCode = `ORNA${discountPercentage}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      createdCoupon = {
        coupon_code: couponCode,
        customer_id: req.customer!.customer_id,
        discount_percentage: discountPercentage,
        expiry_date: expiry,
        is_used: false,
        used_order_id: null,
        created_at: nowIso(),
      };
      db.Coupons.unshift(createdCoupon);
    }

    const result: QuizResultRecord = {
      result_id: `QZ-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      customer_id: req.customer!.customer_id,
      score,
      total_questions: totalQuestions,
      coupon_earned: createdCoupon ? createdCoupon.coupon_code : null,
      discount_percentage: discountPercentage,
      created_at: nowIso(),
    };
    db.QuizResults.unshift(result);
    saveDb(db);

    res.status(201).json({ result, coupon: createdCoupon, feedback });
  });

  app.get('/api/quiz/results', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const results = db.QuizResults.filter((r) => r.customer_id === req.customer!.customer_id);
    const coupons = db.Coupons.filter((c) => c.customer_id === req.customer!.customer_id);
    res.json({ results, coupons });
  });

  app.get('/api/coupons', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const coupons = db.Coupons.filter((c) => c.customer_id === req.customer!.customer_id);
    res.json({ coupons });
  });

  app.post('/api/coupons/validate', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const code = typeof req.body?.coupon_code === 'string' ? req.body.coupon_code : '';
    const cart = buildCartResponse(db, req.customer!.customer_id);
    if (cart.subtotal <= 0) {
      res.status(400).json({ error: 'Add jewellery items to your shopping bag before applying a coupon.' });
      return;
    }
    const validation = validateCouponForCustomer(db, req.customer!.customer_id, code, cart.subtotal);
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }
    res.json({
      valid: true,
      coupon: validation.coupon,
      subtotal: cart.subtotal,
      discount: validation.discount,
      total_amount: validation.total_amount,
    });
  });

  app.get('/api/orders', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const orders = db.Orders.filter((o) => o.customer_id === req.customer!.customer_id);
    res.json({ orders });
  });

  app.post('/api/orders', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const customer = req.customer!;
    const customerName = typeof req.body?.customer_name === 'string' ? req.body.customer_name.trim() : customer.name;
    const customerPhone = typeof req.body?.customer_phone === 'string' ? req.body.customer_phone.trim() : customer.phone;
    const deliveryAddress =
      typeof req.body?.delivery_address === 'string' ? req.body.delivery_address.trim() : customer.address;
    const rawCoupon = typeof req.body?.coupon_code === 'string' ? req.body.coupon_code.trim() : '';

    if (customerName.length < 2 || customerPhone.length < 8 || deliveryAddress.length < 5) {
      res.status(400).json({ error: 'Please provide complete recipient name, phone number, and delivery address.' });
      return;
    }

    const cart = buildCartResponse(db, customer.customer_id);
    if (cart.items.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    // Re-check stock atomically before committing order
    for (const item of cart.items) {
      const product = db.JewelleryProducts.find((p) => p.product_id === item.product_id);
      if (!product || product.stock < item.quantity) {
        res.status(409).json({
          error: `Insufficient stock for ${item.product.name}. Please adjust quantity in your bag.`,
        });
        return;
      }
    }

    let discount = 0;
    let discountPercentage = 0;
    let appliedCoupon: CouponRecord | null = null;
    if (rawCoupon) {
      const check = validateCouponForCustomer(db, customer.customer_id, rawCoupon, cart.subtotal);
      if (!check.valid) {
        res.status(400).json({ error: check.error });
        return;
      }
      discount = check.discount;
      discountPercentage = check.coupon.discount_percentage;
      appliedCoupon = check.coupon;
    }

    const totalAmount = Math.max(0, cart.subtotal - discount);
    const orderId = `ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const orderProducts: OrderProductItem[] = cart.items.map((item) => ({
      product_id: item.product_id,
      name: item.product.name,
      category: item.product.category,
      unit_price: item.product.price,
      quantity: item.quantity,
      line_total: item.product.price * item.quantity,
      image_url: item.product.image_url,
    }));

    // Deduct stock
    for (const item of cart.items) {
      const product = db.JewelleryProducts.find((p) => p.product_id === item.product_id);
      if (product) {
        product.stock = Math.max(0, product.stock - item.quantity);
      }
    }

    // Lock coupon as redeemed to prevent reuse
    if (appliedCoupon) {
      appliedCoupon.is_used = true;
      appliedCoupon.used_order_id = orderId;
    }

    const order: OrderRecord = {
      order_id: orderId,
      customer_id: customer.customer_id,
      customer_name: customerName,
      customer_email: customer.email,
      customer_phone: customerPhone,
      delivery_address: deliveryAddress,
      products: orderProducts,
      subtotal: cart.subtotal,
      discount,
      discount_percentage: discountPercentage,
      total_amount: totalAmount,
      coupon_code: appliedCoupon ? appliedCoupon.coupon_code : null,
      order_status: 'Confirmed (Demo Order)',
      payment_mode: 'Demo Order — No Payment Processed',
      created_at: nowIso(),
    };

    db.Orders.unshift(order);
    // Clear customer cart
    db.ShoppingCarts = db.ShoppingCarts.filter((c) => c.customer_id !== customer.customer_id);

    const notification = recordNotification(
      db,
      customer.customer_id,
      'ORDER_CONFIRMATION',
      customer.email,
      `Order ${orderId} Confirmed — OrnaTech`,
      `Dear ${customerName}, your demo order ${orderId} containing ${orderProducts.reduce((s, i) => s + i.quantity, 0)} piece(s) totalling ₹${totalAmount.toLocaleString('en-IN')} has been confirmed.`
    );

    saveDb(db);
    res.status(201).json({ order, notification });
  });

  app.get('/api/notifications', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const list = db.Notifications.filter(
      (n) => n.customer_id === null || n.customer_id === req.customer!.customer_id
    );
    res.json({ notifications: list });
  });

  app.post('/api/contact', (req, res) => {
    const db = loadDb();
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (name.length < 2 || !isValidEmail(email) || message.length < 10) {
      res.status(400).json({ error: 'Please enter your name, a valid email, and a message of at least 10 characters.' });
      return;
    }

    const record: ContactMessageRecord = {
      message_id: `MSG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      name,
      email,
      phone,
      subject: subject || 'Bridal Jewellery Inquiry',
      message,
      created_at: nowIso(),
    };
    db.ContactMessages.unshift(record);

    const activeCustomer = extractCustomer(req, db);
    const notification = recordNotification(
      db,
      activeCustomer ? activeCustomer.customer_id : null,
      'CONTACT_INQUIRY',
      'store@ornatech-bridal.demo',
      `New Contact Inquiry: ${record.subject}`,
      `From ${record.name} (${record.email}): ${record.message}`
    );
    saveDb(db);

    res.status(201).json({ contact: record, notification });
  });

  // Unknown API route fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Clean JSON error handler (handles malformed JSON payloads and unexpected errors)
  app.use((err: Error & { status?: number; type?: string }, req: Request, res: Response, _next: NextFunction) => {
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    if (req.path.startsWith('/api')) {
      res.status(err?.status && err.status >= 400 && err.status < 600 ? err.status : 500).json({
        error: 'An unexpected server error occurred. Please try again.',
      });
      return;
    }
    res.status(500).send('Internal server error.');
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OrnaTech server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start OrnaTech server:', err);
  process.exit(1);
});
