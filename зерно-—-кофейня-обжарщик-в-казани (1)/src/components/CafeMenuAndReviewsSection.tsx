import React, { useId, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import {
  BARISTA_IMAGE,
  CAFE_INFO,
  CAFE_MENU,
  CUSTOMER_REVIEWS,
  CafeDrink,
  DrinkLayerTone,
} from '../data/coffeeData';
import { ScatteredBeans } from './ScatteredBeans';
import {
  EdgeArtwork,
  ScrollReveal,
  SectionRails,
} from './EditorialAccents';

const LAYER_HEX: Record<DrinkLayerTone, string> = {
  espresso: '#2B180F',
  crema: '#B87A45',
  filter: '#5E3219',
  water: '#D8CFC2',
  milk: '#EADAC2',
  foam: '#FAF4EA',
  cream: '#F2E2C4',
  tonic: '#C9D3C0',
  ice: '#E2E7DF',
};

const LAYER_SWATCH_CLASS: Record<DrinkLayerTone, string> = {
  espresso: 'bg-[#2B180F]',
  crema: 'bg-[#B87A45]',
  filter: 'bg-[#5E3219]',
  water: 'bg-[#D8CFC2]',
  milk: 'bg-[#EADAC2]',
  foam: 'bg-[#FAF4EA]',
  cream: 'bg-[#F2E2C4]',
  tonic: 'bg-[#C9D3C0]',
  ice: 'bg-[#E2E7DF]',
};

const DrinkRatioPreview: React.FC<{ drink: CafeDrink }> = ({ drink }) => {
  const clipId = useId();
  const isCold = drink.servingTemp === 'холодный';

  // Compute stacked vertical SVG rects matched to exact clipped interior height
  const vesselTop = isCold ? 12 : 16;
  const vesselHeight = isCold ? 56 : 51;
  let currentY = vesselTop + vesselHeight;
  const verticalLayers = drink.layers.map((layer) => {
    const h = (layer.ratio / 100) * vesselHeight;
    currentY -= h;
    return { ...layer, y: currentY, h };
  });

  // Compute horizontal stacked proportion bar (width=200)
  let currentX = 0;
  const horizontalLayers = drink.layers.map((layer) => {
    const w = (layer.ratio / 100) * 200;
    const x = currentX;
    currentX += w;
    return { ...layer, x, w };
  });

  return (
    <div
      aria-live="polite"
      className="mt-6 p-4 sm:p-5 bg-[#FBF7EE] border border-[#D6C6AE] rounded-sm flex items-center gap-4 sm:gap-5"
    >
      {/* Minimalist matte cup / glass cross-section with bottom-up fill animation */}
      <div className="w-16 h-[72px] shrink-0 flex items-center justify-center">
        <svg
          viewBox="0 0 76 76"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <clipPath id={clipId}>
              {isCold ? (
                <path d="M16 12 H56 L51 64 C50.7 66.4 48.7 68 46.3 68 H25.7 C23.3 68 21.3 66.4 21 64 Z" />
              ) : (
                <path d="M11 16 H53 V43 C53 56.8 43.6 67 32 67 C20.4 67 11 56.8 11 43 Z" />
              )}
            </clipPath>
          </defs>

          {/* Subtle vessel interior backdrop */}
          {isCold ? (
            <path
              d="M16 12 H56 L51 64 C50.7 66.4 48.7 68 46.3 68 H25.7 C23.3 68 21.3 66.4 21 64 Z"
              fill="#EFE4D2"
            />
          ) : (
            <path
              d="M11 16 H53 V43 C53 56.8 43.6 67 32 67 C20.4 67 11 56.8 11 43 Z"
              fill="#EFE4D2"
            />
          )}

          {/* Stacked drink layers */}
          <g clipPath={`url(#${clipId})`}>
            <g key={drink.id} className="animate-cup-fill">
              {verticalLayers.map((layer, idx) => (
                <rect
                  key={`${drink.id}-${layer.label}-${idx}`}
                  x="0"
                  y={layer.y.toFixed(2)}
                  width="76"
                  height={(layer.h + 0.6).toFixed(2)}
                  fill={LAYER_HEX[layer.tone]}
                />
              ))}
              {verticalLayers.slice(1).map((layer, idx) => (
                <line
                  key={`sep-${idx}`}
                  x1="8"
                  x2="60"
                  y1={(layer.y + layer.h).toFixed(2)}
                  y2={(layer.y + layer.h).toFixed(2)}
                  stroke="#261710"
                  strokeOpacity="0.16"
                  strokeWidth="0.7"
                />
              ))}
            </g>
          </g>

          {/* Crisp vessel outline & optional cup handle */}
          {isCold ? (
            <path
              d="M16 12 H56 L51 64 C50.7 66.4 48.7 68 46.3 68 H25.7 C23.3 68 21.3 66.4 21 64 Z"
              fill="none"
              stroke="#261710"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          ) : (
            <>
              <path
                d="M11 16 H53 V43 C53 56.8 43.6 67 32 67 C20.4 67 11 56.8 11 43 Z"
                fill="none"
                stroke="#261710"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M53 24 H58.5 C63.5 24 67 27.6 67 32.5 C67 37.4 63.5 41 58.5 41 H53"
                fill="none"
                stroke="#261710"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <line
                x1="16"
                y1="71"
                x2="48"
                y2="71"
                stroke="#C05633"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </>
          )}
        </svg>
      </div>

      {/* Ratio details & unboxed legend */}
      <div key={drink.id} className="flex-1 min-w-0 animate-panel-swap">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2 min-w-0">
            <span className="font-display text-xl sm:text-2xl font-bold text-[#261710] leading-none">
              {drink.name}
            </span>
            <span className="text-xs text-[#7C6050] tabular-nums">
              {drink.volume}
            </span>
          </div>
          <span className="text-[11px] text-[#7C6050]">
            Пропорции · {drink.servingTemp} · {drink.intensity.toLowerCase()}
          </span>
        </div>

        <svg
          viewBox="0 0 200 8"
          preserveAspectRatio="none"
          className="w-full h-2 mt-2.5 rounded-full overflow-hidden border border-[#CFC0A7]"
          aria-hidden="true"
        >
          {horizontalLayers.map((layer, idx) => (
            <rect
              key={`bar-${idx}`}
              x={layer.x.toFixed(2)}
              y="0"
              width={(layer.w + 0.5).toFixed(2)}
              height="8"
              fill={LAYER_HEX[layer.tone]}
            />
          ))}
        </svg>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#593E30]">
          {drink.layers.map((layer) => (
            <span
              key={layer.label}
              className="inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span
                aria-hidden="true"
                className={`w-2.5 h-2.5 rounded-[2px] border border-[#261710]/20 shrink-0 ${LAYER_SWATCH_CLASS[layer.tone]}`}
              />
              <span>{layer.label}</span>
              <span className="text-[#7C6050] tabular-nums">{layer.ratio}%</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const CafeMenuAndReviewsSection: React.FC = () => {
  const [imgError, setImgError] = useState(false);
  const [activeDrinkId, setActiveDrinkId] = useState<string>('cappuccino');

  const activeDrink =
    CAFE_MENU.find((d) => d.id === activeDrinkId) ?? CAFE_MENU[0];

  return (
    <section
      id="cafe-menu"
      className="relative overflow-hidden scroll-mt-16 w-full kraft-grain-bg"
    >
      <EdgeArtwork variant="cafe" tone="light" />
      <ScatteredBeans variant="cafe" tone="light" />

      {/* Top Split: Full-bleed edge-to-edge barista photo on left + interactive 8-drink menu on right */}
      <div className="relative z-10 w-full border-b border-[#D6C6AE]">
        <SectionRails tone="light" hideLeft />
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Flush-to-edge barista hands pouring photograph */}
          <div className="lg:col-span-5 relative min-h-[360px] sm:min-h-[440px] lg:min-h-[680px] bg-[#3A251A] lg:border-r border-[#D6C6AE] overflow-hidden">
            {!imgError ? (
              <img
                src={BARISTA_IMAGE}
                alt="Руки бариста наливают молоко в керамическую чашку капучино на дубовой стойке кофейни Зерно"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="absolute inset-0 w-full h-full object-cover object-[56%_52%]"
              />
            ) : (
              <div className="absolute inset-0 w-full h-full flex items-center justify-center p-8 text-[#FBF7EE] bg-[#3A251A]">
                <span className="font-display text-2xl">
                  Кофейня «Зерно» · {CAFE_INFO.address}
                </span>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1B0F09]/92 via-[#1B0F09]/50 to-transparent p-6 sm:p-8 lg:p-10 flex flex-wrap items-end justify-between gap-4">
              <div className="text-[#FBF7EE]">
                <div className="text-xs text-[#EADEC9]">
                  {CAFE_INFO.city} · {CAFE_INFO.address}
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold mt-0.5 leading-tight">
                  Попробовать чашку у стойки
                </div>
              </div>

              <a
                href={CAFE_INFO.twoGisUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C05633] text-[#FBF7EE] text-xs sm:text-sm font-semibold hover:bg-[#A14424] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBF7EE]"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Открыть в 2ГИС</span>
              </a>
            </div>
          </div>

          {/* Right: Borderless editorial 8-drink cafe menu with live cup-ratio chart */}
          <div className="lg:col-span-7 xl:pr-11 flex flex-col justify-between">
            <div className="w-full px-5 sm:px-8 lg:px-10 xl:px-14 2xl:px-20 py-12 md:py-16 lg:py-18 flex-1 flex flex-col justify-between">
              <div>
                <ScrollReveal>
                  <p className="text-xs sm:text-sm font-medium text-[#A14424]">
                    Кофейня · {CAFE_INFO.hoursDaily}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.7rem] font-semibold text-[#261710] leading-[1.08] tracking-tight mt-1.5 text-balance">
                    Меню напитков в кофейне
                  </h2>
                  <p className="text-sm sm:text-base text-[#593E30] mt-2 max-w-xl leading-relaxed">
                    Варим на зерне собственной обжарки. Наведите или нажмите на
                    напиток, чтобы посмотреть пропорции слоёв в чашке.
                  </p>
                </ScrollReveal>

                <ul className="mt-6 divide-y divide-[#DFD1BC] border-y border-[#D6C6AE]">
                  {CAFE_MENU.map((drink) => {
                    const isActive = drink.id === activeDrink.id;
                    return (
                      <li key={drink.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveDrinkId(drink.id)}
                          onFocus={() => setActiveDrinkId(drink.id)}
                          onClick={() => setActiveDrinkId(drink.id)}
                          aria-pressed={isActive}
                          className={`group w-full text-left py-3 px-3 rounded-sm transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C05633] ${
                            isActive
                              ? 'bg-[#EAE0CE]/80'
                              : 'hover:bg-[#EFE4D2]/55'
                          }`}
                        >
                          <div className="flex items-baseline gap-2">
                            <span
                              className={`font-medium text-sm sm:text-base transition-colors duration-150 shrink-0 ${
                                isActive
                                  ? 'text-[#A14424]'
                                  : 'text-[#261710] group-hover:text-[#A14424]'
                              }`}
                            >
                              {drink.name}
                            </span>
                            <span className="text-xs text-[#7C6050] tabular-nums shrink-0">
                              {drink.volume}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`hidden sm:block flex-1 border-b border-dotted mx-2 -translate-y-1 transition-colors duration-150 ${
                                isActive
                                  ? 'border-[#C05633]/55'
                                  : 'border-[#CBB89D]'
                              }`}
                            />
                            <ArrowRight
                              aria-hidden="true"
                              className={`hidden sm:block w-3.5 h-3.5 shrink-0 self-center text-[#C05633] transition-[opacity,transform] duration-200 ${
                                isActive
                                  ? 'opacity-100 translate-x-0'
                                  : 'opacity-0 -translate-x-1.5'
                              }`}
                            />
                            <span className="ml-auto sm:ml-1 font-display text-xl font-bold text-[#C05633] tabular-nums whitespace-nowrap shrink-0 leading-none">
                              {drink.price} ₽
                            </span>
                          </div>
                          {drink.note && (
                            <p className="text-xs text-[#7C6050] mt-0.5">
                              {drink.note}
                            </p>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <DrinkRatioPreview drink={activeDrink} />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#593E30]">
                <span>
                  Любой напиток приготовим на миндальном или овсяном молоке ·
                  к эспрессо подаём воду
                </span>
                <span className="font-medium text-[#261710] whitespace-nowrap">
                  {CAFE_INFO.address}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Band: 3 Customer Reviews framed by continuous vertical editorial rails */}
      <div className="relative z-10 w-full">
        <SectionRails
          sectionNumber="04"
          leftLabel="Отзывы гостей"
          tone="light"
        />
        <div className="w-full xl:px-11">
          <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-12 2xl:px-16 py-14 md:py-20">
            <div className="w-full max-w-[1760px] mx-auto">
              <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-[#A14424]">
                    Отзывы постоянных гостей
                  </p>
                  <h3 className="font-display text-3xl sm:text-[2.2rem] font-semibold text-[#261710] leading-tight mt-1 text-balance">
                    Три истории из чашек наших покупателей
                  </h3>
                </div>
                <a
                  href={CAFE_INFO.twoGisUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-[#A14424] hover:text-[#261710] underline underline-offset-4 whitespace-nowrap transition-colors"
                >
                  Все отзывы в 2ГИС →
                </a>
              </ScrollReveal>

              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#D6C6AE]">
                {CUSTOMER_REVIEWS.map((review, idx) => (
                  <blockquote
                    key={review.id}
                    className={`flex flex-col justify-between ${
                      idx === 0
                        ? 'pb-7 md:pb-0 md:pr-8 lg:pr-10'
                        : idx === 1
                          ? 'py-7 md:py-0 md:px-8 lg:px-10'
                          : 'pt-7 md:pt-0 md:pl-8 lg:pl-10'
                    }`}
                  >
                    <p className="text-sm sm:text-[15px] text-[#261710] leading-relaxed">
                      «{review.text}»
                    </p>

                    <footer className="mt-6 pt-4 border-t border-[#E2D4BF]">
                      <div className="font-semibold text-sm text-[#261710]">
                        {review.author}
                      </div>
                      <div className="text-xs text-[#7C6050] mt-0.5">
                        {review.context}
                      </div>
                      <div className="text-xs font-medium text-[#5C6B3C] mt-1.5">
                        Любимый лот: {review.coffeePurchased}
                      </div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
