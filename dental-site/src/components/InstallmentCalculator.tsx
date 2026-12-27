import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

interface InstallmentCalculatorProps {
  onApplyCalculation: (summary: string) => void;
}

const MIN_AMOUNT = 10_000;
const MAX_AMOUNT = 300_000;
const STEP_AMOUNT = 2_000;
const TERM_OPTIONS = [6, 12, 24] as const;

type TermOption = (typeof TERM_OPTIONS)[number];

const rubFormatter = new Intl.NumberFormat('ru-RU');

function formatRub(value: number): string {
  return `${rubFormatter.format(value)} ₽`;
}

function formatMonthsLabel(months: TermOption): string {
  return months === 24 ? '24 месяца' : `${months} месяцев`;
}

function useAnimatedNumber(target: number, durationMs = 260): number {
  const [displayed, setDisplayed] = useState(target);
  const currentRef = useRef(target);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      currentRef.current = target;
      setDisplayed(target);
      return;
    }

    const startValue = currentRef.current;
    if (startValue === target) return;

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(startValue + (target - startValue) * eased);

      if (nextValue !== currentRef.current) {
        currentRef.current = nextValue;
        setDisplayed(nextValue);
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
        setDisplayed(target);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [target, durationMs]);

  return displayed;
}

export function InstallmentCalculator({ onApplyCalculation }: InstallmentCalculatorProps) {
  const [amount, setAmount] = useState(72_000);
  const [months, setMonths] = useState<TermOption>(12);

  const exactMonthly = Math.round(amount / months);
  const animatedMonthly = useAnimatedNumber(exactMonthly, 240);
  const progressPercent = ((amount - MIN_AMOUNT) / (MAX_AMOUNT - MIN_AMOUNT)) * 100;

  const sliderStyle = {
    '--range-progress': `${progressPercent}%`,
  } as CSSProperties;

  const handleApply = () => {
    const summary = `Рассрочка 0%: ${formatRub(amount)} на ${months} мес. (${formatRub(exactMonthly)}/мес.)`;
    onApplyCalculation(summary);
  };

  return (
    <section id="installment" className="bg-[#eef6f4]/80 py-14 sm:py-16 lg:py-20">
      <div className="site-shell">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left open-canvas interactive controls (zero boxed card border) */}
          <ScrollReveal className="lg:col-span-7">
            <p className="section-kicker">Рассрочка без переплат</p>
            <h2 className="mt-2.5 text-[clamp(1.9rem,3.3vw,2.85rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-graphite">
              Рассрочка 0% от 10 000 до 300 000 ₽
            </h2>
            <p className="mt-3 max-w-[52ch] text-[15px] leading-[1.64] text-graphite-soft">
              Разделите стоимость лечения, имплантации или брекетов на удобный срок под 0%.
              Оформление занимает 10 минут по паспорту прямо на стойке администратора.
            </p>

            <div className="mt-8 border-t border-mint-line pt-7">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <label
                  htmlFor="installment-amount"
                  className="text-[14.5px] font-semibold text-graphite-soft"
                >
                  Сумма лечения
                </label>
                <span className="font-heading text-[34px] font-semibold leading-none tracking-[-0.03em] text-graphite tabular-nums sm:text-[42px]">
                  {formatRub(amount)}
                </span>
              </div>

              <div className="mt-6">
                <input
                  id="installment-amount"
                  type="range"
                  min={MIN_AMOUNT}
                  max={MAX_AMOUNT}
                  step={STEP_AMOUNT}
                  value={amount}
                  onChange={(event) => setAmount(Number(event.target.value))}
                  style={sliderStyle}
                  aria-valuetext={formatRub(amount)}
                  className="clinic-range"
                />
                <div className="mt-3.5 flex items-center justify-between text-[13px] font-medium text-graphite-muted tabular-nums">
                  <span>10 000 ₽</span>
                  <span className="hidden sm:inline">100 000 ₽</span>
                  <span className="hidden sm:inline">200 000 ₽</span>
                  <span>300 000 ₽</span>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p id="installment-term-label" className="text-[14.5px] font-semibold text-graphite-soft">
                  Срок рассрочки
                </p>

                <div
                  role="radiogroup"
                  aria-labelledby="installment-term-label"
                  className="grid grid-cols-3 gap-2.5 sm:w-[340px]"
                >
                  {TERM_OPTIONS.map((option) => {
                    const selected = option === months;
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setMonths(option)}
                        className={`min-h-[46px] cursor-pointer whitespace-nowrap rounded-[12px] border px-3 text-[14px] ${
                          selected
                            ? 'btn-enamel-primary border-teal-accent bg-teal-accent font-semibold text-white'
                            : 'btn-enamel-light border-mint-line bg-white font-medium text-graphite-soft hover:border-teal-accent/50 hover:text-graphite'
                        }`}
                      >
                        {formatMonthsLabel(option)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right quiet architectural readout separated by subtle hairline instead of a heavy dark card */}
          <ScrollReveal
            delayMs={80}
            className="lg:col-span-5 lg:border-l lg:border-mint-line lg:pl-12"
          >
            <div className="flex flex-col justify-between pt-2 lg:pt-0">
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-teal-accent">
                Ежемесячный платёж
              </p>

              <p
                aria-live="polite"
                aria-atomic="true"
                className="font-heading mt-3 text-[clamp(3rem,5vw,4.25rem)] font-semibold leading-none tracking-[-0.038em] text-teal-deep tabular-nums"
              >
                {formatRub(animatedMonthly)}
              </p>
              <p className="mt-2.5 text-[14.5px] text-graphite-soft">
                в месяц, без первого взноса и страховок
              </p>

              <dl className="mt-7 divide-y divide-mint-line border-y border-mint-line text-[14.5px]">
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="text-graphite-muted">Сумма лечения</dt>
                  <dd className="font-semibold text-graphite tabular-nums">{formatRub(amount)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="text-graphite-muted">Срок</dt>
                  <dd className="font-semibold text-graphite tabular-nums">
                    {formatMonthsLabel(months)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="text-graphite-muted">Переплата</dt>
                  <dd className="font-semibold text-teal-accent tabular-nums">0 ₽ (0%)</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={handleApply}
                className="btn-enamel-primary group mt-7 inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-teal-accent px-6 text-[15px] font-semibold text-white shadow-[var(--shadow-cta)] hover:bg-teal-hover"
              >
                <span>Записаться с этим расчётом</span>
                <ArrowRight
                  className="h-4 w-4 stroke-[2] transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
