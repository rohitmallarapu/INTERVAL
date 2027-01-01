import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY_ITEMS, toThumbPath } from '../data/restaurantData';
import { ResilientImage } from './ResilientImage';

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % GALLERY_ITEMS.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex]);

  const activeItem = activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  return (
    <section id="gallery" className="bg-[#F5EFE5] py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs tracking-[0.14em] uppercase text-[#704B35] font-medium mb-3">
              Visual Journal
            </p>
            <h2 className="font-serif text-[clamp(2.1rem,3.6vw,3rem)] leading-[1.12] text-[#30251F] font-medium">
              Moments at the Table
            </h2>
          </div>
          <p className="text-[14.5px] text-[#30251F]/72 max-w-[40ch]">
            Select any photograph to view it closer across our dining rooms and kitchens.
          </p>
        </div>

        {/* Asymmetric editorial gallery grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group relative overflow-hidden rounded-xl bg-[#E5D5C0] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFE5] ${
                item.span
              } aspect-[4/3] ${item.span.includes('col-span-2') ? 'md:aspect-[16/9]' : ''}`}
            >
              <ResilientImage
                src={item.image}
                srcSet={`${toThumbPath(item.image)} 400w, ${item.image} 1080w`}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                alt={item.imageAlt}
                fallbackLabel={item.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#30251F]/75 via-[#30251F]/10 to-transparent opacity-85 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <p className="text-[11px] tracking-[0.1em] uppercase text-[#E5D5C0] mb-1">
                  {item.category}
                </p>
                <p className="font-serif text-lg sm:text-xl font-medium leading-snug">
                  {item.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox modal */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 bg-[#30251F]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-[#F5EFE5] rounded-2xl overflow-hidden shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close gallery view"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-[#F5EFE5]/90 text-[#30251F] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-[4/3] sm:aspect-[16/10] bg-[#E5D5C0]">
              <ResilientImage
                src={activeItem.image}
                alt={activeItem.imageAlt}
                fallbackLabel={activeItem.title}
                loading="eager"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)
                }
                aria-label="Previous photograph"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#F5EFE5]/90 text-[#30251F] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % GALLERY_ITEMS.length)}
                aria-label="Next photograph"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#F5EFE5]/90 text-[#30251F] flex items-center justify-center hover:bg-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11.5px] tracking-[0.1em] uppercase text-[#704B35] font-medium mb-0.5">
                  {activeItem.category}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl text-[#30251F] font-medium">
                  {activeItem.title}
                </h3>
                <p className="text-[13.5px] text-[#30251F]/75 mt-1">{activeItem.caption}</p>
              </div>
              <span className="text-xs text-[#704B35] tabular-nums shrink-0">
                {activeIndex + 1} / {GALLERY_ITEMS.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
