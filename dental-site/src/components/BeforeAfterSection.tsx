import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { SMILE_CASES } from '../data/clinicData';
import { ClinicImage } from './ClinicImage';
import { ScrollReveal } from './ScrollReveal';

interface BeforeAfterSectionProps {
  onBookSimilar: (caseTitle: string) => void;
}

export function BeforeAfterSection({ onBookSimilar }: BeforeAfterSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeCase = SMILE_CASES[activeIndex];

  const updateFromClientX = useCallback((clientX: number) => {
    const node = stageRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(2, Math.min(98, ratio));
    setPosition(clamped);
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 12 : 5;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setPosition((prev) => Math.max(2, prev - step));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setPosition((prev) => Math.min(98, prev + step));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setPosition(2);
    } else if (event.key === 'End') {
      event.preventDefault();
      setPosition(98);
    }
  };

  const handleSelectCase = (index: number) => {
    setActiveIndex(index);
    setPosition(50);
  };

  const roundedPos = Math.round(position);

  return (
    <section id="works" className="py-16 sm:py-20 lg:py-24">
      <div className="site-shell">
        <div>
          {/* Editorial asymmetric showcase: lookbook selector & story left (5 cols) + compact framed gallery comparison right (7 cols) */}
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-16">
            {/* Left column: Heading + vertical lookbook index + details */}
            <ScrollReveal className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <p className="section-kicker">Клинические кейсы</p>
                  <span className="font-heading text-[14px] font-semibold text-graphite-muted tabular-nums">
                    {activeCase.index} <span className="mx-0.5 text-mint-track">/</span> 03
                  </span>
                </div>

                <h2 className="mt-3 text-[clamp(2rem,3.4vw,3.15rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-graphite">
                  Работы до и после
                </h2>

                <p className="mt-4 max-w-[40ch] text-[15.5px] leading-[1.64] text-graphite-soft">
                  Потяните разделитель на фото, чтобы сравнить оттенок и состояние эмали до и после
                  приёма.
                </p>

                {/* Vertical hairline-divided lookbook selector */}
                <div
                  role="tablist"
                  aria-label="Выбор примера работы"
                  className="mt-9 divide-y divide-line-light border-y border-line-light"
                >
                  {SMILE_CASES.map((item, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectCase(idx)}
                        className={`group flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors duration-150 ${
                          isActive ? 'text-graphite' : 'text-graphite-muted hover:text-graphite'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-4">
                          <span
                            className={`h-8 w-[3px] shrink-0 rounded-full transition-colors duration-200 ${
                              isActive ? 'bg-teal-accent' : 'bg-transparent group-hover:bg-mint-track'
                            }`}
                            aria-hidden="true"
                          />
                          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-[8px] border border-mint-line/70 bg-mint-subtle">
                            <ClinicImage
                              src={item.afterImage}
                              alt=""
                              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.06]"
                            />
                          </div>
                          <span className="min-w-0">
                            <span
                              className={`font-heading block text-[12px] font-semibold tabular-nums ${
                                isActive ? 'text-teal-accent' : 'text-graphite-muted'
                              }`}
                            >
                              Кейс {item.index}
                            </span>
                            <span
                              className={`mt-0.5 block truncate text-[15px] ${
                                isActive ? 'font-semibold text-graphite' : 'font-medium'
                              }`}
                            >
                              {item.shortTitle}
                            </span>
                          </span>
                        </span>

                        <span className="shrink-0 text-[12.5px] font-medium text-graphite-muted tabular-nums">
                          {item.visits}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active case narrative + metrics */}
              <div className="mt-8">
                <h3 className="text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-graphite sm:text-[24px]">
                  {activeCase.title}
                </h3>
                <p className="mt-2.5 max-w-[44ch] text-[15px] leading-[1.66] text-graphite-soft">
                  {activeCase.description}
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line-light pt-5 text-[14px]">
                  <div>
                    <dt className="text-graphite-muted">Результат</dt>
                    <dd className="mt-0.5 font-semibold text-graphite tabular-nums">
                      {activeCase.shadeChange}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-graphite-muted">Лечащий врач</dt>
                    <dd className="mt-0.5 font-semibold text-graphite">{activeCase.doctorName}</dd>
                  </div>
                </dl>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => onBookSimilar(activeCase.title)}
                    className="btn-enamel-primary group inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-teal-accent px-6 text-[14.5px] font-semibold text-white shadow-[var(--shadow-cta)] hover:bg-teal-hover"
                  >
                    <span>Хочу так же</span>
                    <ArrowRight
                      className="h-4 w-4 stroke-[2] transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </ScrollReveal>

            {/* Right column: Creative offset museum-framed smile comparison (NOT full-screen) */}
            <ScrollReveal delayMs={90} className="lg:col-span-7 lg:pl-4 xl:pl-8">
              <div className="relative mx-auto w-full max-w-[680px] pb-8 pr-0 sm:pr-6">
                {/* Offset soft-mint architectural backing plate creating tactile editorial depth */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-0 left-5 right-0 top-6 hidden rounded-[16px] border border-mint-line bg-mint-bg sm:block"
                />

                {/* Framed interactive smile stage (compact refined 4:3 proportion) */}
                <div className="relative z-10 overflow-hidden rounded-[16px] border border-mint-line bg-white p-2.5 shadow-[var(--shadow-card)] sm:p-3.5">
                  <div
                    ref={stageRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="relative aspect-[4/3] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[12px] bg-mint-subtle"
                  >
                    {/* Base layer: AFTER photo */}
                    <ClinicImage
                      src={activeCase.afterImage}
                      alt={activeCase.afterAlt}
                      draggable={false}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                    />

                    {/* Overlaid clipped layer: BEFORE photo */}
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
                    >
                      <ClinicImage
                        src={activeCase.beforeImage}
                        alt={activeCase.beforeAlt}
                        draggable={false}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>

                    {/* Crisp solid high-contrast labels */}
                    <span
                      className={`pointer-events-none absolute left-3.5 top-3.5 rounded-[10px] bg-graphite px-3 py-1 text-[12.5px] font-semibold text-white transition-opacity duration-150 ${
                        position < 16 ? 'opacity-0' : 'opacity-100'
                      }`}
                    >
                      До
                    </span>
                    <span
                      className={`pointer-events-none absolute right-3.5 top-3.5 rounded-[10px] bg-teal-deep px-3 py-1 text-[12.5px] font-semibold text-white transition-opacity duration-150 ${
                        position > 84 ? 'opacity-0' : 'opacity-100'
                      }`}
                    >
                      После
                    </span>

                    {/* Divider & accessible geometric slider handle */}
                    <div
                      className="pointer-events-none absolute inset-y-0 w-[2px] bg-white shadow-[0_0_14px_rgba(17,26,29,0.45)]"
                      style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
                    >
                      <div
                        role="slider"
                        tabIndex={0}
                        onKeyDown={handleKeyDown}
                        aria-label={`Сравнить работу «${activeCase.title}» до и после`}
                        aria-valuemin={2}
                        aria-valuemax={98}
                        aria-valuenow={roundedPos}
                        aria-valuetext={`Показано ${roundedPos}% фото до и ${100 - roundedPos}% фото после`}
                        className={`pointer-events-auto absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[12px] bg-white text-graphite shadow-[0_8px_22px_rgba(17,26,29,0.26)] transition-transform duration-150 ${
                          isDragging ? 'scale-106' : 'hover:scale-104'
                        }`}
                      >
                        <ChevronLeft className="h-4 w-4 -mr-0.5 stroke-[2.2]" aria-hidden="true" />
                        <ChevronRight className="h-4 w-4 -ml-0.5 stroke-[2.2]" aria-hidden="true" />
                      </div>
                    </div>
                  </div>

                  {/* Clean gallery frame caption footer */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[12.5px] text-graphite-muted">
                    <span className="font-medium text-graphite tabular-nums">
                      {activeCase.patientLabel} · {activeCase.visits}
                    </span>
                    <span className="tabular-nums">
                      Сравнение: {roundedPos}% до / {100 - roundedPos}% после
                    </span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
