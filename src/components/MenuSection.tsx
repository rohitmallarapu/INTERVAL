import { useState, useMemo } from 'react';
import { Flame, Minus, Plus, Search, Star, UtensilsCrossed, X } from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  getPairingsForDish,
  toThumbPath,
  type DietaryFilter,
  type MenuCategory,
  type MenuItem,
} from '../data/restaurantData';
import { ResilientImage } from './ResilientImage';

interface MenuSectionProps {
  selectedCategory: MenuCategory;
  onSelectCategory: (category: MenuCategory) => void;
  shortlist: Record<string, number>;
  onUpdateQty: (id: string, delta: number) => void;
}

function DietaryMark({ dietary }: { dietary: 'Veg' | 'Non-Veg' }) {
  const isVeg = dietary === 'Veg';
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border shrink-0 ${
        isVeg ? 'border-[#2E6F40]' : 'border-[#9B2C2C]'
      }`}
    >
      {isVeg ? (
        <span className="w-2 h-2 rounded-full bg-[#2E6F40]" />
      ) : (
        <span className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[7px] border-b-[#9B2C2C]" />
      )}
    </span>
  );
}

export function MenuSection({
  selectedCategory,
  onSelectCategory,
  shortlist,
  onUpdateQty,
}: MenuSectionProps) {
  const [dietary, setDietary] = useState<DietaryFilter>('All');
  const [bestsellerOnly, setBestsellerOnly] = useState(false);
  const [spicyOnly, setSpicyOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewDish, setPreviewDish] = useState<MenuItem | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: MENU_ITEMS.length };
    for (const item of MENU_ITEMS) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const matchCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchDiet = dietary === 'All' || item.dietary === dietary;
      const matchBest = !bestsellerOnly || Boolean(item.bestseller);
      const matchSpicy = !spicyOnly || item.spiceLevel === 'Spicy';
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchDiet && matchBest && matchSpicy && matchQ;
    });
  }, [selectedCategory, dietary, bestsellerOnly, spicyOnly, searchQuery]);

  const groupedItems = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    filteredItems.forEach((item) => {
      const arr = map.get(item.category) ?? [];
      arr.push(item);
      map.set(item.category, arr);
    });
    return Array.from(map.entries());
  }, [filteredItems]);

  const resetFilters = () => {
    onSelectCategory('All');
    setDietary('All');
    setBestsellerOnly(false);
    setSpicyOnly(false);
    setSearchQuery('');
  };

  return (
    <section
      id="menu"
      className="bg-white border-t border-[#E5D5C0] py-12 lg:py-16"
    >
      <div id="menu-browser" className="scroll-mt-28 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top search & quick filter bar (Swiggy/Zomato style) */}
        <div className="pb-6 mb-8 border-b border-[#E5D5C0] flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#30251F]">
                Order Online &amp; Explore Menu
              </h2>
              <p className="text-[13px] text-[#704B35] mt-0.5 tabular-nums">
                {filteredItems.length} freshly photographed dishes · Prices exclusive of 5% GST
              </p>
            </div>

            <div className="relative w-full md:w-[340px]">
              <Search className="w-4 h-4 text-[#704B35]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search biryani, tikka, pizza, chai..."
                aria-label="Search dishes in menu"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F5EFE5]/70 border border-[#E5D5C0] rounded-lg text-[#30251F] placeholder:text-[#30251F]/45 focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
              />
            </div>
          </div>

          {/* Interactive quick filter controls */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {(['All', 'Veg', 'Non-Veg'] as DietaryFilter[]).map((opt) => {
              const active = dietary === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDietary(opt)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-[12.5px] font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] ${
                    active
                      ? 'bg-[#30251F] text-[#F5EFE5] border-[#30251F]'
                      : 'bg-[#F5EFE5]/60 text-[#30251F]/80 border-[#E5D5C0] hover:border-[#A77B55]'
                  }`}
                >
                  {opt === 'Veg' && <DietaryMark dietary="Veg" />}
                  {opt === 'Non-Veg' && <DietaryMark dietary="Non-Veg" />}
                  <span>{opt === 'All' ? 'All Dishes' : opt === 'Veg' ? 'Pure Veg' : 'Non-Veg'}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setBestsellerOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] ${
                bestsellerOnly
                  ? 'bg-[#704B35] text-white border-[#704B35]'
                  : 'bg-[#F5EFE5]/60 text-[#30251F]/80 border-[#E5D5C0] hover:border-[#A77B55]'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${bestsellerOnly ? 'fill-white' : 'text-[#A77B55]'}`} />
              <span>Bestsellers</span>
            </button>

            <button
              type="button"
              onClick={() => setSpicyOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] ${
                spicyOnly
                  ? 'bg-[#9B2C2C] text-white border-[#9B2C2C]'
                  : 'bg-[#F5EFE5]/60 text-[#30251F]/80 border-[#E5D5C0] hover:border-[#A77B55]'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Spicy</span>
            </button>
          </div>

          {/* Mobile horizontal category tabs */}
          <div
            role="tablist"
            aria-label="Menu categories"
            className="flex lg:hidden items-center gap-2 overflow-x-auto pt-1"
          >
            {MENU_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onSelectCategory(category)}
                  className={`px-3.5 py-2 text-[12.5px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#704B35] text-white'
                      : 'bg-[#F5EFE5] text-[#30251F]/80 hover:text-[#30251F]'
                  }`}
                >
                  {category} ({categoryCounts[category] ?? 0})
                </button>
              );
            })}
          </div>
        </div>

        {/* Classic Zomato/Swiggy 2-column menu layout: Sticky Category Rail + Dish Photo Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Desktop sticky category rail */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-28 pr-4 border-r border-[#E5D5C0]">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#704B35] px-3 mb-3">
              Categories
            </p>
            <nav aria-label="Menu category sidebar" className="flex flex-col gap-1">
              {MENU_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-[13.5px] rounded-lg transition-colors text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] ${
                      active
                        ? 'bg-[#F5EFE5] text-[#704B35] font-semibold'
                        : 'text-[#30251F]/80 hover:bg-[#F5EFE5]/60 hover:text-[#30251F]'
                    }`}
                  >
                    <span className="truncate">{category}</span>
                    <span className="text-[12px] tabular-nums opacity-70 ml-2">
                      {categoryCounts[category] ?? 0}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right dish cards column */}
          <div className="lg:col-span-9">
            {groupedItems.length === 0 ? (
              <div className="py-16 px-6 text-center bg-[#F5EFE5]/60 rounded-2xl border border-[#E5D5C0]">
                <UtensilsCrossed className="w-7 h-7 mx-auto mb-3 text-[#A77B55]" />
                <p className="font-serif text-xl text-[#30251F] mb-1.5">
                  No dishes match these filters
                </p>
                <p className="text-sm text-[#30251F]/70 mb-5">
                  Try clearing your search or toggling off one of the filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#704B35] rounded-md hover:bg-[#5B3C29] transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="space-y-12">
                {groupedItems.map(([category, items]) => (
                  <div key={category}>
                    <div className="flex items-baseline justify-between mb-5 pb-2.5 border-b border-[#30251F]/12">
                      <h3 className="font-serif text-2xl font-semibold text-[#30251F]">
                        {category}
                      </h3>
                      <span className="text-[12.5px] text-[#704B35] tabular-nums">
                        {items.length} {items.length === 1 ? 'item' : 'items'}
                      </span>
                    </div>

                    <div className="divide-y divide-[#E5D5C0]">
                      {items.map((item) => {
                        const qty = shortlist[item.id] ?? 0;
                        return (
                          <article
                            key={item.id}
                            className="py-6 first:pt-2 flex items-start justify-between gap-5 sm:gap-8"
                          >
                            {/* Dish Info (Left) */}
                            <div className="min-w-0 flex-1 pr-1">
                              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                <DietaryMark dietary={item.dietary} />
                                {item.bestseller && (
                                  <span className="text-[12px] font-semibold text-[#A77B55]">
                                    Bestseller
                                  </span>
                                )}
                                {item.signature && (
                                  <>
                                    {item.bestseller && (
                                      <span aria-hidden="true" className="text-[#E5D5C0]">
                                        ·
                                      </span>
                                    )}
                                    <span className="text-[12px] font-medium text-[#704B35]">
                                      Chef&apos;s Special
                                    </span>
                                  </>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => setPreviewDish(item)}
                                className="text-left group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] rounded-sm"
                              >
                                <h4 className="font-serif text-[19px] sm:text-[21px] font-semibold text-[#30251F] group-hover:text-[#704B35] transition-colors leading-snug">
                                  {item.name}
                                </h4>
                              </button>

                              <p className="text-[16px] font-semibold text-[#30251F] tabular-nums mt-1">
                                ₹{item.price}
                              </p>

                              {/* Swiggy/Zomato rating & metadata line */}
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12.5px] mt-1.5">
                                <span className="inline-flex items-center gap-1 font-semibold text-[#2E6F40] tabular-nums">
                                  <Star className="w-3.5 h-3.5 fill-[#2E6F40] stroke-[#2E6F40]" />
                                  {item.rating}
                                </span>
                                <span className="text-[#30251F]/55 tabular-nums">
                                  ({item.ratingCount} ratings)
                                </span>
                                <span aria-hidden="true" className="text-[#30251F]/30">
                                  ·
                                </span>
                                <span className="text-[#704B35]">{item.serves}</span>
                                {item.spiceLevel && (
                                  <>
                                    <span aria-hidden="true" className="text-[#30251F]/30">
                                      ·
                                    </span>
                                    <span className="text-[#704B35]">{item.spiceLevel}</span>
                                  </>
                                )}
                              </div>

                              <p className="text-[13.5px] leading-[1.6] text-[#30251F]/72 mt-2.5 max-w-[54ch]">
                                {item.description}
                              </p>

                              {/* One-tap pairing suggestions revealed once dish is added */}
                              {qty > 0 && (() => {
                                const pairings = getPairingsForDish(item, 3).filter(
                                  (p) => (shortlist[p.id] ?? 0) === 0
                                );
                                if (pairings.length === 0) return null;
                                return (
                                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                                    <span className="text-[11px] uppercase tracking-[0.1em] text-[#704B35] font-semibold mr-1">
                                      Pairs with:
                                    </span>
                                    {pairings.map((p) => (
                                      <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => onUpdateQty(p.id, 1)}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-medium bg-[#F5EFE5] hover:bg-[#E5D5C0] text-[#30251F] border border-[#D9C4AA] transition-colors cursor-pointer"
                                      >
                                        <span className="truncate max-w-[140px]">{p.name}</span>
                                        <span className="text-[#704B35] font-semibold tabular-nums">
                                          + ₹{p.price}
                                        </span>
                                      </button>
                                    ))}
                                  </div>
                                );
                              })()}
                            </div>

                            {/* Dish Photo + Overlapping ADD / Stepper button (Right) */}
                            <div className="relative w-[124px] sm:w-[152px] shrink-0 pb-5">
                              <button
                                type="button"
                                onClick={() => setPreviewDish(item)}
                                aria-label={`Inspect photo of ${item.name}`}
                                className="block w-full aspect-square rounded-xl overflow-hidden bg-[#E5D5C0] shadow-[0_8px_22px_-12px_rgba(48,37,31,0.28)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55]"
                              >
                                <ResilientImage
                                  src={toThumbPath(item.image)}
                                  srcSet={`${toThumbPath(item.image)} 400w, ${item.image} 1080w`}
                                  sizes="(max-width: 640px) 124px, 152px"
                                  alt={item.imageAlt}
                                  fallbackLabel={item.name}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                                />
                              </button>

                              {/* Classic Swiggy/Zomato floating ADD button */}
                              <div className="absolute left-1/2 -translate-x-1/2 bottom-1 w-[96px] sm:w-[112px]">
                                {qty === 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(item.id, 1)}
                                    aria-label={`Add ${item.name} to cart`}
                                    className="w-full py-2 text-[13px] font-bold tracking-wide text-[#704B35] bg-white hover:bg-[#F5EFE5] border border-[#D9C4AA] rounded-lg shadow-[0_6px_16px_-6px_rgba(48,37,31,0.28)] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55]"
                                  >
                                    ADD
                                  </button>
                                ) : (
                                  <div className="w-full flex items-center justify-between bg-[#704B35] text-white rounded-lg shadow-[0_6px_16px_-6px_rgba(48,37,31,0.35)] px-1.5 py-1.5">
                                    <button
                                      type="button"
                                      onClick={() => onUpdateQty(item.id, -1)}
                                      aria-label={`Remove one ${item.name}`}
                                      className="w-7 h-6 flex items-center justify-center rounded hover:bg-[#5B3C29] transition-colors cursor-pointer"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="text-[13px] font-bold tabular-nums">
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => onUpdateQty(item.id, 1)}
                                      aria-label={`Add one more ${item.name}`}
                                      className="w-7 h-6 flex items-center justify-center rounded hover:bg-[#5B3C29] transition-colors cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dish Photo Quick-View Modal */}
      {previewDish && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewDish.name}
          onClick={() => setPreviewDish(null)}
          className="fixed inset-0 z-50 bg-[#30251F]/70 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="relative aspect-[4/3] bg-[#E5D5C0]">
              <ResilientImage
                src={previewDish.image}
                alt={previewDish.imageAlt}
                fallbackLabel={previewDish.name}
                loading="eager"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setPreviewDish(null)}
                aria-label="Close dish preview"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-[#30251F] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-2 mb-2">
                <DietaryMark dietary={previewDish.dietary} />
                <span className="text-[12px] font-medium text-[#704B35]">
                  {previewDish.category} · {previewDish.prepTime} · {previewDish.serves}
                </span>
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#30251F] mb-1">
                {previewDish.name}
              </h3>
              <div className="flex items-center gap-2 text-[13px] mb-3">
                <span className="inline-flex items-center gap-1 font-semibold text-[#2E6F40] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#2E6F40] stroke-[#2E6F40]" />
                  {previewDish.rating}
                </span>
                <span className="text-[#30251F]/55 tabular-nums">
                  ({previewDish.ratingCount} ratings)
                </span>
              </div>
              <p className="text-[14px] leading-[1.65] text-[#30251F]/78 mb-5">
                {previewDish.description}
              </p>

              {/* One-tap pairings inside Dish Quick-View */}
              {(() => {
                const modalPairings = getPairingsForDish(previewDish, 3);
                if (modalPairings.length === 0) return null;
                return (
                  <div className="mb-5 pt-4 border-t border-[#E5D5C0]/80">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#704B35] font-semibold mb-2.5">
                      Pairs Best With
                    </p>
                    <div className="space-y-2">
                      {modalPairings.map((pair) => {
                        const pairQty = shortlist[pair.id] ?? 0;
                        return (
                          <div
                            key={pair.id}
                            className="flex items-center justify-between gap-3 p-2 rounded-xl bg-[#F5EFE5]/65 border border-[#E5D5C0]"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={toThumbPath(pair.image)}
                                alt={pair.name}
                                className="w-10 h-10 rounded-lg object-cover bg-[#E5D5C0] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-[12.5px] font-semibold text-[#30251F] truncate">
                                  {pair.name}
                                </p>
                                <p className="text-[11.5px] text-[#704B35] tabular-nums">
                                  ₹{pair.price}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(pair.id, pairQty > 0 ? -1 : 1)}
                              className={`px-3 py-1.5 rounded-lg text-[11.5px] font-semibold shrink-0 transition-colors cursor-pointer ${
                                pairQty > 0
                                  ? 'bg-[#2E6F40] text-white'
                                  : 'bg-white text-[#704B35] border border-[#D9C4AA] hover:bg-[#704B35] hover:text-white'
                              }`}
                            >
                              {pairQty > 0 ? `Added (${pairQty})` : '+ Add'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#E5D5C0]">
                <span className="font-serif text-2xl font-semibold text-[#30251F] tabular-nums">
                  ₹{previewDish.price}
                </span>
                {(shortlist[previewDish.id] ?? 0) === 0 ? (
                  <button
                    type="button"
                    onClick={() => onUpdateQty(previewDish.id, 1)}
                    className="px-7 py-2.5 text-sm font-semibold text-white bg-[#704B35] hover:bg-[#5B3C29] rounded-lg transition-colors cursor-pointer"
                  >
                    Add Item
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-3 bg-[#704B35] text-white rounded-lg px-2.5 py-2">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(previewDish.id, -1)}
                      aria-label={`Remove one ${previewDish.name}`}
                      className="w-7 h-6 flex items-center justify-center rounded hover:bg-[#5B3C29] cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-bold tabular-nums w-5 text-center">
                      {shortlist[previewDish.id]}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(previewDish.id, 1)}
                      aria-label={`Add one more ${previewDish.name}`}
                      className="w-7 h-6 flex items-center justify-center rounded hover:bg-[#5B3C29] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
