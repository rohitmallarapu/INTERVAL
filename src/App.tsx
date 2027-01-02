import { useState, useEffect, useMemo } from 'react';
import { ArrowRight, Mail, ShoppingBag } from 'lucide-react';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { MenuSection } from './components/MenuSection';
import { FeastBuilderSection } from './components/FeastBuilderSection';
import { QrMenuSection } from './components/QrMenuSection';
import { QrMenuCardView } from './components/QrMenuCardView';
import { GallerySection } from './components/GallerySection';
import { ReservationSection } from './components/ReservationSection';
import { ContactFooter } from './components/ContactFooter';
import { TableListDrawer } from './components/TableListDrawer';
import { AuthPage } from './components/AuthPage';
import { LogoIntroLoader, type IntroPhase } from './components/LogoIntroLoader';
import {
  MENU_ITEMS,
  RESTAURANT_INFO,
  toThumbPath,
  type MenuCategory,
} from './data/restaurantData';

const SHORTLIST_KEY = 'interval_table_list_v1';

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 2.5C6.75 2.5 2.5 6.7 2.5 11.9c0 1.85.54 3.57 1.47 5.02L2.5 21.5l4.75-1.44A9.53 9.53 0 0 0 12 21.3c5.25 0 9.5-4.2 9.5-9.4S17.25 2.5 12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9.15 7.95c-.22-.48-.44-.49-.65-.5h-.55c-.2 0-.5.08-.76.36-.26.28-.99.97-.99 2.36 0 1.4 1.01 2.75 1.15 2.94.14.19 1.95 3.12 4.82 4.25 2.38.94 2.86.75 3.38.7.52-.05 1.67-.68 1.9-1.34.23-.66.23-1.22.16-1.34-.07-.12-.26-.19-.55-.33-.29-.14-1.69-.83-1.95-.92-.26-.1-.45-.14-.64.14-.19.28-.74.92-.9 1.11-.17.19-.33.21-.62.07-.29-.14-1.21-.44-2.3-1.42-.85-.76-1.42-1.69-1.59-1.97-.17-.28-.02-.43.13-.57.13-.13.29-.33.43-.5.14-.17.19-.28.29-.47.1-.19.05-.36-.02-.5-.07-.14-.62-1.54-.88-2.1Z"
        fill="currentColor"
      />
    </svg>
  );
}

function formatTableParam(raw: string | null): string | null {
  if (!raw) return null;
  return raw
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function RestaurantShell() {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('All');
  const [showAuth, setShowAuth] = useState(false);
  const [qrView, setQrView] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('view') === 'menu';
  });
  const [qrTable, setQrTable] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return formatTableParam(new URLSearchParams(window.location.search).get('table'));
  });
  const [shortlist, setShortlist] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(SHORTLIST_KEY);
      return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [preOrderSignal, setPreOrderSignal] = useState(0);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('view') !== 'menu';
  });
  const [introPhase, setIntroPhase] = useState<IntroPhase>(() => {
    if (typeof window === 'undefined') return 'done';
    return new URLSearchParams(window.location.search).get('view') !== 'menu' ? 'enter' : 'done';
  });

  useEffect(() => {
    try {
      localStorage.setItem(SHORTLIST_KEY, JSON.stringify(shortlist));
    } catch {
      // ignore storage errors
    }
  }, [shortlist]);

  const handleUpdateQty = (id: string, delta: number) => {
    setShortlist((prev) => {
      const nextQty = (prev[id] ?? 0) + delta;
      const copy = { ...prev };
      if (nextQty <= 0) {
        delete copy[id];
      } else {
        copy[id] = nextQty;
      }
      return copy;
    });
  };

  const handleClear = () => {
    setShortlist({});
  };

  const handleAddBundle = (bundle: Record<string, number>, scrollToReservations = false) => {
    setShortlist((prev) => {
      const next = { ...prev };
      for (const [id, qty] of Object.entries(bundle)) {
        if (qty > 0) {
          next[id] = (next[id] ?? 0) + qty;
        }
      }
      return next;
    });
    if (scrollToReservations) {
      setPreOrderSignal((n) => n + 1);
      window.setTimeout(() => {
        document.getElementById('reservations')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const { shortlistCount, shortlistSubtotal, cartThumbs } = useMemo(() => {
    let count = 0;
    let total = 0;
    const thumbs: { id: string; src: string; alt: string }[] = [];
    for (const [id, qty] of Object.entries(shortlist)) {
      if (qty > 0) {
        const dish = MENU_ITEMS.find((m) => m.id === id);
        if (dish) {
          count += qty;
          total += dish.price * qty;
          if (thumbs.length < 3) {
            thumbs.push({ id: dish.id, src: toThumbPath(dish.image), alt: dish.name });
          }
        }
      }
    }
    return { shortlistCount: count, shortlistSubtotal: total, cartThumbs: thumbs };
  }, [shortlist]);

  const hasCartItems = shortlistCount > 0;
  const whatsappHref = `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
    'Hello INTERVAL, I would like to get in touch regarding your restaurant.'
  )}`;
  const mailHref = `mailto:${RESTAURANT_INFO.email}?subject=${encodeURIComponent(
    'Inquiry for INTERVAL Restaurant'
  )}`;

  const openQrMenuCard = (tableLabel: string) => {
    setQrTable(tableLabel);
    setQrView(true);
    try {
      const slug = tableLabel.toLowerCase().replace(/\s+/g, '-');
      window.history.replaceState({}, '', `${window.location.pathname}?view=menu&table=${encodeURIComponent(slug)}`);
    } catch {
      // ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitQrMenuCard = () => {
    setQrView(false);
    try {
      window.history.replaceState({}, '', window.location.pathname);
    } catch {
      // ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (showAuth) {
    return (
      <AuthPage
        onBack={() => {
          setShowAuth(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F5EFE5] text-[#30251F] flex flex-col">
      {qrView ? (
        <QrMenuCardView tableLabel={qrTable} onExitQrView={exitQrMenuCard} />
      ) : (
        <>
          {showIntro && (
            <LogoIntroLoader
              onPhaseChange={setIntroPhase}
              onComplete={() => {
                setIntroPhase('done');
                setShowIntro(false);
              }}
            />
          )}

          <a
            href="#menu"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#30251F] focus:text-[#F5EFE5] focus:rounded-md"
          >
            Skip to menu
          </a>

          <div
            className={`flex flex-col flex-1 transition-[transform,opacity] duration-[820ms] ease-[cubic-bezier(0.22,1,0.36,1)] origin-top ${
              showIntro && introPhase === 'enter'
                ? 'scale-[1.03] opacity-90'
                : 'scale-100 opacity-100'
            }`}
          >
            <Navbar
              shortlistCount={shortlistCount}
              onOpenShortlist={() => setDrawerOpen(true)}
              hideLogo={showIntro && introPhase !== 'done'}
              onOpenAuth={() => {
                setShowAuth(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            <main className={`flex-1 ${hasCartItems ? 'pb-24 sm:pb-24' : ''}`}>
              <HeroSection
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />
              <MenuSection
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                shortlist={shortlist}
                onUpdateQty={handleUpdateQty}
              />
              <FeastBuilderSection onAddBundle={handleAddBundle} />
              <AboutSection />
              <QrMenuSection onPreviewMenuCard={openQrMenuCard} />
              <GallerySection />
              <ReservationSection
                shortlist={shortlist}
                onUpdateQty={handleUpdateQty}
                preOrderSignal={preOrderSignal}
              />
              <ContactFooter />
            </main>
          </div>

          {/* Swiggy / Zomato style floating bottom Cart Bar */}
          {hasCartItems && !drawerOpen && (
            <div className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+12px)] sm:bottom-5 inset-x-0 z-30 px-3 sm:px-5 pointer-events-none print:hidden">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={`View cart with ${shortlistCount} ${shortlistCount === 1 ? 'item' : 'items'}, subtotal ₹${shortlistSubtotal}`}
                className="pointer-events-auto max-w-xl w-full mx-auto bg-[#2E6F40] hover:bg-[#245A33] text-white rounded-2xl px-4 sm:px-5 py-3 shadow-[0_18px_40px_-14px_rgba(30,66,40,0.6)] flex items-center justify-between gap-3 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#30251F] focus-visible:ring-offset-2"
              >
                <div className="flex items-center gap-3 min-w-0 text-left">
                  <div className="flex -space-x-2 shrink-0" aria-hidden="true">
                    {cartThumbs.map((thumb) => (
                      <img
                        key={thumb.id}
                        src={thumb.src}
                        alt=""
                        width={34}
                        height={34}
                        className="w-8 h-8 rounded-full object-cover ring-2 ring-[#2E6F40] bg-[#E5D5C0]"
                      />
                    ))}
                  </div>
                  <div className="min-w-0 leading-tight">
                    <p className="text-[13.5px] sm:text-[14.5px] font-bold tracking-tight tabular-nums truncate">
                      {shortlistCount} {shortlistCount === 1 ? 'item' : 'items'} added
                      <span className="mx-1.5 text-white/60 font-normal">|</span>₹{shortlistSubtotal}
                    </p>
                    <p className="text-[11px] text-white/85 truncate mt-0.5">
                      Plus 5% GST · Tap to review order
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#2E6F40] text-[13px] font-bold whitespace-nowrap shrink-0 shadow-sm">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>View Cart</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          )}

          {/* Auto-adjusting bottom-right WhatsApp & Email contact logo buttons */}
          {!drawerOpen && (
            <div
              className={`fixed right-3.5 sm:right-6 z-40 flex flex-row items-center gap-2.5 sm:gap-3 transition-all duration-300 ease-out print:hidden ${
                hasCartItems
                  ? 'bottom-[calc(env(safe-area-inset-bottom,0px)+92px)] sm:bottom-[96px]'
                  : 'bottom-[calc(env(safe-area-inset-bottom,0px)+16px)] sm:bottom-6'
              }`}
            >
              <a
                href={mailHref}
                aria-label={`Email owner at ${RESTAURANT_INFO.email}`}
                title={`Email: ${RESTAURANT_INFO.email}`}
                className="group relative w-12 h-12 shrink-0 rounded-full bg-[#704B35] hover:bg-[#5B3C29] text-white shadow-[0_10px_24px_-6px_rgba(48,37,31,0.45)] flex items-center justify-center transition-transform duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#30251F] focus-visible:ring-offset-2"
              >
                <Mail className="w-5 h-5 shrink-0" />
                <span className="pointer-events-none hidden sm:block absolute bottom-14 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[#30251F] text-[#F5EFE5] text-[11.5px] font-medium whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all shadow-md">
                  Email Owner
                </span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat on WhatsApp at ${RESTAURANT_INFO.mobile}`}
                title={`WhatsApp: ${RESTAURANT_INFO.mobile}`}
                className="group relative w-12 h-12 shrink-0 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white shadow-[0_10px_24px_-6px_rgba(37,211,102,0.55)] flex items-center justify-center transition-transform duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#30251F] focus-visible:ring-offset-2"
              >
                <WhatsAppIcon className="w-6 h-6 shrink-0" />
                <span className="pointer-events-none hidden sm:block absolute bottom-14 right-0 px-2.5 py-1 rounded-md bg-[#30251F] text-[#F5EFE5] text-[11.5px] font-medium whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all shadow-md">
                  WhatsApp Owner
                </span>
              </a>
            </div>
          )}

          <TableListDrawer
            open={drawerOpen}
            defaultTable={qrTable}
            shortlist={shortlist}
            onClose={() => setDrawerOpen(false)}
            onUpdateQty={handleUpdateQty}
            onClear={handleClear}
          />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RestaurantShell />
    </AuthProvider>
  );
}
