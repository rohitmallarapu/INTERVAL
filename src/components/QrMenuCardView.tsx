import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Flame,
  MapPin,
  Minus,
  Plus,
  Search,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  RESTAURANT_INFO,
  toThumbPath,
  type DietaryFilter,
  type MenuCategory,
} from '../data/restaurantData';
import { ResilientImage } from './ResilientImage';

interface QrMenuCardViewProps {
  tableLabel: string | null;
  shortlist: Record<string, number>;
  onUpdateQty: (id: string, delta: number) => void;
  onExitQrView: () => void;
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

export function QrMenuCardView({
  tableLabel,
  shortlist,
  onUpdateQty,
  onExitQrView,
}: QrMenuCardViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('All');
  const [dietary, setDietary] = useState<DietaryFilter>('All');
  const [bestsellerOnly, setBestsellerOnly] = useState(false);
  const [spicyOnly, setSpicyOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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
    const map = new Map<string, typeof MENU_ITEMS>();
    for (const item of filteredItems) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [filteredItems]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setDietary('All');
    setBestsellerOnly(false);
    setSpicyOnly(false);
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[#F5EFE5] paper-grain px-3 sm:px-6 py-4 sm:py-8 pb-28">
      {/* Attractive standalone digital menu card */}
      <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#D9C4AA] shadow-[0_26px_70px_-28px_rgba(48,37,31,0.32)] overflow-hidden">
        {/* Decorative Menu Card Header */}
        <header className="relative bg-[#30251F] text-[#F5EFE5] px-5 sm:px-8 pt-6 pb-7">
          <div className="flex items-center justify-between gap-3 mb-5">
            <button
              type="button"
              onClick={onExitQrView}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#E5D5C0] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Full Website</span>
            </button>

            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#704B35] text-[#F5EFE5] text-[11.5px] font-semibold tracking-wide">
              {tableLabel || 'Digital Menu'}
            </span>
          </div>

          <div className="text-center">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#E5D5C0]/80 mb-1.5">
              Welcome to
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl tracking-[0.14em] font-semibold text-white leading-none">
              {RESTAURANT_INFO.name}
            </h1>
            <p className="font-serif italic text-[14.5px] text-[#E5D5C0] mt-2">
              {RESTAURANT_INFO.tagline}
            </p>
            <div className="mt-4 pt-4 border-t border-[#F5EFE5]/15 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12px] text-[#E5D5C0]/85">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#A77B55]" />
                Jubilee Hills, Hyderabad
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#A77B55]" />
                10:00 AM – 11:00 PM
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-white tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#E5D5C0] stroke-[#E5D5C0]" />
                {RESTAURANT_INFO.rating}
              </span>
            </div>
          </div>
        </header>

        {/* Gold hairline divider */}
        <div className="h-1 bg-gradient-to-r from-[#704B35] via-[#C69C6D] to-[#704B35]" />

        {/* Sticky compact search & category strip */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E5D5C0] px-4 sm:px-7 py-3.5 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#704B35]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes, biryani, kebabs, drinks..."
              aria-label="Search menu card"
              className="w-full pl-10 pr-4 py-2 text-sm bg-[#F5EFE5]/70 border border-[#E5D5C0] rounded-xl text-[#30251F] placeholder:text-[#30251F]/45 focus:outline-none focus:bg-white focus:border-[#A77B55] focus:ring-2 focus:ring-[#A77B55]/20"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
            {(['All', 'Veg', 'Non-Veg'] as DietaryFilter[]).map((opt) => {
              const active = dietary === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDietary(opt)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#30251F] text-[#F5EFE5] border-[#30251F]'
                      : 'bg-[#F5EFE5]/60 text-[#30251F]/80 border-[#E5D5C0] hover:border-[#A77B55]'
                  }`}
                >
                  {opt === 'Veg' && <DietaryMark dietary="Veg" />}
                  {opt === 'Non-Veg' && <DietaryMark dietary="Non-Veg" />}
                  <span>{opt === 'All' ? 'All' : opt === 'Veg' ? 'Pure Veg' : 'Non-Veg'}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setBestsellerOnly((v) => !v)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                bestsellerOnly
                  ? 'bg-[#704B35] text-white border-[#704B35]'
                  : 'bg-[#F5EFE5]/60 text-[#30251F]/80 border-[#E5D5C0] hover:border-[#A77B55]'
              }`}
            >
              <Star className={`w-3 h-3 ${bestsellerOnly ? 'fill-white' : 'text-[#A77B55]'}`} />
              <span>Bestsellers</span>
            </button>

            <button
              type="button"
              onClick={() => setSpicyOnly((v) => !v)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                spicyOnly
                  ? 'bg-[#9B2C2C] text-white border-[#9B2C2C]'
                  : 'bg-[#F5EFE5]/60 text-[#30251F]/80 border-[#E5D5C0] hover:border-[#A77B55]'
              }`}
            >
              <Flame className="w-3 h-3" />
              <span>Spicy</span>
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Menu card categories"
            className="flex items-center gap-1.5 overflow-x-auto"
          >
            {MENU_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1.5 text-[12px] font-medium rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#704B35] text-white'
                      : 'bg-[#F5EFE5] text-[#30251F]/75 hover:text-[#30251F]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Menu Card Body */}
        <div className="px-4 sm:px-7 py-6 sm:py-8">
          {groupedItems.length === 0 ? (
            <div className="py-12 px-5 text-center bg-[#F5EFE5]/60 rounded-2xl border border-[#E5D5C0]">
              <UtensilsCrossed className="w-7 h-7 mx-auto mb-3 text-[#A77B55]" />
              <p className="font-serif text-xl text-[#30251F] mb-1">No matching items</p>
              <p className="text-[13.5px] text-[#30251F]/70 mb-4">
                Clear your search or filters to see the full menu card.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2 text-sm font-medium text-white bg-[#704B35] rounded-lg hover:bg-[#5B3C29] transition-colors cursor-pointer"
              >
                Show All Items
              </button>
            </div>
          ) : (
            <div className="space-y-9">
              {groupedItems.map(([category, items]) => (
                <section key={category}>
                  <div className="flex items-center gap-3 mb-4">
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#30251F] whitespace-nowrap">
                      {category}
                    </h2>
                    <div className="h-px flex-1 bg-[#E5D5C0]" aria-hidden="true" />
                    <span className="text-[11.5px] text-[#704B35] font-medium tabular-nums shrink-0">
                      {items.length}
                    </span>
                  </div>

                  <div className="divide-y divide-[#F0E6D8]">
                    {items.map((item) => {
                      const qty = shortlist[item.id] ?? 0;
                      return (
                        <div
                          key={item.id}
                          className="py-4 first:pt-1 flex items-start justify-between gap-4"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <DietaryMark dietary={item.dietary} />
                              {item.bestseller && (
                                <span className="text-[11px] font-semibold text-[#A77B55] uppercase tracking-wide">
                                  Bestseller
                                </span>
                              )}
                              {item.signature && (
                                <span className="text-[11px] font-medium text-[#704B35]">
                                  Chef&apos;s Special
                                </span>
                              )}
                            </div>

                            <h3 className="font-serif text-[17.5px] sm:text-[19px] font-semibold text-[#30251F] leading-snug">
                              {item.name}
                            </h3>

                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[13px]">
                              <span className="font-bold text-[#30251F] tabular-nums">
                                ₹{item.price}
                              </span>
                              <span aria-hidden="true" className="text-[#30251F]/25">
                                ·
                              </span>
                              <span className="inline-flex items-center gap-0.5 font-semibold text-[#2E6F40] tabular-nums text-[12px]">
                                <Star className="w-3 h-3 fill-[#2E6F40] stroke-[#2E6F40]" />
                                {item.rating}
                              </span>
                              <span className="text-[#704B35] text-[12px]">{item.serves}</span>
                              {item.spiceLevel && (
                                <span className="text-[#704B35] text-[12px]">
                                  · {item.spiceLevel}
                                </span>
                              )}
                            </div>

                            <p className="text-[12.5px] sm:text-[13px] leading-[1.55] text-[#30251F]/70 mt-1.5 line-clamp-2">
                              {item.description}
                            </p>
                          </div>

                          {/* Thumbnail + Swiggy/Zomato style ADD control */}
                          <div className="relative w-[104px] sm:w-[116px] shrink-0 pb-4">
                            <div className="w-full aspect-square rounded-2xl overflow-hidden bg-[#E5D5C0] border border-[#E5D5C0]">
                              <ResilientImage
                                src={toThumbPath(item.image)}
                                srcSet={`${toThumbPath(item.image)} 400w, ${item.image} 1080w`}
                                sizes="116px"
                                alt={item.imageAlt}
                                fallbackLabel={item.name}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[86px] sm:w-[96px]">
                              {qty === 0 ? (
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.id, 1)}
                                  aria-label={`Add ${item.name} to cart`}
                                  className="w-full py-1.5 text-[12.5px] font-bold tracking-wide text-[#2E6F40] bg-white hover:bg-[#F5EFE5] border border-[#C8DBC9] rounded-lg shadow-[0_6px_14px_-6px_rgba(48,37,31,0.3)] transition-colors cursor-pointer"
                                >
                                  ADD
                                </button>
                              ) : (
                                <div className="w-full flex items-center justify-between bg-[#2E6F40] text-white rounded-lg shadow-[0_6px_14px_-6px_rgba(30,66,40,0.45)] px-1 py-1">
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(item.id, -1)}
                                    aria-label={`Remove one ${item.name}`}
                                    className="w-6 h-5 flex items-center justify-center rounded hover:bg-[#245A33] cursor-pointer"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="text-[12.5px] font-bold tabular-nums">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(item.id, 1)}
                                    aria-label={`Add one more ${item.name}`}
                                    className="w-6 h-5 flex items-center justify-center rounded hover:bg-[#245A33] cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Subtle menu card footer note */}
          <div className="mt-10 pt-5 border-t border-[#E5D5C0] text-center text-[11.5px] text-[#704B35] space-y-1">
            <p className="font-medium">Prices exclusive of 5% GST · Takeaway &amp; Online UPI accepted</p>
            <p className="text-[#30251F]/60">
              {RESTAURANT_INFO.addressLine1} · {RESTAURANT_INFO.mobile}
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
