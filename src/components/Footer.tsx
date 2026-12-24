import type { AppRoute, JewelleryCategory } from '../types';

interface FooterProps {
  onNavigate: (page: AppRoute, category?: JewelleryCategory | 'All') => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#3D0B12] text-[#EFE4C8] mt-20">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10 border-b border-[#58111A]">
        <div className="md:col-span-2">
          <p className="font-display text-3xl text-white font-semibold tracking-tight mb-3">
            OrnaTech
          </p>
          <p className="text-sm text-[#EFE4C8]/80 max-w-md leading-relaxed">
            A South Indian bridal jewellery house celebrating heirloom temple harams, kemp chokers,
            nakshi bangles, jhumkas, and sculpted oddiyanams crafted for timeless ceremonies.
          </p>
          <p className="text-xs text-[#EFE4C8]/65 mt-5">
            Demonstration Storefront · Demo orders only — no real payments are processed.
          </p>
        </div>

        <div>
          <h3 className="font-display text-xl text-white font-semibold mb-4">Collections</h3>
          <ul className="space-y-2.5 text-sm text-[#EFE4C8]/80">
            {(['Temple Jewellery', 'Haram', 'Bridal Necklace Sets', 'Gold Bangles', 'Jhumkas', 'Waist Belts'] as JewelleryCategory[]).map(
              (cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onNavigate('explore', cat)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              )
            )}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-xl text-white font-semibold mb-4">Boutique</h3>
          <ul className="space-y-2.5 text-sm text-[#EFE4C8]/80">
            <li>
              <button type="button" onClick={() => onNavigate('explore', 'All')} className="hover:text-white transition-colors cursor-pointer">
                Explore All Jewellery
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('quiz')} className="hover:text-white transition-colors cursor-pointer">
                Bridal Heritage Quiz
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('wishlist')} className="hover:text-white transition-colors cursor-pointer">
                Saved Wishlist
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('orders')} className="hover:text-white transition-colors cursor-pointer">
                Orders & Notifications
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">
                Contact Showroom
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#EFE4C8]/70">
        <span>© 2026 OrnaTech South Indian Bridal Jewellery</span>
        <span>Mylapore Heritage Quarter, Chennai · Local Demo Mode</span>
      </div>
    </footer>
  );
}
