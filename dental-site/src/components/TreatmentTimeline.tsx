import { useEffect, useRef, useState } from 'react';
import { TREATMENT_STEPS } from '../data/clinicData';
import { ScrollReveal } from './ScrollReveal';

interface TimelineGeometry {
  height: number;
  start: number;
  end: number;
  dotCenters: number[];
}

export function TreatmentTimeline() {
  const listRef = useRef<HTMLDivElement | null>(null);
  const dotRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [geometry, setGeometry] = useState<TimelineGeometry>({
    height: 600,
    start: 28,
    end: 560,
    dotCenters: [],
  });
  const [drawnY, setDrawnY] = useState(0);

  useEffect(() => {
    const container = listRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId: number | null = null;
    let latestGeometry: TimelineGeometry = {
      height: 600,
      start: 28,
      end: 560,
      dotCenters: [],
    };

    const measure = () => {
      const containerRect = container.getBoundingClientRect();
      const centers = dotRefs.current
        .map((node) => {
          if (!node) return null;
          const r = node.getBoundingClientRect();
          return r.top - containerRect.top + r.height / 2;
        })
        .filter((val): val is number => val !== null);

      const start = centers[0] ?? 24;
      const end = centers[centers.length - 1] ?? Math.max(start, containerRect.height - 24);
      latestGeometry = {
        height: Math.max(1, containerRect.height),
        start,
        end,
        dotCenters: centers,
      };
      setGeometry(latestGeometry);
      updateProgress();
    };

    const updateProgress = () => {
      if (prefersReduced) {
        setDrawnY(latestGeometry.end);
        return;
      }
      const rect = container.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const focalY = viewportHeight * 0.62;
      const nearPageBottom =
        window.scrollY + viewportHeight >= document.documentElement.scrollHeight - 24;

      if (nearPageBottom) {
        setDrawnY(latestGeometry.end);
        return;
      }

      const relativeY = focalY - rect.top;
      const clamped = Math.max(0, Math.min(latestGeometry.end, relativeY));
      setDrawnY(clamped);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        updateProgress();
      });
    };

    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(container);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', measure);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const lineLength = Math.max(1, geometry.end - geometry.start);
  const drawnLength = Math.max(0, Math.min(lineLength, drawnY - geometry.start));
  const dashOffset = lineLength - drawnLength;

  const activeStepIndex = TREATMENT_STEPS.reduce((highest, _step, index) => {
    const center = geometry.dotCenters[index];
    const lit = center !== undefined ? drawnY >= center - 6 : index === 0 && drawnY > 0;
    return lit ? index : highest;
  }, 0);
  const activeStepNumber = String(activeStepIndex + 1).padStart(2, '0');
  const totalStepsNumber = String(TREATMENT_STEPS.length).padStart(2, '0');

  return (
    <section id="process" className="bg-[#eff7f5]/75 py-16 sm:py-20 lg:py-24">
      <div className="site-shell">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left sticky editorial rail with live scroll-synced monumental step counter */}
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <ScrollReveal>
              <p className="section-kicker">5 понятных этапов</p>
              <h2 className="mt-3 text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-graphite">
                Как проходит лечение
              </h2>

              <div
                aria-hidden="true"
                className="mt-8 flex items-baseline gap-2 border-y border-mint-line py-5"
              >
                <span className="font-heading text-[clamp(2.8rem,4.6vw,3.9rem)] font-semibold leading-none tracking-[-0.04em] text-teal-accent tabular-nums">
                  {activeStepNumber}
                </span>
                <span className="font-heading text-[22px] font-medium text-mint-track tabular-nums">
                  / {totalStepsNumber}
                </span>
              </div>

              <p className="mt-6 max-w-[34ch] text-[15.5px] leading-[1.66] text-graphite-soft">
                Страх чаще всего возникает от неизвестности. Мы заранее показываем весь путь — от
                первой беседы до гарантии на результат.
              </p>
              <p className="mt-5 text-[13.5px] leading-[1.6] text-graphite-muted">
                Первые три шага проходят на бесплатной консультации и занимают около 30 минут.
              </p>
            </ScrollReveal>
          </div>

          {/* Right open borderless hairline-ruled rows directly on mint canvas */}
          <div ref={listRef} className="relative lg:col-span-8">
            <svg
              aria-hidden="true"
              width="4"
              height={geometry.height}
              viewBox={`0 0 4 ${geometry.height}`}
              preserveAspectRatio="none"
              className="pointer-events-none absolute left-[20px] top-0 -translate-x-1/2 overflow-visible sm:left-[22px]"
            >
              <line
                x1="2"
                y1={geometry.start}
                x2="2"
                y2={geometry.end}
                stroke="#bdd3cd"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="2"
                y1={geometry.start}
                x2="2"
                y2={geometry.end}
                stroke="#086b65"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={lineLength}
                strokeDashoffset={dashOffset}
              />
            </svg>

            <ol className="divide-y divide-mint-line border-t border-mint-line">
              {TREATMENT_STEPS.map((step, index) => {
                const center = geometry.dotCenters[index];
                const isLit =
                  center !== undefined ? drawnY >= center - 6 : index === 0 && drawnY > 0;

                return (
                  <li
                    key={step.number}
                    className={`relative flex items-start gap-6 py-8 transition-opacity duration-300 sm:gap-8 sm:py-10 ${
                      isLit ? 'opacity-100' : 'opacity-72'
                    }`}
                  >
                    <div
                      ref={(node) => {
                        dotRefs.current[index] = node;
                      }}
                      aria-hidden="true"
                      className={`relative z-10 mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border text-[13px] font-semibold tabular-nums transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:h-11 sm:w-11 sm:text-[14px] ${
                        isLit
                          ? 'border-teal-accent bg-teal-deep text-white'
                          : 'border-mint-track bg-mint-bg text-graphite-muted'
                      }`}
                    >
                      {step.number}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
                        <h3 className="text-[21px] font-semibold leading-[1.2] tracking-[-0.02em] text-graphite sm:text-[23px]">
                          {step.title}
                        </h3>
                        <span className="shrink-0 text-[13px] font-semibold text-teal-accent tabular-nums">
                          {step.duration}
                        </span>
                      </div>
                      <p className="mt-3 max-w-[58ch] text-[15.5px] leading-[1.68] text-graphite-soft">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
