import { ArrowRight, Clock, MapPin, Star } from 'lucide-react';
import { CATEGORY_STRIP, IMAGES, RESTAURANT_INFO, toThumbPath, type MenuCategory } from '../data/restaurantData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  selectedCategory: MenuCategory;
  onSelectCategory: (category: MenuCategory) => void;
}

export function HeroSection({ selectedCategory, onSelectCategory }: HeroSectionProps) {
  const handlePickCategory = (label: string) => {
    onSelectCategory(label as MenuCategory);
    const el = document.getElementById('menu-browser');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="home" className="bg-[#F5EFE5] paper-grain">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-12 lg:pt-8 lg:pb-14">
        {/* Zomato Dining inspired 3-photo editorial collage banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mb-7 rounded-2xl overflow-hidden">
          <div className="lg:col-span-7 relative h-[260px] sm:h-[340px] lg:h-[380px] bg-[#E5D5C0] overflow-hidden rounded-xl lg:rounded-none">
            <ResilientImage
              src={IMAGES.heroBiryani}
              alt="Authentic Hyderabadi Dum Biryani in copper handi at INTERVAL"
              fallbackLabel="Hyderabadi Dum Biryani"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#30251F]/70 via-[#30251F]/25 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#E5D5C0] mb-0.5">
                  Signature Copper Handi
                </p>
                <p className="font-serif text-xl sm:text-2xl font-medium">
                  Where Flavours Meet Moments.
                </p>
              </div>
            </div>
          </div>

          <div className="hidden lg:grid lg:col-span-5 grid-rows-2 gap-3 h-[380px]">
            <div className="relative bg-[#E5D5C0] overflow-hidden">
              <ResilientImage
                src={IMAGES.interior}
                alt="Sunlit arched dining salon inside INTERVAL Hyderabad"
                fallbackLabel="INTERVAL Dining Room"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative bg-[#E5D5C0] overflow-hidden">
                <ResilientImage
                  src={IMAGES.kebabs}
                  alt="Charcoal grilled tandoori kebab platter"
                  fallbackLabel="Tandoori Kebabs"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
                />
              </div>
              <div className="relative bg-[#E5D5C0] overflow-hidden">
                <ResilientImage
                  src={IMAGES.pizza}
                  alt="Wood-fired burrata margherita pizza"
                  fallbackLabel="Wood-Fired Pizza"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Zomato / Swiggy style restaurant identity header card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-[0_14px_40px_-24px_rgba(48,37,31,0.22)] flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#704B35] font-medium mb-1.5">
              <span>Multi-Cuisine</span>
              <span aria-hidden="true">·</span>
              <span>Hyderabadi</span>
              <span aria-hidden="true">·</span>
              <span>Tandoor</span>
              <span aria-hidden="true">·</span>
              <span>Global Plates</span>
            </div>

            <h1 className="leading-none -ml-2 mb-2">
              <img
                src={RESTAURANT_INFO.logo}
                alt="INTERVAL Restaurant — Dine, Relish, Repeat"
                className="h-36 sm:h-44 lg:h-52 w-auto max-w-full object-contain"
              />
            </h1>
            <p className="text-[14.5px] sm:text-[15px] text-[#30251F]/78 mt-1.5 max-w-2xl">
              Discover authentic Hyderabadi dum biryanis, smoky kebabs, and contemporary global
              plates — freshly prepared to make every moment special.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#30251F]/75">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#A77B55]" />
                <span>Road No. 36, Jubilee Hills, Hyderabad</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#A77B55]" />
                <span>Open Daily · {RESTAURANT_INFO.prepRange} prep</span>
              </span>
              <span className="tabular-nums font-medium text-[#704B35]">
                {RESTAURANT_INFO.costForTwo}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 shrink-0">
            {/* Compact Dining Rating block */}
            <div className="flex items-center gap-3 bg-[#F5EFE5] px-4 py-2.5 rounded-xl border border-[#E5D5C0]">
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-[#2E6F40] text-white rounded-md text-sm font-semibold tabular-nums">
                <span>{RESTAURANT_INFO.rating}</span>
                <Star className="w-3.5 h-3.5 fill-white stroke-white" />
              </div>
              <div className="text-left leading-tight">
                <p className="text-[12.5px] font-medium text-[#30251F] whitespace-nowrap">
                  {RESTAURANT_INFO.ratingCount}
                </p>
                <p className="text-[11px] text-[#704B35] whitespace-nowrap">
                  Dine-In &amp; Takeaway
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <a
                href="#menu"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-[13px] font-medium text-white bg-[#704B35] hover:bg-[#5B3C29] transition-colors rounded-md whitespace-nowrap"
              >
                <span>Order Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="#reservations"
                className="inline-flex items-center px-5 py-2.5 text-[13px] font-medium text-[#30251F] border border-[#704B35]/35 hover:border-[#704B35] hover:bg-[#E5D5C0]/40 transition-colors rounded-md whitespace-nowrap"
              >
                Book Table
              </a>
            </div>
          </div>
        </div>

        {/* Swiggy-inspired circular "What's on your mind?" quick category carousel */}
        <div>
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#30251F]">
              What&apos;s on your mind?
            </h2>
            <span className="text-[12.5px] text-[#704B35]">Tap to jump to a cuisine</span>
          </div>

          <div className="flex items-start gap-5 sm:gap-7 overflow-x-auto pb-2">
            {CATEGORY_STRIP.map((cat) => {
              const isSelected = selectedCategory === cat.label;
              return (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => handlePickCategory(cat.label)}
                  className="group flex flex-col items-center gap-2.5 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] rounded-xl p-1"
                >
                  <div
                    className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-[#E5D5C0] transition-all duration-200 ${
                      isSelected
                        ? 'ring-[3px] ring-[#704B35] ring-offset-2 ring-offset-[#F5EFE5]'
                        : 'ring-1 ring-[#E5D5C0] group-hover:ring-[#A77B55]'
                    }`}
                  >
                    <ResilientImage
                      src={toThumbPath(cat.image)}
                      alt={cat.shortLabel}
                      fallbackLabel={cat.shortLabel}
                      width={96}
                      height={96}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <span
                    className={`text-[13px] font-medium whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'text-[#704B35] font-semibold'
                        : 'text-[#30251F]/80 group-hover:text-[#30251F]'
                    }`}
                  >
                    {cat.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
