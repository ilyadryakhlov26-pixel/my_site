import { useEffect, useRef, type MutableRefObject } from 'react';
import toothCutoutUrl from '../assets/images/hero_tooth_editorial_cutout.png';

interface HeroToothLuxuryProps {
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  className?: string;
}

export function HeroToothLuxury({ pointerRef, className = '' }: HeroToothLuxuryProps) {
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = parallaxRef.current;
    if (!node) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let curX = 0;
    let curY = 0;
    let curRotY = 0;
    let curRotX = 0;
    let curScroll = 0;

    const tick = () => {
      const px = Math.max(-1, Math.min(1, pointerRef.current.x));
      const py = Math.max(-1, Math.min(1, pointerRef.current.y));
      const scrollRatio = Math.min(1, Math.max(0, window.scrollY / 680));

      // Clamped soft parallax strictly inside hero viewport bounds
      const targetX = px * 10;
      const targetY = py * 8;
      const targetRotY = px * 5;
      const targetRotX = -py * 4;
      const targetScroll = scrollRatio * 18;

      curX += (targetX - curX) * 0.065;
      curY += (targetY - curY) * 0.065;
      curRotY += (targetRotY - curRotY) * 0.065;
      curRotX += (targetRotX - curRotX) * 0.065;
      curScroll += (targetScroll - curScroll) * 0.08;

      node.style.transform = `perspective(1200px) translate3d(${curX.toFixed(2)}px, ${(
        curY + curScroll
      ).toFixed(2)}px, 0) rotateY(${curRotY.toFixed(2)}deg) rotateX(${curRotX.toFixed(2)}deg)`;

      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${(-curX * 0.45).toFixed(2)}px, ${(
          -curY * 0.35 +
          curScroll * 0.25
        ).toFixed(2)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [pointerRef]);

  return (
    <div
      className={`pointer-events-none relative flex h-full w-full flex-col items-center justify-center py-2 select-none ${className}`}
    >
      {/* Soft diffused studio light halo contained cleanly inside hero bounds */}
      <div
        ref={auraRef}
        aria-hidden="true"
        className="absolute inset-2 bg-[radial-gradient(circle_at_50%_46%,rgba(255,255,255,0.88)_0%,rgba(197,235,226,0.34)_40%,rgba(239,248,246,0)_72%)] will-change-transform"
      />

      {/* Interactive mouse + scroll parallax plane constrained strictly by viewport height */}
      <div
        ref={parallaxRef}
        className="relative z-10 flex flex-col items-center justify-center will-change-transform"
      >
        <div className="hero-luxury-float relative flex items-center justify-center">
          <img
            src={toothCutoutUrl}
            alt="Реалистичный анатомический зуб с глянцевой перламутровой эмалью"
            draggable={false}
            className="block h-[clamp(270px,46svh,420px)] w-auto max-w-full object-contain drop-shadow-[0_22px_34px_rgba(8,72,66,0.18)] lg:h-[clamp(330px,58svh,600px)] xl:h-[clamp(380px,65svh,640px)]"
          />

          {/* Subtle sweeping specular softbox glint masked strictly to the exact tooth silhouette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              WebkitMaskImage: `url(${toothCutoutUrl})`,
              maskImage: `url(${toothCutoutUrl})`,
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
            }}
          >
            <div className="hero-enamel-glint absolute -inset-y-10 left-0 w-[44%] bg-gradient-to-r from-transparent via-white/55 to-transparent" />
          </div>
        </div>

        {/* Silky soft grounded studio contact shadow moving synchronously with bounds */}
        <div
          aria-hidden="true"
          className="hero-shadow-breathe relative z-0 mt-1 h-5 w-[64%] max-w-[280px] rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(5,64,59,0.28)_0%,rgba(5,64,59,0.1)_46%,rgba(5,64,59,0)_76%)] sm:h-6 lg:max-w-[330px]"
        />
      </div>
    </div>
  );
}
