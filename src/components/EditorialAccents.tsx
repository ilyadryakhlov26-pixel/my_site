import React, { useEffect, useRef, useState } from 'react';

interface SectionRailsProps {
  sectionNumber?: string;
  leftLabel?: string;
  tone: 'light' | 'dark';
  hideLeft?: boolean;
  hideRight?: boolean;
}

/**
 * Narrow 44px architectural vertical margin rails anchored flush to viewport
 * edges on wide screens (xl+). The left rail carries a concise index and label;
 * the right rail stays a quiet, empty hairline band for clean geometry.
 */
export const SectionRails: React.FC<SectionRailsProps> = ({
  sectionNumber,
  leftLabel,
  tone,
  hideLeft = false,
  hideRight = false,
}) => {
  const borderClass =
    tone === 'dark' ? 'border-[#3E281C]' : 'border-[#D6C6AE]';
  const textClass =
    tone === 'dark' ? 'text-[#CBB89D]/70' : 'text-[#7C6050]/80';
  const numberClass =
    tone === 'dark' ? 'text-[#E3B59B]/85' : 'text-[#A14424]/85';
  const tickClass = tone === 'dark' ? 'bg-[#C05633]/55' : 'bg-[#C05633]/45';

  return (
    <>
      {!hideLeft && (
        <div
          aria-hidden="true"
          className={`hidden xl:flex pointer-events-none absolute inset-y-0 left-0 z-20 w-11 border-r ${borderClass} flex-col items-center justify-between py-9 select-none`}
        >
          {sectionNumber ? (
            <span
              className={`text-[11px] font-semibold tabular-nums tracking-[0.08em] ${numberClass}`}
            >
              {sectionNumber}
            </span>
          ) : (
            <span className={`w-px h-7 ${tickClass}`} />
          )}
          {leftLabel && (
            <span
              className={`[writing-mode:vertical-rl] rotate-180 text-[11px] font-medium tracking-[0.14em] whitespace-nowrap ${textClass}`}
            >
              {leftLabel}
            </span>
          )}
          <span className={`w-px h-7 ${tickClass}`} />
        </div>
      )}

      {!hideRight && (
        <div
          aria-hidden="true"
          className={`hidden xl:block pointer-events-none absolute inset-y-0 right-0 z-20 w-11 border-l ${borderClass} select-none`}
        />
      )}
    </>
  );
};

interface EdgeArtworkProps {
  variant: 'catalog' | 'choose' | 'story' | 'cafe' | 'delivery';
  tone: 'light' | 'dark';
}

/**
 * Large-scale pure botanical / cartographic vector motifs bleeding past the
 * viewport edges (topographic elevation contours, oversized cropped coffee
 * beans, and coffee-cup ring impressions). Zero text watermarks, zero filters,
 * zero blend modes; drifts softly on scroll via GPU transform only.
 */
export const EdgeArtwork: React.FC<EdgeArtworkProps> = ({ variant, tone }) => {
  const strokeMain = tone === 'dark' ? '#EADEC9' : '#3B2316';
  const strokeAccent = tone === 'dark' ? '#D87A54' : '#C05633';
  const strokeOlive = tone === 'dark' ? '#A8B788' : '#5C6B3C';

  if (variant === 'catalog') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Top-right topographic highland contours (Ethiopian/Colombian terroir) */}
        <svg
          data-parallax="0.06"
          viewBox="0 0 560 440"
          fill="none"
          className="absolute -top-20 -right-28 w-[340px] sm:w-[460px] lg:w-[580px] 2xl:w-[680px] h-auto opacity-[0.095] will-change-transform"
        >
          <path
            d="M84 410C122 318 196 276 268 232C344 186 382 98 486 42C518 24 544 16 575 10"
            stroke={strokeMain}
            strokeWidth="1.2"
          />
          <path
            d="M142 428C178 344 244 302 310 260C382 214 422 132 518 76C542 62 560 54 580 48"
            stroke={strokeMain}
            strokeWidth="1.1"
          />
          <path
            d="M204 438C236 364 294 328 354 288C420 244 460 168 548 116C564 106 576 100 585 96"
            stroke={strokeOlive}
            strokeWidth="1.15"
          />
          <path
            d="M268 446C296 384 344 352 396 318C456 278 494 212 572 162"
            stroke={strokeMain}
            strokeWidth="1.05"
          />
          <path
            d="M336 448C360 398 398 372 442 344C490 312 526 258 584 216"
            stroke={strokeMain}
            strokeWidth="1"
          />
          <path
            d="M408 448C428 412 456 392 490 370C524 348 552 312 586 282"
            stroke={strokeAccent}
            strokeWidth="1"
          />
          <path
            d="M24 388C68 286 150 242 228 194C312 142 350 48 456 -12"
            stroke={strokeMain}
            strokeWidth="0.95"
            strokeDasharray="5 7"
          />
        </svg>

        {/* Bottom-left oversized cropped coffee bean outline */}
        <svg
          data-parallax="-0.055"
          viewBox="0 0 360 440"
          fill="none"
          className="hidden sm:block absolute bottom-12 -left-40 lg:-left-36 2xl:-left-28 w-[300px] lg:w-[390px] 2xl:w-[440px] h-auto opacity-[0.085] will-change-transform"
        >
          <g transform="translate(180 220) rotate(-24)">
            <path
              d="M4 -176C92 -174 150 -100 146 4C142 108 82 178 -6 176C-94 174 -152 98 -146 -6C-140 -110 -80 -178 4 -176Z"
              stroke={strokeMain}
              strokeWidth="1.6"
            />
            <path
              d="M-3 -170C34 -110 38 -48 2 6C-34 60 -32 120 2 171"
              stroke={strokeMain}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M-8 -102C10 -64 12 -24 -6 10C-24 44 -22 86 -2 122"
              stroke={strokeAccent}
              strokeWidth="1.05"
              strokeLinecap="round"
              strokeOpacity="0.85"
            />
            <path
              d="M-98 -68C-114 -28 -116 20 -96 66"
              stroke={strokeMain}
              strokeWidth="1"
              strokeLinecap="round"
              strokeOpacity="0.65"
            />
            <path
              d="M92 -56C108 -18 110 28 92 74"
              stroke={strokeMain}
              strokeWidth="1"
              strokeLinecap="round"
              strokeOpacity="0.65"
            />
          </g>
        </svg>
      </div>
    );
  }

  if (variant === 'choose') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Bottom-right organic ceramic cup-ring impressions */}
        <svg
          data-parallax="0.05"
          viewBox="0 0 420 420"
          fill="none"
          className="absolute -bottom-32 -right-24 w-[300px] sm:w-[380px] lg:w-[440px] h-auto opacity-[0.09] will-change-transform"
        >
          <path
            d="M212 36C308 34 382 112 384 208C386 306 306 384 208 382C112 380 36 304 38 206C40 110 116 38 212 36Z"
            stroke={strokeAccent}
            strokeWidth="2.8"
            strokeDasharray="180 18 96 10 240 14 140 8 360"
            strokeLinecap="round"
          />
          <path
            d="M210 48C299 47 371 119 372 208C373 298 299 371 209 370C120 369 49 297 50 207C51 118 122 49 210 48Z"
            stroke={strokeMain}
            strokeWidth="1.05"
            strokeOpacity="0.65"
          />
          <circle
            cx="154"
            cy="242"
            r="116"
            stroke={strokeMain}
            strokeWidth="1.4"
            strokeDasharray="90 14 210 16 140 12 220"
            strokeOpacity="0.7"
          />
          <circle cx="96" cy="96" r="4" fill={strokeAccent} fillOpacity="0.6" />
          <circle cx="78" cy="116" r="2.2" fill={strokeMain} fillOpacity="0.55" />
          <circle cx="318" cy="78" r="2.8" fill={strokeAccent} fillOpacity="0.5" />
        </svg>
      </div>
    );
  }

  if (variant === 'story') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Left-bottom oversized tilted coffee bean contour on dark chocolate */}
        <svg
          data-parallax="-0.06"
          viewBox="0 0 420 480"
          fill="none"
          className="absolute -bottom-36 -left-36 lg:-left-28 w-[320px] lg:w-[440px] h-auto opacity-[0.095] will-change-transform"
        >
          <g transform="translate(210 240) rotate(28)">
            <path
              d="M4 -194C102 -192 166 -110 162 4C158 118 90 196 -6 194C-104 192 -168 108 -162 -6C-156 -120 -88 -196 4 -194Z"
              stroke={strokeMain}
              strokeWidth="1.5"
            />
            <path
              d="M-3 -188C38 -122 42 -52 2 6C-38 66 -36 132 2 188"
              stroke={strokeAccent}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M-104 -76C-122 -30 -124 22 -102 74"
              stroke={strokeMain}
              strokeWidth="1"
              strokeLinecap="round"
              strokeOpacity="0.6"
            />
            <path
              d="M100 -64C118 -20 120 32 100 82"
              stroke={strokeMain}
              strokeWidth="1"
              strokeLinecap="round"
              strokeOpacity="0.6"
            />
          </g>
        </svg>
      </div>
    );
  }

  if (variant === 'cafe') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Top-right subtle cup ring echoing the barista pour */}
        <svg
          data-parallax="0.05"
          viewBox="0 0 380 380"
          fill="none"
          className="hidden lg:block absolute -top-24 -right-24 w-[360px] 2xl:w-[420px] h-auto opacity-[0.08] will-change-transform"
        >
          <circle
            cx="190"
            cy="190"
            r="148"
            stroke={strokeMain}
            strokeWidth="2.1"
            strokeDasharray="210 16 140 12 280"
            strokeLinecap="round"
          />
          <circle
            cx="190"
            cy="190"
            r="134"
            stroke={strokeAccent}
            strokeWidth="1"
            strokeOpacity="0.7"
          />
        </svg>

        {/* Bottom-right oversized cropped coffee bean behind reviews */}
        <svg
          data-parallax="-0.05"
          viewBox="0 0 360 440"
          fill="none"
          className="hidden md:block absolute -bottom-32 -right-32 w-[320px] lg:w-[390px] h-auto opacity-[0.08] will-change-transform"
        >
          <g transform="translate(180 220) rotate(32)">
            <path
              d="M4 -176C92 -174 150 -100 146 4C142 108 82 178 -6 176C-94 174 -152 98 -146 -6C-140 -110 -80 -178 4 -176Z"
              stroke={strokeMain}
              strokeWidth="1.55"
            />
            <path
              d="M-3 -170C34 -110 38 -48 2 6C-34 60 -32 120 2 171"
              stroke={strokeOlive}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    );
  }

  if (variant === 'delivery') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Bottom-left topographic route/elevation contours */}
        <svg
          data-parallax="0.04"
          viewBox="0 0 520 300"
          fill="none"
          className="absolute -bottom-16 -left-24 w-[320px] sm:w-[440px] lg:w-[540px] h-auto opacity-[0.09] will-change-transform"
        >
          <path
            d="M-20 40C72 56 142 108 212 162C282 216 364 248 480 264"
            stroke={strokeMain}
            strokeWidth="1.1"
          />
          <path
            d="M-20 88C62 104 126 148 188 196C250 244 326 272 432 288"
            stroke={strokeAccent}
            strokeWidth="1.1"
          />
          <path
            d="M-20 136C52 150 108 188 164 230C216 268 282 292 372 306"
            stroke={strokeMain}
            strokeWidth="1"
          />
          <path
            d="M-10 -4C92 14 166 72 242 132C318 192 406 226 526 242"
            stroke={strokeOlive}
            strokeWidth="1"
            strokeDasharray="4 7"
          />
        </svg>
      </div>
    );
  }

  return null;
};

/**
 * Circular craft roastery seal straddling the seam between #how-to-choose and
 * #about. Its outer circular lettering rotates smoothly as the user scrolls.
 */
export const RoasterySeal: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none select-none w-[96px] h-[96px] sm:w-[114px] sm:h-[114px] lg:w-[132px] lg:h-[132px] ${className}`}
  >
    <div className="relative w-full h-full">
      {/* Stationary matte parchment disc, double craft-ring border & center bean */}
      <svg viewBox="0 0 140 140" className="w-full h-full block">
        <circle
          cx="70"
          cy="70"
          r="66"
          fill="#F6EFE2"
          stroke="#C05633"
          strokeWidth="1.5"
        />
        <circle
          cx="70"
          cy="70"
          r="60"
          fill="none"
          stroke="#261710"
          strokeOpacity="0.28"
          strokeWidth="0.9"
        />
        <circle
          cx="70"
          cy="70"
          r="34"
          fill="none"
          stroke="#C05633"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="2.5 3.5"
        />
        <g transform="translate(70 70) rotate(-18)" fill="#C05633">
          <path d="M-1 -14.5C-7.8 -14 -12.4 -7.8 -11.8 0.5C-11.2 8 -6.6 13.8 -0.5 14.5C-3.2 10 -3.6 5 -0.6 -0.2C2.3 -5 1.8 -10.4 -1 -14.5Z" />
          <path d="M1.7 -14.2C4.4 -10 4.8 -4.8 1.7 0.2C-1.5 5.4 -1 10.4 2 14.3C8.2 13.2 12.4 6.8 11.8 -1C11.1 -8.5 7 -13.4 1.7 -14.2Z" />
        </g>
      </svg>

      {/* Scroll-driven rotating curved text ring (HTML SVG box guarantees exact 50% 50% center) */}
      <svg
        data-scroll-rotate="0.18"
        viewBox="0 0 140 140"
        className="absolute inset-0 w-full h-full will-change-transform"
      >
        <defs>
          <path
            id="zernoSealOrbit"
            d="M 70, 70 m -47, 0 a 47,47 0 1,1 94,0 a 47,47 0 1,1 -94,0"
          />
        </defs>
        <text
          fill="#261710"
          fontSize="8.2"
          fontWeight="600"
          letterSpacing="1.05"
          fontFamily="Manrope, sans-serif"
        >
          <textPath href="#zernoSealOrbit" startOffset="1%">
            Свежая обжарка · Казань · Малые партии · Зерно° ·
          </textPath>
        </text>
      </svg>
    </div>
  </div>
);

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: 0 | 80 | 140 | 200;
}

const DELAY_CLASS: Record<NonNullable<ScrollRevealProps['delayMs']>, string> = {
  0: '',
  80: 'delay-[80ms]',
  140: 'delay-[140ms]',
  200: 'delay-[200ms]',
};

/**
 * Lightweight GPU-only entrance reveal for editorial blocks.
 * Immediately visible if already within/above the viewport or when
 * prefers-reduced-motion is enabled so content is never trapped invisible.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      setVisible(true);
      return;
    }

    setVisible(false);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -36px 0px', threshold: 0.04 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${DELAY_CLASS[delayMs]} ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      } ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * Single passive scroll + rAF coordinator updating:
 * 1) #reading-progress-bar scaleX in the sticky header
 * 2) [data-scroll-rotate] circular roastery seal rotation
 * 3) [data-parallax] background artwork vertical drift (only near viewport)
 * Performs zero React re-renders during scroll and honors reduced motion.
 */
export function useScrollMotion(): void {
  useEffect(() => {
    const progressEl = document.getElementById('reading-progress-bar');
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (progressEl) {
        progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
        progressEl.style.opacity = scrollY > 24 ? '1' : '0';
      }

      if (prefersReduced) return;

      const rotators = document.querySelectorAll<HTMLElement | SVGElement>(
        '[data-scroll-rotate]'
      );
      for (let i = 0; i < rotators.length; i += 1) {
        const el = rotators[i];
        const speed = Number(el.dataset.scrollRotate) || 0.16;
        el.style.transform = `rotate(${(scrollY * speed).toFixed(2)}deg)`;
      }

      const vh = window.innerHeight;
      const parallaxNodes = document.querySelectorAll<HTMLElement | SVGElement>(
        '[data-parallax]'
      );
      for (let i = 0; i < parallaxNodes.length; i += 1) {
        const el = parallaxNodes[i];
        const parent = el.parentElement;
        if (!parent) continue;
        const rect = parent.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) continue;
        const speed = Number(el.dataset.parallax) || 0.05;
        const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
        const shift = Math.max(-42, Math.min(42, centerOffset * speed));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      }
    };

    const schedule = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
}
