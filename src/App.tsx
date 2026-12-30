import { useState, useEffect, useMemo } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { MenuSection } from './components/MenuSection';
import { QrMenuSection } from './components/QrMenuSection';
import { GallerySection } from './components/GallerySection';
import { ReservationSection } from './components/ReservationSection';
import { ContactFooter } from './components/ContactFooter';
import { TableListDrawer } from './components/TableListDrawer';
import { AuthPage } from './components/AuthPage';
import { MENU_ITEMS, type MenuCategory } from './data/restaurantData';

const SHORTLIST_KEY = 'interval_table_list_v1';

function RestaurantShell() {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('All');
  const [showAuth, setShowAuth] = useState(false);
  const [shortlist, setShortlist] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(SHORTLIST_KEY);
      return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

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

  const { shortlistCount, shortlistSubtotal } = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const [id, qty] of Object.entries(shortlist)) {
      if (qty > 0) {
        const dish = MENU_ITEMS.find((m) => m.id === id);
        if (dish) {
          count += qty;
          total += dish.price * qty;
        }
      }
    }
    return { shortlistCount: count, shortlistSubtotal: total };
  }, [shortlist]);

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
      <a
        href="#menu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#30251F] focus:text-[#F5EFE5] focus:rounded-md"
      >
        Skip to menu
      </a>

      <Navbar
        shortlistCount={shortlistCount}
        onOpenShortlist={() => setDrawerOpen(true)}
        onOpenAuth={() => {
          setShowAuth(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className={`flex-1 ${shortlistCount > 0 ? 'pb-20 sm:pb-0' : ''}`}>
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
        <AboutSection />
        <QrMenuSection />
        <GallerySection />
        <ReservationSection />
        <ContactFooter />
      </main>

      {/* Swiggy / Zomato inspired floating bottom Cart Bar */}
      {shortlistCount > 0 && !drawerOpen && (
        <div className="fixed bottom-4 inset-x-0 z-30 px-4 pointer-events-none">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="pointer-events-auto max-w-xl w-full mx-auto bg-[#30251F] hover:bg-[#704B35] text-[#F5EFE5] rounded-xl px-5 py-3.5 shadow-[0_18px_40px_-14px_rgba(48,37,31,0.55)] flex items-center justify-between gap-4 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 text-left">
              <ShoppingBag className="w-4 h-4 text-[#E5D5C0] shrink-0" />
              <div className="text-[13.5px] sm:text-sm font-medium tabular-nums">
                <span>
                  {shortlistCount} {shortlistCount === 1 ? 'item' : 'items'}
                </span>
                <span className="mx-2 text-[#E5D5C0]/60">|</span>
                <span className="font-semibold text-white">₹{shortlistSubtotal}</span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#F5EFE5] whitespace-nowrap">
              View Cart
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      <TableListDrawer
        open={drawerOpen}
        shortlist={shortlist}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onClear={handleClear}
      />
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
