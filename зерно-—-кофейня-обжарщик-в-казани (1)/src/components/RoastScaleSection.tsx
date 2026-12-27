import React, { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import {
  BEANS_ROAST_IMAGE,
  CAFE_INFO,
  HERO_IMAGE,
  RoastCategory,
  getLatestRoastDateLabel,
} from '../data/coffeeData';
import {
  EdgeArtwork,
  RoasterySeal,
  ScrollReveal,
  SectionRails,
} from './EditorialAccents';

export const RoasteryUtilityStrip: React.FC = () => {
  const latestRoastDate = getLatestRoastDateLabel();

  const items = [
    { title: 'Обжарка раз в 7 дней', note: `Свежая партия от ${latestRoastDate}` },
    { title: 'Бесплатный помол', note: 'Под турку, фильтр или кофемашину' },
    { title: 'По Казани за 2 часа', note: 'Бесплатно при заказе от 1 500 ₽' },
    { title: 'СДЭК по всей России', note: 'Бесплатно от 3 пачек (750 г)' },
  ];

  return (
    <div className="w-full kraft-sand-surface border-b border-[#D6C6AE]">
      <div className="w-full xl:px-11">
        <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x divide-[#D6C6AE] xl:border-x xl:border-[#D6C6AE] px-5 sm:px-8 lg:px-12 xl:px-0">
          {items.map((item, idx) => (
            <div
              key={item.title}
              className={`py-4 sm:py-5 ${
                idx < 2 ? 'border-b lg:border-b-0 border-[#D6C6AE]' : ''
              } ${
                idx % 2 === 0
                  ? 'pr-4 lg:pr-6 xl:px-8 2xl:px-12'
                  : 'pl-4 lg:px-6 xl:px-8 2xl:px-12'
              } ${idx === 0 ? 'lg:pl-0 xl:pl-12 2xl:pl-16' : ''} ${
                idx === 2 ? 'lg:pl-6 xl:pl-8 2xl:pl-12' : ''
              } ${idx === 3 ? 'lg:pr-0 xl:pr-12 2xl:pr-16' : ''}`}
            >
              <div className="text-xs sm:text-sm font-semibold text-[#261710]">
                {item.title}
              </div>
              <div className="text-[11px] sm:text-xs text-[#6E5242] mt-0.5 leading-snug">
                {item.note}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface RoastScaleSectionProps {
  selectedFilter: 'all' | RoastCategory;
  onSelectFilter: (filter: 'all' | RoastCategory) => void;
  totalCount: number;
  visibleCount: number;
}

const ROAST_ZONES: {
  id: RoastCategory;
  label: string;
  hint: string;
  delayMs: number;
}[] = [
  {
    id: 'light',
    label: 'Светлая',
    hint: 'Фильтр и V60',
    delayMs: 120,
  },
  {
    id: 'medium-light',
    label: 'Светло-средняя',
    hint: 'Универсальная',
    delayMs: 380,
  },
  {
    id: 'medium',
    label: 'Средняя',
    hint: 'Кофемашина и молоко',
    delayMs: 660,
  },
  {
    id: 'dark',
    label: 'Тёмная',
    hint: 'Турка и эспрессо',
    delayMs: 920,
  },
];

const ACTIVE_SEGMENT_CLASSES: Record<'all' | RoastCategory, string> = {
  all: 'translate-x-0 opacity-0',
  light: 'translate-x-0 opacity-100',
  'medium-light': 'translate-x-full opacity-100',
  medium: 'translate-x-[200%] opacity-100',
  dark: 'translate-x-[300%] opacity-100',
};

export const RoastScaleSection: React.FC<RoastScaleSectionProps> = ({
  selectedFilter,
  onSelectFilter,
  totalCount,
  visibleCount,
}) => {
  const scaleBlockRef = useRef<HTMLDivElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const latestRoastDate = getLatestRoastDateLabel();

  useEffect(() => {
    const block = scaleBlockRef.current;
    const curtain = curtainRef.current;
    if (!block || !curtain) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const setFilled = (filled: boolean, animate: boolean) => {
      curtain.style.transition = animate
        ? 'transform 1200ms cubic-bezier(0.22, 1, 0.36, 1)'
        : 'none';
      curtain.style.transform = filled ? 'scaleX(0)' : 'scaleX(1)';

      for (let i = 0; i < ROAST_ZONES.length; i += 1) {
        const btn = labelRefs.current[i];
        if (!btn) continue;
        btn.style.transition = animate
          ? `opacity 460ms ease-out ${ROAST_ZONES[i].delayMs}ms`
          : 'none';
        btn.style.opacity = filled ? '1' : '0.36';
      }
    };

    if (prefersReduced) {
      setFilled(true, false);
      return;
    }

    let isFilled = false;
    setFilled(false, false);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (!entry.isIntersecting) {
          if (isFilled) {
            isFilled = false;
            setFilled(false, false);
          }
        } else if (entry.intersectionRatio >= 0.75 && !isFilled) {
          isFilled = true;
          // Ensure initial scaleX(1) state is committed before starting the sweep transition
          void curtain.offsetWidth;
          setFilled(true, true);
        }
      },
      { rootMargin: '-60px 0px -12px 0px', threshold: [0, 0.75] }
    );

    observer.observe(block);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="w-full max-w-[1760px] mx-auto">
      {/* Consistent left-aligned editorial catalog header */}
      <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm font-medium text-[#A14424]">
            Каталог зерна · обжарка от {latestRoastDate}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold text-[#261710] leading-[1.08] tracking-tight mt-1.5 text-balance">
            Шесть сортов свежей обжарки
          </h2>
        </div>

        <p className="text-sm text-[#593E30] max-w-sm leading-relaxed">
          Наведите на пачку или нажмите «Профиль вкуса», чтобы посмотреть
          регион, обработку и баланс чашки.
        </p>
      </ScrollReveal>

      {/* Seamless border-ruled roast scale directly on the kraft canvas */}
      <div className="border-y border-[#D6C6AE] py-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#593E30] mb-3.5">
          <span className="font-medium">
            Светлая · ягоды и цветочная кислотность
          </span>
          <span className="text-[#7C6050] tabular-nums">
            {selectedFilter === 'all'
              ? `Шкала обжарки · ${totalCount} сортов`
              : `Показано ${visibleCount} из ${totalCount}`}
          </span>
          <span className="font-medium">Тёмная · шоколад и плотность</span>
        </div>

        {/* Observed track + labels block: fills 0->100% on every viewport entry, resets silently off-screen */}
        <div ref={scaleBlockRef}>
          <div className="relative pt-0.5 pb-1">
            <div className="relative h-3.5 sm:h-4 w-full rounded-full bg-[#E5D7C0] overflow-hidden border border-[#CFC0A7]">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(90deg,#DFB883_0%,#C89056_28%,#935A34_56%,#56301C_80%,#26140C_100%)]"
              />
              <div
                ref={curtainRef}
                aria-hidden="true"
                className="absolute inset-0 bg-[#E5D7C0] origin-right scale-x-100 motion-reduce:scale-x-0 will-change-transform"
              />
              {/* Subtle 4-zone divider hairlines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-4 divide-x divide-[#FBF7EE]/45"
              >
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>

            {/* Crisp underline marker highlighting the active roast segment */}
            <div
              aria-hidden="true"
              className="relative h-1 w-full mt-1.5 overflow-hidden"
            >
              <span
                className={`absolute top-0 bottom-0 left-0 w-1/4 rounded-full bg-[#C05633] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${ACTIVE_SEGMENT_CLASSES[selectedFilter]}`}
              />
            </div>
          </div>

          {/* 4 aligned scale stop labels illuminated sequentially as the sweep fills */}
          <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-0">
            {ROAST_ZONES.map((zone, idx) => {
              const isSelected = selectedFilter === zone.id;
              return (
                <button
                  key={zone.id}
                  ref={(el) => {
                    labelRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() =>
                    onSelectFilter(isSelected ? 'all' : zone.id)
                  }
                  aria-pressed={isSelected}
                  className="group text-left sm:text-center px-1.5 py-1 rounded-sm cursor-pointer opacity-35 motion-reduce:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C05633]"
                >
                  <span
                    className={`block text-xs sm:text-[13px] font-semibold transition-colors ${
                      isSelected
                        ? 'text-[#A14424]'
                        : 'text-[#261710] group-hover:text-[#A14424]'
                    }`}
                  >
                    {zone.label}
                  </span>
                  <span className="block text-[11px] text-[#7C6050] mt-0.5">
                    {zone.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact single-line segmented filter controls */}
        <div className="mt-5 pt-4 border-t border-[#E4D6C0] flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Фильтр по степени обжарки"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md sm:rounded-full bg-[#EAE0CE]"
          >
            <button
              type="button"
              onClick={() => onSelectFilter('all')}
              aria-pressed={selectedFilter === 'all'}
              className={`px-3.5 py-1.5 rounded-sm sm:rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C05633] ${
                selectedFilter === 'all'
                  ? 'bg-[#261710] text-[#FBF7EE]'
                  : 'text-[#593E30] hover:text-[#261710]'
              }`}
            >
              Все {totalCount} сортов
            </button>
            {ROAST_ZONES.map((zone) => {
              const isSelected = selectedFilter === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectFilter(zone.id)}
                  aria-pressed={isSelected}
                  className={`px-3.5 py-1.5 rounded-sm sm:rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C05633] ${
                    isSelected
                      ? 'bg-[#261710] text-[#FBF7EE]'
                      : 'text-[#593E30] hover:text-[#261710]'
                  }`}
                >
                  {zone.label}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-[#7C6050]">
            Пачки по 250 г с клапаном дегазации
          </span>
        </div>
      </div>
    </div>
  );
};

export const RoasteryStorySection: React.FC = () => {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const markError = (key: string) =>
    setImgErrors((prev) => ({ ...prev, [key]: true }));

  return (
    <section
      id="about"
      aria-label="О нашей ростерии"
      className="relative overflow-x-clip scroll-mt-16 w-full kraft-dark-surface text-[#FBF7EE] border-y border-[#3D271C]"
    >
      {/* Scroll-rotating circular roastery stamp straddling the light/dark section seam */}
      <RoasterySeal className="absolute -top-12 sm:-top-[57px] lg:-top-[66px] right-5 sm:right-10 lg:left-[41.666%] lg:right-auto lg:-translate-x-1/2 z-30" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      >
        <EdgeArtwork variant="story" tone="dark" />
      </div>

      <SectionRails
        sectionNumber="03"
        leftLabel="Ростерия"
        tone="dark"
        hideRight
      />

      <div className="relative z-10 w-full xl:pl-11">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Left: Story, animated count-up metrics, 2GIS CTA */}
          <ScrollReveal className="lg:col-span-5 px-5 sm:px-8 lg:pl-12 xl:pl-12 2xl:pl-16 lg:pr-10 xl:pr-14 pt-18 pb-12 lg:py-24">
            <p className="text-xs sm:text-sm font-medium text-[#E3B59B] tracking-wide">
              Ростерия на Профсоюзной, 18
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.95rem] font-semibold text-[#FBF7EE] leading-[1.06] tracking-tight mt-2 text-balance">
              Настоящий вкус свежей обжарки
            </h2>
            <p className="text-sm sm:text-base text-[#EADEC9]/90 leading-relaxed mt-4 tracking-[0.01em] max-w-lg">
              Настраиваем профиль под каждый лот отдельно и не храним зерно на
              складе. Обжариваем по понедельникам и четвергам — раз в 7 дней на
              полку попадает новая партия с точной датой и живым ароматом.
            </p>

            <div className="mt-8 pt-7 border-t border-[#EADEC9]/20 grid grid-cols-3 divide-x divide-[#EADEC9]/20 max-w-lg">
              <div className="pr-3 sm:pr-5">
                <div className="font-display text-3xl sm:text-4xl font-semibold text-[#FBF7EE] tabular-nums">
                  7 дн.
                </div>
                <div className="text-xs text-[#D6C6AE] mt-1 leading-snug">
                  цикл свежей обжарки
                </div>
              </div>
              <div className="px-3 sm:px-5">
                <div className="font-display text-3xl sm:text-4xl font-semibold text-[#FBF7EE] tabular-nums">
                  2 ч.
                </div>
                <div className="text-xs text-[#D6C6AE] mt-1 leading-snug">
                  доставка по Казани
                </div>
              </div>
              <div className="pl-3 sm:pl-5">
                <div className="font-display text-3xl sm:text-4xl font-semibold text-[#FBF7EE] tabular-nums">
                  100%
                </div>
                <div className="text-xs text-[#D6C6AE] mt-1 leading-snug">
                  арабика спешелти
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={CAFE_INFO.twoGisUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C05633] text-[#FBF7EE] text-sm font-semibold hover:bg-[#A14424] active:translate-y-px transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBF7EE]"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Зайти в кофейню</span>
              </a>
              <span className="text-xs text-[#CBB89D]">
                {CAFE_INFO.hoursDaily}
              </span>
            </div>
          </ScrollReveal>

          {/* Right: Staggered 2-photo editorial diptych bleeding flush to the right viewport edge */}
          <div className="lg:col-span-7 px-5 sm:px-8 lg:pl-4 lg:pr-0 pb-14 lg:py-20">
            <div className="grid grid-cols-12 gap-3.5 sm:gap-5 items-start">
              <div className="col-span-7 aspect-[4/4.3] rounded-sm overflow-hidden border border-[#3E281D] bg-[#1E1009] lg:-mt-4">
                {!imgErrors.beans ? (
                  <img
                    src={BEANS_ROAST_IMAGE}
                    alt="Свежеобжаренные кофейные зёрна крупным планом в охладительном лотке ростера"
                    referrerPolicy="no-referrer"
                    onError={() => markError('beans')}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-[#EADEC9] font-display text-xl">
                    Свежая обжарка
                  </div>
                )}
              </div>

              <div className="col-span-5 aspect-[4/4.85] rounded-sm lg:rounded-r-none overflow-hidden border border-[#3E281D] lg:border-r-0 bg-[#1E1009] mt-6 sm:mt-8 lg:mt-12">
                {!imgErrors.cup ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Чашка свежезаваренного чёрного кофе с обжаренными зёрнами на столе"
                    referrerPolicy="no-referrer"
                    onError={() => markError('cup')}
                    className="w-full h-full object-cover object-[66%_62%]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-[#EADEC9] font-display text-xl">
                    Зерно · Казань
                  </div>
                )}
              </div>
            </div>

            <p className="text-xs text-[#CBB89D] mt-4 lg:mt-2 lg:max-w-lg lg:pr-12 leading-relaxed">
              Дату обжарки ставим на каждую пачку перед отправкой. Если нужен
              помол под турку, фильтр или рожок — намелем бесплатно прямо перед
              выездом курьера.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
