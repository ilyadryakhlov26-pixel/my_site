import React, { useState } from 'react';
import { CoffeeVariety } from '../data/coffeeData';

interface CoffeeBagImageProps {
  variety: CoffeeVariety;
  showBadge?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Renders the studio-photographed 250 g kraft coffee pouch (800×700 / aspect 8:7)
 * with a vector letterpress Russian «Зерно°» label blended directly onto the
 * pouch's verified blank ivory cotton label rectangle via mix-blend-multiply.
 */
export const CoffeeBagImage: React.FC<CoffeeBagImageProps> = ({
  variety,
  showBadge = false,
  compact = false,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative w-full aspect-[8/7] overflow-hidden bg-[#EADBC3] select-none ${className}`}
    >
      {!imgError ? (
        <>
          <img
            src={variety.imageUrl}
            alt={variety.imageAlt}
            referrerPolicy="no-referrer"
            loading={compact ? 'lazy' : 'eager'}
            decoding="async"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />

          {/* Printed Russian roastery label aligned inside the normalized blank ivory sticker */}
          <svg
            viewBox="0 0 156 252"
            aria-hidden="true"
            className="pointer-events-none absolute left-[40.25%] top-[39.71%] w-[19.5%] h-[36%] opacity-[0.88]"
          >
            {/* Outer delicate kraft hairline frame */}
            <rect
              x="1"
              y="1"
              width="154"
              height="250"
              fill="none"
              stroke="#261710"
              strokeOpacity="0.22"
              strokeWidth="0.9"
            />

            {/* Top color-coded variety accent band */}
            <rect x="6" y="6" width="144" height="10" fill={variety.labelAccent} />

            {!compact ? (
              <>
                {/* Roastery wordmark */}
                <text
                  x="78"
                  y="40"
                  textAnchor="middle"
                  fill="#1E110A"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontSize="21"
                  fontWeight="700"
                  letterSpacing="0.4"
                >
                  Зерно
                  <tspan fill={variety.labelAccent}>°</tspan>
                </text>
                <text
                  x="78"
                  y="51"
                  textAnchor="middle"
                  fill="#593E30"
                  fontFamily="Manrope, sans-serif"
                  fontSize="6.6"
                  fontWeight="600"
                  letterSpacing="2.2"
                >
                  КАЗАНЬ
                </text>

                <line
                  x1="18"
                  y1="61"
                  x2="138"
                  y2="61"
                  stroke="#261710"
                  strokeOpacity="0.28"
                  strokeWidth="0.8"
                />

                {/* Country */}
                <text
                  x="78"
                  y="79"
                  textAnchor="middle"
                  fill="#6E503F"
                  fontFamily="Manrope, sans-serif"
                  fontSize="7.4"
                  fontWeight="600"
                  letterSpacing="1.6"
                >
                  {variety.country.toUpperCase()}
                </text>

                {/* Two-line variety title */}
                <text
                  x="78"
                  y="104"
                  textAnchor="middle"
                  fill="#1B0F09"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontSize="22"
                  fontWeight="700"
                >
                  {variety.labelLines[0]}
                </text>
                <text
                  x="78"
                  y="125"
                  textAnchor="middle"
                  fill="#1B0F09"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontSize="21"
                  fontWeight="600"
                  fontStyle="italic"
                >
                  {variety.labelLines[1]}
                </text>

                {/* Short accent rule */}
                <line
                  x1="62"
                  y1="138"
                  x2="94"
                  y2="138"
                  stroke={variety.labelAccent}
                  strokeWidth="1.6"
                />

                {/* Stacked tasting notes */}
                {variety.notes.slice(0, 3).map((note, idx) => (
                  <text
                    key={note}
                    x="78"
                    y={156 + idx * 14}
                    textAnchor="middle"
                    fill="#2D1B12"
                    fontFamily="Manrope, sans-serif"
                    fontSize="8.8"
                    fontWeight="500"
                  >
                    {note.toLowerCase()}
                  </text>
                ))}

                {/* 5-dot roast intensity meter */}
                <g transform="translate(50, 206)">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <circle
                      key={idx}
                      cx={idx * 14}
                      cy="0"
                      r="3.2"
                      fill={idx < variety.roastDots ? '#261710' : 'none'}
                      stroke="#261710"
                      strokeOpacity={idx < variety.roastDots ? '1' : '0.42'}
                      strokeWidth="1"
                    />
                  ))}
                </g>

                <text
                  x="78"
                  y="221"
                  textAnchor="middle"
                  fill="#593E30"
                  fontFamily="Manrope, sans-serif"
                  fontSize="6.6"
                  fontWeight="600"
                  letterSpacing="0.35"
                >
                  {variety.roastShortLabel} обжарка
                </text>

                <line
                  x1="14"
                  y1="230"
                  x2="142"
                  y2="230"
                  stroke="#261710"
                  strokeOpacity="0.28"
                  strokeWidth="0.8"
                />

                {/* Bottom weight & lot stamp */}
                <text
                  x="16"
                  y="243"
                  textAnchor="start"
                  fill="#261710"
                  fontFamily="Manrope, sans-serif"
                  fontSize="7.4"
                  fontWeight="700"
                >
                  250 г
                </text>
                <text
                  x="140"
                  y="243"
                  textAnchor="end"
                  fill="#593E30"
                  fontFamily="Manrope, sans-serif"
                  fontSize="7.2"
                  fontWeight="600"
                >
                  Лот {variety.lotNumber}
                </text>
              </>
            ) : (
              <>
                <rect x="28" y="42" width="100" height="8" fill="#261710" fillOpacity="0.72" />
                <rect x="20" y="96" width="116" height="12" fill="#261710" fillOpacity="0.82" />
                <rect x="34" y="118" width="88" height="9" fill="#261710" fillOpacity="0.58" />
                <rect x="52" y="146" width="52" height="4" fill={variety.labelAccent} />
                <rect x="32" y="168" width="92" height="5" fill="#261710" fillOpacity="0.4" />
                <rect x="40" y="182" width="76" height="5" fill="#261710" fillOpacity="0.32" />
              </>
            )}
          </svg>
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#E7D8BF] text-[#261710]">
          <div className="w-28 h-36 rounded-sm border border-[#C6B395] bg-[#FBF7EE] p-3 flex flex-col justify-between shadow-sm">
            <div className="text-[10px] font-semibold text-[#A14424]">
              Зерно°
            </div>
            <div>
              <div className="font-display text-base font-bold leading-tight">
                {variety.name}
              </div>
              <div className="text-[10px] text-[#7C6050] mt-1">
                {variety.country}
              </div>
            </div>
            <div className="text-[10px] font-semibold text-[#593E30] pt-1.5 border-t border-[#E4D6C0]">
              250 г
            </div>
          </div>
        </div>
      )}

      {showBadge && variety.badge && (
        <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-xs bg-[#5C6B3C] text-[#FBF7EE] text-[11px] font-semibold tracking-wide">
          {variety.badge}
        </span>
      )}
    </div>
  );
};
