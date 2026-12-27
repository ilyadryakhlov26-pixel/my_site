import React, { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { CAFE_INFO } from '../data/coffeeData';
import heroTableCupImg from '../assets/images/hero_cup_table_studio_1797460950277.jpg';

const HERO_IMAGE_ALT =
  'Матовая кремово-терракотовая чашка кофе на блюдце на деревянном столе на фоне тёмно-шоколадной стены с мешком зёрен и парящими зёрнами кофе';

const HERO_TITLE_LINES = ['Кофе, который', 'мы обжарили', 'на этой неделе'] as const;

const HERO_SUBTITLE =
  'Раз в 7 дней запускаем ростер на Профсоюзной, 18 — пакуем зерно на пике, чтобы утром в чашке пахло тёплой карамелью, ягодой и живой обжаркой.';

const RisingSteamSvg: React.FC<{ filterId: string }> = ({ filterId }) => (
  <svg
    viewBox="0 0 180 180"
    fill="none"
    className="w-full h-full overflow-visible"
  >
    <defs>
      <filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="2" />
      </filter>
    </defs>
    <g filter={`url(#${filterId})`}>
      <path
        d="M52 168 C 32 132, 70 98, 48 62 C 34 36, 56 16, 46 2"
        stroke="#FBF7EE"
        strokeWidth="4.5"
        strokeLinecap="round"
        className="steam-line-1"
      />
      <path
        d="M92 172 C 112 134, 72 98, 94 58 C 110 30, 86 12, 98 0"
        stroke="#FBF7EE"
        strokeWidth="4"
        strokeLinecap="round"
        className="steam-line-2"
      />
      <path
        d="M132 164 C 116 130, 150 96, 130 64 C 118 40, 138 18, 128 4"
        stroke="#F6EFE2"
        strokeWidth="3.5"
        strokeLinecap="round"
        className="steam-line-3"
      />
    </g>
  </svg>
);

export const HeroSection: React.FC = () => {
  const [isImageFailed, setIsImageFailed] = useState(false);

  const kicker = `Свежая партия · ${CAFE_INFO.city}`;

  return (
    <section
      id="top"
      aria-label="Главный экран кофейни Зерно"
      className="relative w-full min-h-[100svh] md:h-screen md:min-h-[600px] bg-[#1E1009] text-[#FBF7EE] overflow-hidden"
    >
      {/* Full-bleed background photograph (zero darkening over the cup) */}
      {isImageFailed ? (
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 w-full h-full kraft-dark-surface"
        />
      ) : (
        <img
          src={heroTableCupImg}
          alt={HERO_IMAGE_ALT}
          data-hero-cup-img="true"
          onError={() => setIsImageFailed(true)}
          className="hidden md:block absolute inset-0 w-full h-full object-cover object-[64%_50%]"
        />
      )}

      {/* Seamless multi-stop S-curve readability scrim on the left copy zone only (cup stays completely untouched) */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute inset-0 hero-scrim-desktop"
      />

      {/* Smooth top navbar readability feather */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 hero-scrim-top"
      />

      {/* 3 animated SVG steam lines pinned directly above the ceramic cup opening on desktop */}
      {!isImageFailed && (
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute left-[53%] top-[9%] w-[22%] h-[36%] z-[2]"
        >
          <RisingSteamSvg filterId="heroSteamDesktop" />
        </div>
      )}

      {/* Mobile Portrait Layout: stacked text on matching dark-chocolate studio wall + full horizontal table & cup below */}
      <div className="md:hidden relative z-10 w-full min-h-[100svh] flex flex-col justify-between pt-16 sm:pt-20">
        <div className="px-5 sm:px-8 pt-4 pb-3 flex-1 flex flex-col justify-center">
          <p className="font-display italic text-base text-[#EADEC9]/85 font-medium mb-2">
            {kicker}
          </p>
          <p
            role="heading"
            aria-level={1}
            className="font-display font-semibold text-[#FBF7EE] text-[clamp(2.25rem,9vw,3.35rem)] leading-[1.03] tracking-tight text-balance mb-3"
          >
            {HERO_TITLE_LINES.map((line, idx) => (
              <span key={line} className="block">
                {idx === HERO_TITLE_LINES.length - 1 ? (
                  <span className="italic font-medium text-[#EADEC9]">
                    {line}
                  </span>
                ) : (
                  line
                )}
              </span>
            ))}
          </p>
          <p className="text-[15px] text-[#F6EFE2] leading-relaxed max-w-sm mb-6">
            {HERO_SUBTITLE}
          </p>
          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href="#varieties"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#C05633] text-[#FBF7EE] text-[15px] font-semibold hover:bg-[#A14424] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBF7EE]"
            >
              <span>Выбрать зерно</span>
              <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
            </a>
            <a
              href={CAFE_INFO.twoGisUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F6EFE2] border border-[#D6C6AE] text-[#261710] text-[15px] font-semibold hover:bg-[#EADEC9] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C05633]"
            >
              <MapPin className="w-[18px] h-[18px] text-[#C05633]" aria-hidden="true" />
              <span>Открыть в 2ГИС</span>
            </a>
          </div>
        </div>

        {/* Mobile cup-on-table photo anchored directly to bottom with definite viewport height */}
        <div className="relative w-full h-[44svh] min-h-[240px] max-h-[390px] shrink-0 overflow-hidden bg-[#1E1009]">
          {isImageFailed ? (
            <div aria-hidden="true" className="w-full h-full kraft-dark-surface" />
          ) : (
            <img
              src={heroTableCupImg}
              alt={HERO_IMAGE_ALT}
              data-hero-cup-img="true"
              onError={() => setIsImageFailed(true)}
              className="w-full h-full object-cover object-[64%_50%]"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-24 hero-scrim-mobile-top"
          />
          {!isImageFailed && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[47%] top-[5%] w-[34%] h-[39%] z-[2]"
            >
              <RisingSteamSvg filterId="heroSteamMobile" />
            </div>
          )}
        </div>
      </div>

      {/* Desktop Left-Aligned Copy (elevated over dark-chocolate wall above the burlap sack & left of the cup) */}
      <div className="hidden md:flex relative z-10 w-full h-full items-center px-10 lg:px-12 xl:px-16 2xl:px-20 pb-32 lg:pb-36 xl:pb-40 pt-20">
        <div className="max-w-[270px] lg:max-w-[395px] xl:max-w-[500px]">
          <p className="font-display italic text-base lg:text-lg text-[#F2E4CE] font-medium tracking-wide mb-3 drop-shadow-[0_1px_8px_rgba(14,6,2,0.85)]">
            {kicker}
          </p>

          <h1 className="font-display font-semibold text-[#FBF7EE] text-[clamp(2.25rem,4.3vw,4.75rem)] leading-[1.02] tracking-tight text-balance mb-5 drop-shadow-[0_2px_14px_rgba(14,6,2,0.55)]">
            {HERO_TITLE_LINES.map((line, idx) => (
              <span key={line} className="block">
                {idx === HERO_TITLE_LINES.length - 1 ? (
                  <span className="italic font-medium text-[#EADEC9]">
                    {line}
                  </span>
                ) : (
                  line
                )}
              </span>
            ))}
          </h1>

          <p className="text-[15px] lg:text-[17px] text-[#F6EFE2] leading-relaxed max-w-sm lg:max-w-md mb-8 drop-shadow-[0_1px_10px_rgba(12,5,2,0.92)]">
            {HERO_SUBTITLE}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#varieties"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#C05633] text-[#FBF7EE] text-base font-semibold shadow-[0_6px_18px_rgba(14,6,2,0.48)] hover:bg-[#A14424] active:translate-y-px transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBF7EE]"
            >
              <span>Выбрать зерно</span>
              <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
            </a>

            <a
              href={CAFE_INFO.twoGisUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#F6EFE2] border border-[#D6C6AE] text-[#261710] text-base font-semibold shadow-[0_6px_18px_rgba(14,6,2,0.48)] hover:bg-[#EADEC9] active:translate-y-px transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C05633]"
            >
              <MapPin className="w-[18px] h-[18px] text-[#C05633]" aria-hidden="true" />
              <span>Открыть в 2ГИС</span>
            </a>
          </div>
        </div>
      </div>

      {/* Crisp thin matte terracotta seam separating hero from cream kraft canvas */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-20 h-1 bg-[#C05633]"
      />
    </section>
  );
};
