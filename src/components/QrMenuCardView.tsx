import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  MENU_ITEMS,
  RESTAURANT_INFO,
  toThumbPath,
  type MenuCategory,
  type MenuItem,
} from '../data/restaurantData';
import { ResilientImage } from './ResilientImage';

interface QrMenuCardViewProps {
  tableLabel: string | null;
  onExitQrView: () => void;
}

const CHAPTER_ORDER: {
  category: Exclude<MenuCategory, 'All'>;
  subtitle: string;
  chapterNo: string;
}[] = [
  { category: 'Hyderabadi Biryanis', subtitle: 'Copper Handi Dum Classics', chapterNo: 'I' },
  { category: 'Mandi', subtitle: 'Arabian-Style Slow-Cooked Platters', chapterNo: 'II' },
  { category: 'Kebabs & Starters', subtitle: 'Live Charcoal & Small Plates', chapterNo: 'III' },
  { category: 'Curries', subtitle: 'Rich Homestyle & Royal Gravies', chapterNo: 'IV' },
  { category: 'Rotis & Breads', subtitle: 'Fresh Clay-Oven & Hand-Tossed Breads', chapterNo: 'V' },
  { category: 'Global Plates', subtitle: 'Sourdough, Pasta & Fusion', chapterNo: 'VI' },
  { category: 'Beverages', subtitle: 'Chai, Cold Brew, Lassi & Coolers', chapterNo: 'VII' },
  { category: 'Desserts', subtitle: 'Traditional Mithai & Sweet Finales', chapterNo: 'VIII' },
];

const ITEMS_PER_BOOK_PAGE = 4;

type BookPage =
  | { kind: 'cover' }
  | {
      kind: 'chapter';
      category: Exclude<MenuCategory, 'All'>;
      subtitle: string;
      chapterNo: string;
      partLabel?: string;
      showPhoto: boolean;
      items: MenuItem[];
      pageNumber: number;
    }
  | { kind: 'back' };

function VegMark({ dietary }: { dietary: 'Veg' | 'Non-Veg' }) {
  const isVeg = dietary === 'Veg';
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[2px] border shrink-0 translate-y-[1px] ${
        isVeg ? 'border-[#2E6F40]' : 'border-[#9B2C2C]'
      }`}
    >
      {isVeg ? (
        <span className="w-1.5 h-1.5 rounded-full bg-[#2E6F40]" />
      ) : (
        <span className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-b-[5.5px] border-b-[#9B2C2C]" />
      )}
    </span>
  );
}

function ChapterPage({
  page,
  side,
}: {
  page: Extract<BookPage, { kind: 'chapter' }>;
  side: 'left' | 'right' | 'single';
}) {
  const featured = page.showPhoto ? page.items[0] : undefined;
  const shadowClass =
    side === 'left'
      ? 'lg:shadow-[inset_-18px_0_28px_-22px_rgba(48,37,31,0.28)]'
      : side === 'right'
        ? 'lg:shadow-[inset_18px_0_28px_-22px_rgba(48,37,31,0.28)]'
        : '';

  return (
    <div
      className={`relative bg-[#FCF8F1] text-[#30251F] px-6 sm:px-9 py-7 sm:py-8 flex flex-col justify-between min-h-[520px] sm:min-h-[580px] ${shadowClass}`}
    >
      {/* Subtle inner decorative frame */}
      <div className="pointer-events-none absolute inset-3 sm:inset-4 border border-[#D9C4AA]/75 rounded-sm" />

      <div className="relative z-10">
        {/* Chapter heading */}
        <div className="text-center mb-4">
          <p className="text-[10.5px] uppercase tracking-[0.26em] text-[#A77B55] font-medium mb-1">
            Chapter {page.chapterNo}
            {page.partLabel ? ` · ${page.partLabel}` : ''}
          </p>
          <h2 className="font-serif text-2xl sm:text-[26px] font-semibold text-[#30251F] leading-tight">
            {page.category}
          </h2>
          <p className="font-serif italic text-[13px] text-[#704B35] mt-0.5">{page.subtitle}</p>
          <div className="mt-2.5 flex items-center justify-center gap-2" aria-hidden="true">
            <span className="h-px w-10 bg-[#C69C6D]/70" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#A77B55]" />
            <span className="h-px w-10 bg-[#C69C6D]/70" />
          </div>
        </div>

        {/* Framed chapter photo on first page of each chapter */}
        {featured && (
          <div className="mb-4 mx-auto max-w-[240px] sm:max-w-[270px] rounded-xl overflow-hidden border border-[#D9C4AA] bg-[#E5D5C0] shadow-[0_8px_20px_-14px_rgba(48,37,31,0.35)] aspect-[16/9]">
            <ResilientImage
              src={toThumbPath(featured.image)}
              srcSet={`${toThumbPath(featured.image)} 400w, ${featured.image} 1080w`}
              sizes="270px"
              alt={featured.imageAlt}
              fallbackLabel={page.category}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Printed fine-dining menu entries with dotted leader lines */}
        <div className="space-y-3.5">
          {page.items.map((item) => (
            <div key={item.id}>
              <div className="flex items-baseline gap-2">
                <VegMark dietary={item.dietary} />
                <h3 className="font-serif text-[15px] sm:text-[16px] font-semibold text-[#30251F] leading-snug">
                  {item.name}
                </h3>
                <span
                  aria-hidden="true"
                  className="flex-1 min-w-[14px] border-b border-dotted border-[#C6A984] -translate-y-1"
                />
                <span className="font-serif text-[15px] font-semibold text-[#704B35] tabular-nums shrink-0">
                  ₹{item.price}
                </span>
              </div>
              <p className="text-[11.5px] sm:text-[12px] leading-[1.5] text-[#30251F]/72 mt-0.5 pl-5">
                {item.description}
              </p>
              <p className="text-[10.5px] tracking-wide text-[#A77B55] font-medium mt-0.5 pl-5">
                {item.serves}
                {item.spiceLevel ? ` · ${item.spiceLevel}` : ''}
                {item.bestseller ? ' · Bestseller' : ''}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Page footer */}
      <div className="relative z-10 mt-5 pt-3 flex items-center justify-between text-[11px] text-[#704B35]/80 font-serif">
        <span className="italic">{RESTAURANT_INFO.name}</span>
        <span className="tabular-nums tracking-widest">— {page.pageNumber} —</span>
      </div>
    </div>
  );
}

function CoverPage({
  tableLabel,
  onOpen,
}: {
  tableLabel: string | null;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative w-full bg-[#30251F] text-[#F5EFE5] px-7 sm:px-12 py-12 sm:py-14 min-h-[540px] sm:min-h-[600px] flex flex-col items-center justify-between text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C6D]"
    >
      {/* Embossed gold double border */}
      <div className="pointer-events-none absolute inset-3.5 sm:inset-5 border border-[#C69C6D]/60 rounded-sm" />
      <div className="pointer-events-none absolute inset-5 sm:inset-6.5 border border-[#C69C6D]/30 rounded-sm" />

      <div className="relative z-10 pt-2">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#E5D5C0]/80">
          {tableLabel ? tableLabel : 'Jubilee Hills · Hyderabad'}
        </p>
      </div>

      <div className="relative z-10 my-5 w-full">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#C69C6D] mb-4">
          The Dining Menu
        </p>
        <h1 className="mx-auto w-full max-w-[360px] bg-[#FCF8F1] rounded-2xl px-4 py-3 sm:px-6 sm:py-4 shadow-[0_14px_32px_-12px_rgba(0,0,0,0.45)] border border-[#C69C6D]/75">
          <img
            src={RESTAURANT_INFO.logo}
            alt="INTERVAL Restaurant — Dine, Relish, Repeat"
            className="w-full h-auto object-contain"
          />
        </h1>
        <div className="my-5 flex items-center justify-center gap-3" aria-hidden="true">
          <span className="h-px w-12 bg-[#C69C6D]/60" />
          <span className="w-2 h-2 rotate-45 border border-[#C69C6D]" />
          <span className="h-px w-12 bg-[#C69C6D]/60" />
        </div>
        <p className="font-serif italic text-[17px] sm:text-[19px] text-[#E5D5C0]">
          {RESTAURANT_INFO.tagline}
        </p>
        <p className="text-[12px] text-[#E5D5C0]/70 mt-3 max-w-xs mx-auto leading-relaxed">
          Biryanis · Mandi · Kebabs · Curries · Rotis · Global Plates · Drinks &amp; Mithai
        </p>
      </div>

      <div className="relative z-10 pb-1">
        <span className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#C69C6D]/70 bg-[#3B2E26] group-hover:bg-[#704B35] text-[13px] font-medium tracking-wide text-[#F5EFE5] transition-colors">
          <BookOpen className="w-4 h-4 text-[#E5D5C0]" />
          <span>Open Menu</span>
        </span>
      </div>
    </button>
  );
}

function BackCoverPage({ onReturnToCover }: { onReturnToCover: () => void }) {
  return (
    <div className="relative bg-[#30251F] text-[#F5EFE5] px-7 sm:px-10 py-14 min-h-[540px] sm:min-h-[600px] flex flex-col items-center justify-between text-center">
      <div className="pointer-events-none absolute inset-3.5 sm:inset-5 border border-[#C69C6D]/60 rounded-sm" />
      <div className="pointer-events-none absolute inset-5 sm:inset-6.5 border border-[#C69C6D]/30 rounded-sm" />

      <p className="relative z-10 text-[11px] uppercase tracking-[0.28em] text-[#C69C6D]">
        Est. Jubilee Hills
      </p>

      <div className="relative z-10 space-y-4 my-6 w-full">
        <div className="mx-auto w-full max-w-[300px] bg-[#FCF8F1] rounded-2xl px-4 py-3 shadow-[0_14px_32px_-12px_rgba(0,0,0,0.45)] border border-[#C69C6D]/75">
          <img
            src={RESTAURANT_INFO.logo}
            alt="INTERVAL Restaurant — Dine, Relish, Repeat"
            className="w-full h-auto object-contain"
          />
        </div>
        <div className="flex items-center justify-center gap-3" aria-hidden="true">
          <span className="h-px w-10 bg-[#C69C6D]/60" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#C69C6D]" />
          <span className="h-px w-10 bg-[#C69C6D]/60" />
        </div>
        <p className="font-serif italic text-[16px] text-[#E5D5C0]">
          Thank you for dining with us.
        </p>
        <div className="pt-3 space-y-1.5 text-[12.5px] text-[#E5D5C0]/80 leading-relaxed">
          <p>{RESTAURANT_INFO.addressLine1}</p>
          <p>{RESTAURANT_INFO.addressLine2}</p>
          <p className="tabular-nums pt-1">{RESTAURANT_INFO.hoursWeekday}</p>
          <p className="tabular-nums">{RESTAURANT_INFO.hoursWeekend}</p>
          <p className="pt-1 text-[#C69C6D] tabular-nums">{RESTAURANT_INFO.mobile}</p>
        </div>
        <p className="text-[11px] text-[#E5D5C0]/55 pt-2">
          All prices are in INR and exclusive of 5% GST.
        </p>
      </div>

      <button
        type="button"
        onClick={onReturnToCover}
        className="relative z-10 inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#C69C6D]/65 text-[12.5px] font-medium text-[#F5EFE5] hover:bg-[#704B35] transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Return to Cover</span>
      </button>
    </div>
  );
}

export function QrMenuCardView({ tableLabel, onExitQrView }: QrMenuCardViewProps) {
  const { pages, bookmarks } = useMemo(() => {
    const built: BookPage[] = [{ kind: 'cover' }];
    const marks: { label: string; pageIndex: number }[] = [{ label: 'Cover', pageIndex: 0 }];
    let pageNo = 1;

    for (const ch of CHAPTER_ORDER) {
      const catItems = MENU_ITEMS.filter((item) => item.category === ch.category);
      if (catItems.length === 0) continue;

      const totalParts = Math.ceil(catItems.length / ITEMS_PER_BOOK_PAGE);
      const shortName =
        ch.category === 'Hyderabadi Biryanis'
          ? 'Biryanis'
          : ch.category === 'Kebabs & Starters'
            ? 'Kebabs'
            : ch.category === 'Rotis & Breads'
              ? 'Rotis'
              : ch.category === 'Global Plates'
                ? 'Global'
                : ch.category === 'Beverages'
                  ? 'Drinks'
                  : ch.category;

      marks.push({ label: shortName, pageIndex: built.length });

      for (let part = 0; part < totalParts; part++) {
        const partItems = catItems.slice(
          part * ITEMS_PER_BOOK_PAGE,
          (part + 1) * ITEMS_PER_BOOK_PAGE
        );
        const firstImageOfChapter = catItems[0]?.image;
        const distinctContinuationPhoto =
          part > 0 && partItems[0]?.image !== firstImageOfChapter;

        built.push({
          kind: 'chapter',
          category: ch.category,
          subtitle: ch.subtitle,
          chapterNo: ch.chapterNo,
          partLabel: totalParts > 1 ? `Page ${part + 1} of ${totalParts}` : undefined,
          showPhoto: part === 0 || distinctContinuationPhoto,
          items: partItems,
          pageNumber: pageNo++,
        });
      }
    }

    marks.push({ label: 'Info', pageIndex: built.length });
    built.push({ kind: 'back' });

    return { pages: built, bookmarks: marks };
  }, []);

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );
  const [pageIndex, setPageIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!isDesktop) return;
    setPageIndex((curr) => {
      if (curr === 0 || curr === pages.length - 1) return curr;
      return curr % 2 === 1 ? curr : curr - 1;
    });
  }, [isDesktop, pages.length]);

  const goNext = () => {
    setPageIndex((curr) => {
      if (curr >= pages.length - 1) return curr;
      if (!isDesktop) return curr + 1;
      if (curr === 0) return 1;
      return Math.min(curr + 2, pages.length - 1);
    });
  };

  const goPrev = () => {
    setPageIndex((curr) => {
      if (curr <= 0) return curr;
      if (!isDesktop) return curr - 1;
      if (curr === pages.length - 1) {
        const lastChapterIdx = pages.length - 2;
        return lastChapterIdx % 2 === 1 ? lastChapterIdx : lastChapterIdx - 1;
      }
      if (curr <= 1) return 0;
      return Math.max(curr - 2, 1);
    });
  };

  const jumpToPage = (target: number) => {
    if (!isDesktop || target === 0 || target === pages.length - 1) {
      setPageIndex(target);
      return;
    }
    setPageIndex(target % 2 === 1 ? target : target - 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx < -45) goNext();
    if (dx > 45) goPrev();
  };

  const currentPage = pages[pageIndex];
  const isSpread =
    isDesktop && currentPage.kind === 'chapter' && pageIndex + 1 < pages.length - 1;
  const rightPage = isSpread ? pages[pageIndex + 1] : null;
  const atStart = pageIndex === 0;
  const atEnd = pageIndex === pages.length - 1;

  const isBookmarkActive = (targetIdx: number, nextMarkIdx: number | null) => {
    if (targetIdx === 0) return pageIndex === 0;
    if (targetIdx === pages.length - 1) return pageIndex === pages.length - 1;
    const upper = nextMarkIdx ?? pages.length - 1;
    if (pageIndex >= targetIdx && pageIndex < upper) return true;
    if (isSpread && pageIndex + 1 >= targetIdx && pageIndex + 1 < upper) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-[#E5D5C0] paper-grain flex flex-col items-center justify-between px-3 sm:px-6 py-4 sm:py-6 select-none">
      {/* Minimal quiet bar outside the book */}
      <div className="w-full max-w-5xl flex items-center justify-between gap-3 mb-3 sm:mb-4">
        <button
          type="button"
          onClick={onExitQrView}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium text-[#30251F]/80 hover:text-[#30251F] hover:bg-[#F5EFE5]/70 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Website</span>
        </button>

        <span className="text-[11.5px] font-medium tracking-[0.14em] uppercase text-[#704B35]">
          {tableLabel ? `${tableLabel} · Menu Book` : 'Digital Menu Book'}
        </span>
      </div>

      {/* Main Book Container with side flip controls */}
      <div className="w-full max-w-5xl flex-1 flex items-center justify-center gap-2 sm:gap-4 my-auto">
        <button
          type="button"
          onClick={goPrev}
          disabled={atStart}
          aria-label="Previous page"
          className={`hidden sm:flex w-11 h-11 shrink-0 rounded-full items-center justify-center border transition-colors ${
            atStart
              ? 'border-[#704B35]/15 text-[#704B35]/25 cursor-not-allowed'
              : 'border-[#704B35]/35 bg-[#F5EFE5]/90 text-[#30251F] hover:bg-[#30251F] hover:text-[#F5EFE5] cursor-pointer shadow-sm'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`relative w-full transition-all duration-300 ${
            isSpread ? 'max-w-[920px]' : 'max-w-[460px]'
          }`}
        >
          {/* Hardcover outer book stack shadow */}
          <div className="rounded-xl p-1.5 sm:p-2 bg-[#231A15] shadow-[0_28px_60px_-20px_rgba(48,37,31,0.58),0_4px_14px_rgba(48,37,31,0.22)]">
            <div
              key={`${pageIndex}-${isSpread ? 'spread' : 'single'}`}
              className={`rounded-lg overflow-hidden animate-fade-up ${
                isSpread ? 'grid grid-cols-2' : 'block'
              }`}
              style={{ animationDuration: '0.32s' }}
            >
              {currentPage.kind === 'cover' && (
                <CoverPage tableLabel={tableLabel} onOpen={goNext} />
              )}

              {currentPage.kind === 'chapter' && (
                <ChapterPage
                  page={currentPage}
                  side={isSpread ? 'left' : 'single'}
                />
              )}

              {rightPage && rightPage.kind === 'chapter' && (
                <ChapterPage page={rightPage} side="right" />
              )}

              {currentPage.kind === 'back' && (
                <BackCoverPage onReturnToCover={() => setPageIndex(0)} />
              )}
            </div>
          </div>

          {/* Center book spine divider on desktop open spreads */}
          {isSpread && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-2 bottom-2 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-r from-[#30251F]/25 via-[#30251F]/45 to-[#30251F]/25"
            />
          )}
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={atEnd}
          aria-label="Next page"
          className={`hidden sm:flex w-11 h-11 shrink-0 rounded-full items-center justify-center border transition-colors ${
            atEnd
              ? 'border-[#704B35]/15 text-[#704B35]/25 cursor-not-allowed'
              : 'border-[#704B35]/35 bg-[#F5EFE5]/90 text-[#30251F] hover:bg-[#30251F] hover:text-[#F5EFE5] cursor-pointer shadow-sm'
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile Prev / Next buttons + Ribbon bookmark tabs */}
      <div className="w-full max-w-4xl mt-4 space-y-3">
        <div className="flex sm:hidden items-center justify-between gap-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={atStart}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-[13px] font-medium border transition-colors ${
              atStart
                ? 'border-[#704B35]/15 text-[#704B35]/35 bg-[#F5EFE5]/40'
                : 'border-[#704B35]/30 text-[#30251F] bg-[#F5EFE5] active:bg-[#30251F] active:text-white'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev Page</span>
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={atEnd}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-[13px] font-medium border transition-colors ${
              atEnd
                ? 'border-[#704B35]/15 text-[#704B35]/35 bg-[#F5EFE5]/40'
                : 'border-[#704B35]/30 text-[#30251F] bg-[#F5EFE5] active:bg-[#30251F] active:text-white'
            }`}
          >
            <span>Next Page</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Quiet chapter bookmark jump strip */}
        <div className="flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto pb-1">
          {bookmarks.map((bm, i) => {
            const nextMark = bookmarks[i + 1]?.pageIndex ?? null;
            const active = isBookmarkActive(bm.pageIndex, nextMark);
            return (
              <button
                key={bm.label}
                type="button"
                onClick={() => jumpToPage(bm.pageIndex)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#30251F] text-[#F5EFE5]'
                    : 'bg-[#F5EFE5]/70 text-[#704B35] hover:bg-[#F5EFE5]'
                }`}
              >
                {bm.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
