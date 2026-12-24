import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { formatINR } from '../lib/format';
import { JewelleryImage } from './JewelleryImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onOpenProduct: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onOpenProduct,
  onToggleWishlist,
  onAddToCart,
}: ProductCardProps) {
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col bg-white border border-[#E4D9C8] card-lift">
      <div className="relative overflow-hidden bg-[#F2EBE0] aspect-[4/3]">
        <button
          type="button"
          onClick={() => onOpenProduct(product.product_id)}
          className="block w-full h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58111A]"
          aria-label={`View details for ${product.name}`}
        >
          <JewelleryImage
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.product_id);
          }}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 h-10 w-10 flex items-center justify-center rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58111A] ${
            isWishlisted
              ? 'bg-[#58111A] border-[#58111A] text-white'
              : 'bg-white/95 border-[#E4D9C8] text-[#58111A] hover:bg-[#58111A] hover:text-white hover:border-[#58111A]'
          }`}
        >
          <Heart className="h-4 w-4" fill={isWishlisted ? 'currentColor' : 'none'} strokeWidth={1.75} />
        </button>
      </div>

      <div className="flex flex-col flex-1 p-5">
        <p className="text-xs text-[#5C4F4C] tracking-wide mb-1.5 flex items-center gap-1.5">
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>{outOfStock ? 'Out of stock' : `${product.stock} available`}</span>
        </p>

        <button
          type="button"
          onClick={() => onOpenProduct(product.product_id)}
          className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58111A]"
        >
          <h3 className="font-display text-[1.35rem] leading-snug text-[#1F1918] group-hover:text-[#58111A] transition-colors font-semibold line-clamp-2 min-h-[3.3rem]">
            {product.name}
          </h3>
        </button>

        <p className="text-xs text-[#5C4F4C] mt-1 line-clamp-1">{product.craft_origin}</p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#F0E8DC]">
          <span className="text-[1.05rem] font-semibold text-[#1F1918] tabular-nums whitespace-nowrap">
            {formatINR(product.price)}
          </span>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAddToCart(product.product_id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold tracking-wide text-[#58111A] border border-[#58111A] hover:bg-[#58111A] hover:text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58111A]"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} />
            {outOfStock ? 'Sold out' : 'Add to bag'}
          </button>
        </div>
      </div>
    </article>
  );
}
