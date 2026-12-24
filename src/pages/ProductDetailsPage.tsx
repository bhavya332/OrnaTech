import { useState } from 'react';
import { ArrowLeft, Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { formatINR } from '../lib/format';
import { JewelleryImage } from '../components/JewelleryImage';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailsPageProps {
  product: Product;
  related: Product[];
  isWishlisted: boolean;
  wishlistIds: Set<string>;
  onBack: () => void;
  onOpenProduct: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string, quantity: number) => void;
}

export function ProductDetailsPage({
  product,
  related,
  isWishlisted,
  wishlistIds,
  onBack,
  onOpenProduct,
  onToggleWishlist,
  onAddToCart,
}: ProductDetailsPageProps) {
  const [quantity, setQuantity] = useState(1);
  const outOfStock = product.stock <= 0;

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-8 sm:pt-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-[#5C4F4C] hover:text-[#58111A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        <span>Back to collection</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Image Frame */}
        <div className="lg:col-span-7 bg-white border border-[#E4D9C8] overflow-hidden lg:sticky lg:top-24">
          <div className="aspect-[4/3] bg-[#F2EBE0]">
            <JewelleryImage
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 bg-white border border-[#E4D9C8] p-7 sm:p-9">
          <p className="text-xs text-[#5C4F4C] tracking-wide flex items-center gap-2">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.product_id}</span>
          </p>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1918] leading-tight mt-2">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline justify-between gap-4 pb-5 border-b border-[#EFE8DC]">
            <span className="text-2xl font-semibold text-[#58111A] tabular-nums">
              {formatINR(product.price)}
            </span>
            <span className={`text-xs font-medium ${outOfStock ? 'text-[#58111A]' : 'text-[#5C4F4C]'}`}>
              {outOfStock ? 'Out of stock' : `${product.stock} piece${product.stock === 1 ? '' : 's'} available`}
            </span>
          </div>

          <p className="mt-5 text-[15px] leading-relaxed text-[#1F1918]">{product.description}</p>

          <dl className="mt-6 py-5 border-y border-[#EFE8DC] space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[#5C4F4C]">Craft origin</dt>
              <dd className="text-[#1F1918] font-medium text-right">{product.craft_origin}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5C4F4C]">Purity & weight</dt>
              <dd className="text-[#1F1918] font-medium text-right">{product.purity_weight}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5C4F4C]">Checkout mode</dt>
              <dd className="text-[#1F1918] font-medium text-right">Demo order only</dd>
            </div>
          </dl>

          <div className="mt-5">
            <h2 className="font-display text-xl font-semibold text-[#1F1918]">
              Traditional design notes
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5C4F4C]">{product.heritage_notes}</p>
          </div>

          {!outOfStock && (
            <div className="mt-7 flex items-center gap-4">
              <span className="text-xs font-medium text-[#5C4F4C]">Quantity</span>
              <div className="inline-flex items-center border border-[#E4D9C8] bg-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="h-10 w-10 flex items-center justify-center text-[#1F1918] hover:bg-[#EFE8DC] cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="h-10 w-10 flex items-center justify-center text-[#1F1918] hover:bg-[#EFE8DC] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onAddToCart(product.product_id, quantity)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
              <span>{outOfStock ? 'Currently unavailable' : 'Add to shopping bag'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.product_id)}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isWishlisted
                  ? 'bg-[#F2EBE0] border-[#B8860B] text-[#58111A]'
                  : 'bg-white border-[#E4D9C8] text-[#58111A] hover:border-[#58111A]'
              }`}
            >
              <Heart className="h-4 w-4" fill={isWishlisted ? 'currentColor' : 'none'} strokeWidth={1.75} />
              <span>{isWishlisted ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E4D9C8]">
          <h2 className="font-display text-3xl font-semibold text-[#1F1918] mb-7">
            Complementary heirlooms
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {related.map((item) => (
              <ProductCard
                key={item.product_id}
                product={item}
                isWishlisted={wishlistIds.has(item.product_id)}
                onOpenProduct={onOpenProduct}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={(pid) => onAddToCart(pid, 1)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
