import { useState, useEffect } from 'react';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { RESTAURANT_INFO } from '../data/restaurantData';

interface NavbarProps {
  shortlistCount: number;
  onOpenShortlist: () => void;
  onOpenAuth: () => void;
  hideLogo?: boolean;
}

const NAV_LINKS = [
  { label: 'Menu', href: '#menu' },
  { label: 'Feast Builder', href: '#feast-builder' },
  { label: 'About', href: '#about' },
  { label: 'QR Menu', href: '#qr-menu' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Reservations', href: '#reservations' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ shortlistCount, onOpenShortlist, onOpenAuth, hideLogo = false }: NavbarProps) {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = () => setMobileOpen(false);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[#F5EFE5]/96 backdrop-blur-md border-b border-[#E5D5C0]'
          : 'bg-[#F5EFE5] border-b border-[#E5D5C0]/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 sm:h-24 flex items-center justify-between gap-4 sm:gap-6">
        {/* Zone 1: Prominent INTERVAL logo */}
        <a
          href="#home"
          aria-label="INTERVAL Restaurant Home"
          className="flex items-center shrink-0 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] rounded-sm"
        >
          <img
            data-brand-logo="navbar"
            src={RESTAURANT_INFO.logo}
            alt="INTERVAL Restaurant — Dine, Relish, Repeat"
            className={`h-[68px] sm:h-[82px] w-auto object-contain drop-shadow-[0_1px_2px_rgba(48,37,31,0.12)] transition-opacity duration-300 ${
              hideLogo ? 'opacity-0' : 'opacity-100'
            }`}
          />
        </a>

        {/* Zone 2: Clean single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-medium text-[#30251F]/80 hover:text-[#704B35] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#A77B55] hover:after:w-full after:transition-all after:duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Sign In + Primary Cart button + mobile trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#30251F] border border-[#704B35]/30 hover:border-[#704B35] hover:bg-[#E5D5C0]/45 transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55]"
            aria-label={user ? 'Open account page' : 'Sign in with email'}
          >
            <User className="w-4 h-4 text-[#704B35] shrink-0" />
            <span className="max-w-[96px] truncate">
              {user
                ? (user.user_metadata?.full_name as string | undefined)?.split(' ')[0] || 'Account'
                : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenShortlist}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 text-[13px] font-medium text-white bg-[#704B35] hover:bg-[#5B3C29] transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFE5]"
            aria-label={`Open order cart with ${shortlistCount} items`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Cart</span>
            {shortlistCount > 0 && (
              <span className="tabular-nums font-semibold">({shortlistCount})</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#30251F] hover:bg-[#E5D5C0]/60 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A77B55]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5D5C0] bg-[#F5EFE5] px-5 pt-3 pb-6">
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="py-3 text-base font-medium text-[#30251F] border-b border-[#E5D5C0]/70 hover:text-[#704B35] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth();
              }}
              className="w-full py-3 px-5 inline-flex items-center justify-center gap-2 text-sm font-medium text-[#30251F] border border-[#704B35]/35 rounded-md hover:bg-[#E5D5C0]/50 transition-colors cursor-pointer"
            >
              <User className="w-4 h-4 text-[#704B35]" />
              <span>{user ? 'My Account' : 'Sign In with Email'}</span>
            </button>
            <a
              href="#menu"
              onClick={handleLinkClick}
              className="block w-full py-3 px-5 text-center text-sm font-medium text-white bg-[#704B35] rounded-md hover:bg-[#5B3C29] transition-colors"
            >
              Order from Menu
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
