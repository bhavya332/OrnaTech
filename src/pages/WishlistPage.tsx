import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import type { AppRoute, CustomerProfile, WishlistEntry } from '../types';
import { formatDate, formatINR } from '../lib/format';
import { JewelleryImage } from '../components/JewelleryImage';

interface WishlistPageProps {
  customer: CustomerProfile | null;
  items: WishlistEntry[];
  onNavigate: (page: AppRoute) => void;
  onOpenProduct: (productId: string) => void;
  onRemove: (productId: string) => void;
  onMoveToCart: (productId: string) => void;
}

export function WishlistPage({
  customer,
  items,
  onNavigate,
  onOpenProduct,
  onRemove,
  onMoveToCart,
}: WishlistPageProps) {
  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12">
      <div className="pb-6 border-b border-[#E4D9C8]">
        <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-1.5">
          Saved Favourites
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1918]">
          Your bridal wishlist
        </h1>
      </div>

      {!customer ? (
        <div className="mt-10 bg-white border border-[#E4D9C8] p-10 text-center max-w-xl mx-auto">
          <Heart className="h-8 w-8 text-[#B8860B] mx-auto mb-3" strokeWidth={1.5} />
          <h2 className="font-display text-2xl font-semibold text-[#1F1918]">
            Sign in to keep your wishlist saved
          </h2>
          <p className="mt-2 text-sm text-[#5C4F4C]">
            Create a customer account or sign in so your favourite South Indian bridal ornaments stay
            saved across sessions.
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
          <Heart className="h-8 w-8 text-[#B8860B] mx-auto mb-3" strokeWidth={1.5} />
          <h2 className="font-display text-2xl font-semibold text-[#1F1918]">
            Your wishlist is currently empty
          </h2>
          <p className="mt-2 text-sm text-[#5C4F4C]">
            Explore our temple harams, kemp chokers, bangles, and oddiyanams and tap the heart icon
            on any piece you love.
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
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {items.map((entry) => {
            const p = entry.product;
            return (
              <article key={p.product_id} className="bg-white border border-[#E4D9C8] flex flex-col">
                <button
                  type="button"
                  onClick={() => onOpenProduct(p.product_id)}
                  className="aspect-[4/3] bg-[#F2EBE0] overflow-hidden cursor-pointer"
                >
                  <JewelleryImage
                    src={p.image_url}
                    alt={p.name}
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                  />
                </button>
                <div className="p-5 flex flex-col flex-1">
                  <p className="text-xs text-[#5C4F4C]">
                    {p.category} · Saved {formatDate(entry.added_at)}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(p.product_id)}
                    className="text-left mt-1"
                  >
                    <h2 className="font-display text-2xl font-semibold text-[#1F1918] hover:text-[#58111A] leading-snug">
                      {p.name}
                    </h2>
                  </button>
                  <p className="text-lg font-semibold text-[#58111A] tabular-nums mt-2">
                    {formatINR(p.price)}
                  </p>

                  <div className="mt-auto pt-4 flex items-center gap-2 border-t border-[#F0E8DC]">
                    <button
                      type="button"
                      disabled={p.stock <= 0}
                      onClick={() => onMoveToCart(p.product_id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>{p.stock <= 0 ? 'Out of stock' : 'Move to bag'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(p.product_id)}
                      aria-label={`Remove ${p.name} from wishlist`}
                      className="h-10 w-10 flex items-center justify-center border border-[#E4D9C8] text-[#5C4F4C] hover:text-[#58111A] hover:border-[#58111A] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
