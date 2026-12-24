import { ArrowRight } from 'lucide-react';
import { JEWELLERY_CATEGORIES, type AppRoute, type JewelleryCategory, type Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { JewelleryImage } from '../components/JewelleryImage';

const HERO_IMAGE = '/src/assets/images/hero_bridal_temple_set_1798003259176.jpg';
const CRAFT_IMAGE = '/src/assets/images/product_waist_belt_oddiyanam_1798003260625.jpg';

interface HomePageProps {
  products: Product[];
  wishlistIds: Set<string>;
  onNavigate: (page: AppRoute, category?: JewelleryCategory | 'All') => void;
  onOpenProduct: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string) => void;
}

export function HomePage({
  products,
  wishlistIds,
  onNavigate,
  onOpenProduct,
  onToggleWishlist,
  onAddToCart,
}: HomePageProps) {
  const featured = products.filter((p) => p.featured).slice(0, 6);

  return (
    <div>
      {/* Section 1: Editorial Bridal Campaign Hero */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border border-[#E4D9C8] bg-[#3D0B12] overflow-hidden">
          <div className="lg:col-span-5 px-7 py-10 sm:px-11 sm:py-14 flex flex-col justify-center text-[#FAF7F2]">
            <p className="text-xs tracking-[0.14em] uppercase text-[#EFE4C8] mb-4">
              South Indian Bridal Heirloom House
            </p>
            <h1
              className="font-display font-semibold leading-[1.06] text-white"
              style={{ fontSize: 'clamp(2.35rem, 4.1vw, 3.6rem)' }}
            >
              Temple gold crafted for the sacred muhurtham
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-[#EFE4C8]/85 max-w-[44ch]">
              Discover Nagercoil kasu harams, Madurai kemp chokers, sculpted nakshi bangles, and
              ceremonial oddiyanams shaped to honour generations of South Indian bridal tradition.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate('explore', 'All')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#C9A227] text-[#1F1918] hover:bg-[#EFE4C8] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Explore collection</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="text-sm font-medium text-[#EFE4C8] border-b border-[#EFE4C8]/50 pb-1 hover:text-white hover:border-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Take the bridal quiz
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[290px] sm:min-h-[380px] lg:min-h-[500px] bg-[#2B070C]">
            <JewelleryImage
              src={HERO_IMAGE}
              alt="South Indian bridal temple jewellery set on deep royal maroon Kanjeevaram silk"
              className="w-full h-full object-cover lg:h-full"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3D0B12]/45 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#3D0B12]/35 lg:via-transparent lg:to-transparent" />
          </div>
        </div>

        {/* Quiet 4-column Heritage Assurances Strip below hero split */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-x border-b border-[#E4D9C8] bg-white">
          {[
            { label: '11 bridal categories', detail: 'Haram to Oddiyanam' },
            { label: 'Authentic regional craft', detail: 'Nagercoil, Madurai & Mysuru' },
            { label: 'Heritage quiz rewards', detail: 'Up to 20% demo coupon' },
            { label: 'Saved wishlists & orders', detail: 'Persistent customer records' },
          ].map((item, idx) => (
            <div
              key={item.label}
              className={`px-5 py-4 ${
                idx < 3 ? 'lg:border-r border-[#E4D9C8]' : ''
              } ${idx % 2 === 0 ? 'border-r lg:border-r border-[#E4D9C8]' : ''} ${
                idx < 2 ? 'border-b lg:border-b-0 border-[#E4D9C8]' : ''
              }`}
            >
              <p className="text-sm font-semibold text-[#1F1918]">{item.label}</p>
              <p className="text-xs text-[#5C4F4C] mt-0.5">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Featured Bridal Collection */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-16 sm:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E4D9C8]">
          <div>
            <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-1.5">
              Curated Signature Pieces
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1918]">
              Featured bridal jewellery
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('explore', 'All')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#58111A] hover:text-[#B8860B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View all {products.length} pieces</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {featured.map((product) => (
            <ProductCard
              key={product.product_id}
              product={product}
              isWishlisted={wishlistIds.has(product.product_id)}
              onOpenProduct={onOpenProduct}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>

        {/* Clean Unboxed Category Directory */}
        <div className="mt-12 pt-8 border-t border-[#E4D9C8]">
          <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-4">
            Browse by traditional category
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-sm">
            {JEWELLERY_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => onNavigate('explore', category)}
                className="text-[#1F1918] hover:text-[#58111A] border-b border-transparent hover:border-[#B8860B] pb-0.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Craftsmanship Story & Bridal Heritage Quiz Invitation */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-16 sm:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#F2EBE0] border border-[#E4D9C8]">
          <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto bg-[#E8DEC9]">
            <JewelleryImage
              src={CRAFT_IMAGE}
              alt="Intricately carved South Indian antique gold bridal Oddiyanam waist belt"
              className="w-full h-full object-cover lg:h-full"
            />
          </div>

          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
            <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-3">
              Heritage & Rewards
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1918] leading-tight">
              Test your knowledge of temple ornaments and unlock savings
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#5C4F4C] max-w-[50ch]">
              From the coin reliefs of a Kasu Mala to the crimson kemp stones of Nagercoil temple
              jewellery, explore eight short questions on South Indian craftsmanship. Earn a
              personal, single-use coupon code redeemable right at demo checkout:
            </p>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#DFD2BE] text-sm">
              <div>
                <p className="font-semibold text-[#58111A] tabular-nums">8 / 8</p>
                <p className="text-xs text-[#5C4F4C]">20% off</p>
              </div>
              <div>
                <p className="font-semibold text-[#58111A] tabular-nums">6–7 / 8</p>
                <p className="text-xs text-[#5C4F4C]">15% off</p>
              </div>
              <div>
                <p className="font-semibold text-[#58111A] tabular-nums">4–5 / 8</p>
                <p className="text-xs text-[#5C4F4C]">10% off</p>
              </div>
              <div>
                <p className="font-semibold text-[#58111A] tabular-nums">1–3 / 8</p>
                <p className="text-xs text-[#5C4F4C]">5% off</p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58111A]"
              >
                <span>Start heritage quiz</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="text-sm font-medium text-[#58111A] border-b border-[#58111A]/40 pb-0.5 hover:border-[#58111A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Speak with a bridal stylist
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
