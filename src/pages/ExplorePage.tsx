import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { JEWELLERY_CATEGORIES, type JewelleryCategory, type Product } from '../types';
import { ProductCard } from '../components/ProductCard';

interface ExplorePageProps {
  products: Product[];
  initialCategory: JewelleryCategory | 'All';
  wishlistIds: Set<string>;
  onOpenProduct: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string) => void;
}

export function ExplorePage({
  products,
  initialCategory,
  wishlistIds,
  onOpenProduct,
  onToggleWishlist,
  onAddToCart,
}: ExplorePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<JewelleryCategory | 'All'>(initialCategory);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'featured' | 'price_asc' | 'price_desc' | 'name_asc'>('featured');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.craft_origin.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });

    if (sort === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === 'name_asc') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    else list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.bestseller) - Number(a.bestseller));

    return list;
  }, [products, selectedCategory, search, sort]);

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12">
      <div className="pb-6 border-b border-[#E4D9C8]">
        <p className="text-xs tracking-[0.12em] uppercase text-[#5C4F4C] mb-1.5">
          Full Collection
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1918]">
          Explore South Indian bridal jewellery
        </h1>
        <p className="mt-2 text-sm text-[#5C4F4C] max-w-2xl">
          Filter across all 11 heirloom categories, search by ornament name or crafting town, and
          save favourites directly to your wishlist.
        </p>
      </div>

      {/* Search & Sort Toolbar */}
      <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#5C4F4C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search haram, kemp choker, Nagercoil, bangles..."
            aria-label="Search jewellery catalog"
            className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-[#E4D9C8] text-[#1F1918] placeholder:text-[#8E7F7B] focus:outline-none focus:border-[#58111A]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C4F4C] hover:text-[#58111A] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <label htmlFor="catalog-sort" className="text-xs text-[#5C4F4C] whitespace-nowrap">
            Sort by
          </label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="px-3.5 py-2.5 text-sm bg-white border border-[#E4D9C8] text-[#1F1918] focus:outline-none focus:border-[#58111A]"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by jewellery category">
        {(['All', ...JEWELLERY_CATEGORIES] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58111A] ${
                active
                  ? 'bg-[#58111A] border-[#58111A] text-white'
                  : 'bg-white border-[#E4D9C8] text-[#5C4F4C] hover:border-[#58111A] hover:text-[#58111A]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-xs text-[#5C4F4C] tabular-nums">
        Showing {filtered.length} of {products.length} pieces
        {selectedCategory !== 'All' ? ` · ${selectedCategory}` : ''}
        {search.trim() ? ` · matching "${search.trim()}"` : ''}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-8 bg-white border border-[#E4D9C8] py-16 px-6 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#1F1918]">
            No jewellery matched your filter
          </h2>
          <p className="mt-2 text-sm text-[#5C4F4C]">
            Try clearing your search terms or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearch('');
            }}
            className="mt-5 px-5 py-2.5 text-xs font-semibold bg-[#58111A] text-white hover:bg-[#3D0B12] transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((product) => (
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
      )}
    </div>
  );
}
