import { useId } from 'react';

interface ClinicWordmarkProps {
  /** Exact brand text (e.g. "Белая линия") rendered without modification */
  brand: string;
  size?: 'header' | 'footer';
  className?: string;
}

/**
 * Bespoke luxury editorial wordmark for «Белая линия».
 * Pairs upright architectural Cormorant Garamond («Белая») with flowing deep-teal
 * italic calligraphy («линия») anchored by a tapered twin-strand "white line" flourish
 * that echoes the sweeping orbit in ClinicLogo and the hero stage.
 */
export function ClinicWordmark({
  brand,
  size = 'header',
  className = '',
}: ClinicWordmarkProps) {
  const uid = useId().replace(/:/g, '');
  const ribbonGradId = `${uid}-ribbon`;
  const whiteCoreId = `${uid}-core`;
  const echoGradId = `${uid}-echo`;
  const sheenGradId = `${uid}-sheen`;
  const ribbonClipId = `${uid}-clip`;

  const spaceIndex = brand.indexOf(' ');
  const firstWord = spaceIndex === -1 ? brand : brand.slice(0, spaceIndex);
  const secondWord = spaceIndex === -1 ? '' : brand.slice(spaceIndex + 1);

  const isFooter = size === 'footer';
  const firstSize = isFooter
    ? 'text-[29px] sm:text-[33px]'
    : 'text-[23px] sm:text-[27px]';
  const secondSize = isFooter
    ? 'text-[31px] sm:text-[36px]'
    : 'text-[25px] sm:text-[29px]';
  const lineHeightClass = isFooter ? 'h-[9px] sm:h-[10px]' : 'h-[7.5px] sm:h-[8.5px]';

  // Sculpted closed tapered ribbon: whisper-thin under «Белая», swelling into a smile-arc under «линия»
  const ribbonPath =
    'M 1 6.25 C 36 6.3 64 6.45 84 6.6 C 118 7.0 150 6.5 177.5 1.1 C 151 8.4 119 9.5 84 8.2 C 64 7.5 36 7.05 1 6.85 Z';

  return (
    <span
      className={`clinic-wordmark-text relative -mt-[1px] inline-flex shrink-0 flex-col whitespace-nowrap leading-none select-none ${className}`.trim()}
    >
      <span className="block leading-[0.88] tracking-[0.012em]">
        <span
          className={`clinic-wordmark-first inline font-semibold tracking-[0.02em] ${firstSize}`}
        >
          {firstWord}
        </span>
        {secondWord ? (
          <>
            {' '}
            <span
              className={`clinic-wordmark-second -ml-[0.06em] -mr-[0.16em] inline pb-[0.04em] pl-[0.03em] pr-[0.16em] font-semibold italic tracking-[0.005em] ${secondSize}`}
            >
              {secondWord}
            </span>
          </>
        ) : null}
      </span>

      {/* Signature tapered «белая линия» twin-strand arc with embedded luminous inner core */}
      <svg
        viewBox="0 0 180 12"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className={`mt-[2px] block w-full overflow-visible ${lineHeightClass}`}
      >
        <defs>
          <linearGradient id={ribbonGradId} x1="0" y1="6" x2="180" y2="3" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#086b65" stopOpacity="0.16" />
            <stop offset="34%" stopColor="#0b827a" stopOpacity="0.46" />
            <stop offset="52%" stopColor="#043f3b" stopOpacity="0.95" />
            <stop offset="76%" stopColor="#086b65" stopOpacity="0.98" />
            <stop offset="93%" stopColor="#35a99a" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#9fd8cc" stopOpacity="0.28" />
          </linearGradient>

          <linearGradient id={whiteCoreId} x1="80" y1="7" x2="176" y2="2" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="28%" stopColor="#e6faf6" stopOpacity="0.65" />
            <stop offset="68%" stopColor="#ffffff" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.15" />
          </linearGradient>

          <linearGradient id={echoGradId} x1="82" y1="10" x2="179" y2="4" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5ec6b6" stopOpacity="0" />
            <stop offset="30%" stopColor="#5ec6b6" stopOpacity="0.65" />
            <stop offset="74%" stopColor="#0d857d" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#9fd8cc" stopOpacity="0.18" />
          </linearGradient>

          <linearGradient id={sheenGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          <clipPath id={ribbonClipId}>
            <path d={ribbonPath} />
          </clipPath>
        </defs>

        {/* Primary sculpted deep-emerald tapered line */}
        <path d={ribbonPath} fill={`url(#${ribbonGradId})`} />

        {/* Razor-thin luminous "white line" filament nestled inside the arc's crest */}
        <path
          d="M 86 7.35 C 119 8.15 150 7.45 175 2.05"
          stroke={`url(#${whiteCoreId})`}
          strokeWidth="0.65"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Delicate companion gossamer hairline echoing the paired orbital arcs around the tooth */}
        <path
          d="M 88 9.95 C 122 11.45 152 10.35 178.5 3.65"
          stroke={`url(#${echoGradId})`}
          strokeWidth="0.85"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="clinic-wordmark-echo"
        />

        {/* Compositor-only pearlescent light glide along the ribbon on hover/focus */}
        <g clipPath={`url(#${ribbonClipId})`}>
          <rect
            x="0"
            y="0"
            width="64"
            height="12"
            fill={`url(#${sheenGradId})`}
            className="clinic-wordmark-sheen"
          />
        </g>
      </svg>
    </span>
  );
}
