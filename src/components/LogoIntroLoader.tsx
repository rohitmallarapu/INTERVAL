import { useEffect, useRef, useState } from 'react';
import { RESTAURANT_INFO } from '../data/restaurantData';

export type IntroPhase = 'enter' | 'transform' | 'done';

interface LogoIntroLoaderProps {
  onPhaseChange: (phase: IntroPhase) => void;
  onComplete: () => void;
}

export function LogoIntroLoader({ onPhaseChange, onComplete }: LogoIntroLoaderProps) {
  const [phase, setPhase] = useState<IntroPhase>('enter');
  const [flyStyle, setFlyStyle] = useState<{ transform: string; opacity: number }>({
    transform: 'translate3d(0, 0, 0) scale(1)',
    opacity: 1,
  });
  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);

  const finish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setPhase('done');
    onPhaseChange('done');
    onComplete();
  };

  useEffect(() => {
    // Respect users who prefer reduced motion
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      finish();
      return;
    }

    // Lock body scrolling briefly while the logo transforms into the page
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const startTransformTimer = window.setTimeout(() => {
      // Measure live Navbar logo so the intro logo flies & shrinks right into place
      const introEl = logoWrapRef.current;
      const targetEl = document.querySelector<HTMLElement>('[data-brand-logo="navbar"]');

      if (introEl && targetEl) {
        const src = introEl.getBoundingClientRect();
        const dst = targetEl.getBoundingClientRect();

        if (src.width > 0 && dst.width > 0) {
          const dx = dst.left + dst.width / 2 - (src.left + src.width / 2);
          const dy = dst.top + dst.height / 2 - (src.top + src.height / 2);
          const scale = Math.max(0.18, Math.min(1, dst.width / src.width));

          setFlyStyle({
            transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`,
            opacity: 1,
          });
        } else {
          setFlyStyle({
            transform: 'translate3d(0, -36vh, 0) scale(0.32)',
            opacity: 0,
          });
        }
      } else {
        setFlyStyle({
          transform: 'translate3d(0, -36vh, 0) scale(0.32)',
          opacity: 0,
        });
      }

      setPhase('transform');
      onPhaseChange('transform');
    }, 950);

    const fadeOutTimer = window.setTimeout(() => {
      setFlyStyle((prev) => ({ ...prev, opacity: 0 }));
      onPhaseChange('done');
    }, 1780);

    const completeTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      finish();
    }, 2050);

    return () => {
      window.clearTimeout(startTransformTimer);
      window.clearTimeout(fadeOutTimer);
      window.clearTimeout(completeTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (phase === 'done') return null;

  const isTransforming = phase === 'transform';

  return (
    <div
      onClick={finish}
      role="presentation"
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none ${
        isTransforming ? 'pointer-events-none' : 'cursor-pointer'
      }`}
    >
      {/* Warm ivory editorial backdrop with radial glow that parts into the website */}
      <div
        className={`absolute inset-0 bg-[#F5EFE5] paper-grain transition-all duration-[800ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isTransforming ? 'opacity-0 scale-110' : 'opacity-100 scale-100'
        }`}
      />
      <div
        className={`pointer-events-none absolute inset-0 transition-all duration-[820ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isTransforming ? 'opacity-0 scale-150' : 'opacity-100 scale-100'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(198,156,109,0.26) 0%, rgba(229,213,192,0.16) 34%, rgba(245,239,229,0) 68%)',
        }}
      />

      {/* Expanding golden aperture ring emanating from behind the logo */}
      <div
        className={`pointer-events-none absolute w-56 h-56 sm:w-80 sm:h-80 rounded-full border border-[#C69C6D]/60 ${
          isTransforming ? 'animate-intro-ring-expand' : 'opacity-0 scale-75'
        }`}
      />
      <div
        className={`pointer-events-none absolute w-40 h-40 sm:w-60 sm:h-60 rounded-full border border-[#704B35]/30 ${
          isTransforming ? 'animate-intro-ring-expand-delayed' : 'opacity-0 scale-75'
        }`}
      />

      {/* Flying INTERVAL logo that transforms directly into the Navbar logo */}
      <div className="relative z-10 flex flex-col items-center px-6 w-full max-w-[460px]">
        <div
          ref={logoWrapRef}
          style={{
            transform: flyStyle.transform,
            opacity: flyStyle.opacity,
            transition: isTransforming
              ? 'transform 820ms cubic-bezier(0.76, 0, 0.24, 1), opacity 240ms ease'
              : 'none',
            willChange: 'transform, opacity',
          }}
          className="relative w-full max-w-[300px] sm:max-w-[410px]"
        >
          <img
            src={RESTAURANT_INFO.logo}
            alt="INTERVAL Restaurant"
            loading="eager"
            decoding="sync"
            className="w-full h-auto object-contain animate-intro-logo-in drop-shadow-[0_18px_36px_rgba(48,37,31,0.16)]"
          />
          {/* Subtle warm caramel sheen sweeping once across the emblem */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
            <div className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent -skew-x-12 animate-intro-sheen" />
          </div>
        </div>

        {/* Tagline & gold hairline that gently dissolve as the logo lifts into the page */}
        <div
          className={`mt-5 flex flex-col items-center transition-all duration-350 ${
            isTransforming ? 'opacity-0 translate-y-3 scale-95' : 'opacity-100 translate-y-0'
          }`}
        >
          <div className="flex items-center gap-3 mb-2.5">
            <span className="h-px bg-[#A77B55]/65 animate-intro-line" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#A77B55]" />
            <span className="h-px bg-[#A77B55]/65 animate-intro-line" />
          </div>
          <p className="font-serif italic text-[16px] sm:text-[18px] text-[#704B35] tracking-wide animate-intro-tagline">
            {RESTAURANT_INFO.tagline}
          </p>
        </div>
      </div>

      {/* Subtle tap-to-skip caption */}
      <p
        className={`absolute bottom-7 text-[11px] uppercase tracking-[0.22em] text-[#704B35]/55 transition-opacity duration-300 ${
          isTransforming ? 'opacity-0' : 'opacity-100'
        }`}
      >
        Tap anywhere to enter
      </p>
    </div>
  );
}
