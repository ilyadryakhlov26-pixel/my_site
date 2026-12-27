import React from 'react';

type BeanKind = 'sketch' | 'stamp' | 'profile' | 'sprig';
type BeanColor = 'primary' | 'accent' | 'olive';
type BandVariant = 'catalog' | 'choose' | 'story' | 'cafe' | 'delivery' | 'footer';

interface BeanSpec {
  x: number;
  y: number;
  s: number;
  r: number;
  k: BeanKind;
  c?: BeanColor;
  o: number;
}

const EDGE_OPACITY_SCALE = { light: 1.5, dark: 1.48 } as const;
const CENTER_OPACITY_SCALE = { light: 1.45, dark: 1.42 } as const;

interface BandLayout {
  leftH: number;
  rightH: number;
  left: BeanSpec[];
  right: BeanSpec[];
  center: BeanSpec[];
}

interface ScatteredBeansProps {
  variant: BandVariant;
  tone: 'light' | 'dark';
}

const PALETTES = {
  light: {
    primary: '#3B2316',
    accent: '#C05633',
    olive: '#5C6B3C',
  },
  dark: {
    primary: '#EADEC9',
    accent: '#D87A54',
    olive: '#A8B788',
  },
} as const;

const LAYOUTS: Record<BandVariant, BandLayout> = {
  catalog: {
    leftH: 1300,
    rightH: 1300,
    left: [
      { x: 18, y: 88, s: 1.45, r: -34, k: 'sketch', o: 0.13 },
      { x: 74, y: 146, s: 0.72, r: 48, k: 'stamp', c: 'accent', o: 0.11 },
      { x: -6, y: 270, s: 1.05, r: 22, k: 'profile', o: 0.11 },
      { x: 52, y: 392, s: 1.2, r: -118, k: 'sprig', c: 'olive', o: 0.1 },
      { x: 12, y: 540, s: 1.75, r: 16, k: 'sketch', o: 0.12 },
      { x: 82, y: 604, s: 0.64, r: -62, k: 'stamp', o: 0.1 },
      { x: 34, y: 745, s: 0.92, r: 132, k: 'stamp', o: 0.085 },
      { x: -10, y: 890, s: 1.55, r: -48, k: 'profile', o: 0.12 },
      { x: 64, y: 970, s: 0.85, r: 74, k: 'sketch', c: 'accent', o: 0.11 },
      { x: 24, y: 1125, s: 1.35, r: -14, k: 'sketch', o: 0.12 },
      { x: 96, y: 1196, s: 0.68, r: 108, k: 'stamp', o: 0.08 },
    ],
    right: [
      { x: 186, y: 72, s: 1.6, r: 42, k: 'sprig', o: 0.12 },
      { x: 118, y: 158, s: 0.78, r: -56, k: 'stamp', o: 0.09 },
      { x: 204, y: 295, s: 1.25, r: -22, k: 'sketch', c: 'accent', o: 0.11 },
      { x: 142, y: 428, s: 0.95, r: 116, k: 'profile', o: 0.1 },
      { x: 194, y: 565, s: 1.7, r: -68, k: 'sketch', o: 0.12 },
      { x: 128, y: 650, s: 0.62, r: 32, k: 'stamp', c: 'accent', o: 0.1 },
      { x: 178, y: 798, s: 1.12, r: 148, k: 'sketch', o: 0.11 },
      { x: 108, y: 902, s: 0.74, r: -84, k: 'stamp', c: 'olive', o: 0.09 },
      { x: 202, y: 1035, s: 1.48, r: 18, k: 'profile', o: 0.12 },
      { x: 146, y: 1168, s: 0.9, r: -40, k: 'sketch', o: 0.1 },
      { x: 196, y: 1245, s: 0.7, r: 86, k: 'stamp', o: 0.09 },
    ],
    center: [
      { x: 640, y: 68, s: 1.05, r: 28, k: 'sketch', o: 0.075 },
      { x: 890, y: 52, s: 0.68, r: -64, k: 'stamp', c: 'accent', o: 0.065 },
      { x: 1090, y: 142, s: 0.9, r: 112, k: 'profile', o: 0.06 },
      { x: 390, y: 205, s: 0.62, r: -32, k: 'stamp', o: 0.055 },
      { x: 760, y: 395, s: 1.15, r: -46, k: 'sketch', o: 0.055 },
      { x: 520, y: 460, s: 0.72, r: 78, k: 'stamp', o: 0.045 },
      { x: 960, y: 620, s: 0.95, r: 14, k: 'sketch', c: 'olive', o: 0.055 },
      { x: 460, y: 790, s: 0.8, r: -116, k: 'profile', o: 0.05 },
      { x: 820, y: 860, s: 0.66, r: 54, k: 'stamp', c: 'accent', o: 0.055 },
      { x: 620, y: 1090, s: 1.1, r: 36, k: 'sketch', o: 0.055 },
      { x: 1040, y: 1150, s: 0.75, r: -72, k: 'stamp', o: 0.05 },
    ],
  },
  choose: {
    leftH: 640,
    rightH: 640,
    left: [
      { x: 10, y: 92, s: 1.4, r: 26, k: 'sketch', o: 0.13 },
      { x: 72, y: 170, s: 0.68, r: -52, k: 'stamp', c: 'accent', o: 0.11 },
      { x: 26, y: 315, s: 1.1, r: 134, k: 'profile', o: 0.11 },
      { x: -6, y: 472, s: 1.65, r: -28, k: 'sprig', c: 'olive', o: 0.11 },
      { x: 86, y: 558, s: 0.72, r: 64, k: 'stamp', o: 0.09 },
    ],
    right: [
      { x: 196, y: 84, s: 1.5, r: -44, k: 'profile', o: 0.12 },
      { x: 126, y: 162, s: 0.74, r: 38, k: 'sketch', o: 0.1 },
      { x: 184, y: 310, s: 1.3, r: 118, k: 'sketch', c: 'accent', o: 0.11 },
      { x: 138, y: 452, s: 0.66, r: -78, k: 'stamp', o: 0.09 },
      { x: 204, y: 548, s: 1.55, r: 16, k: 'sketch', o: 0.12 },
    ],
    center: [
      { x: 720, y: 78, s: 1.1, r: -24, k: 'sketch', o: 0.07 },
      { x: 980, y: 104, s: 0.74, r: 62, k: 'stamp', c: 'accent', o: 0.065 },
      { x: 540, y: 245, s: 0.78, r: 118, k: 'profile', o: 0.05 },
      { x: 860, y: 515, s: 0.96, r: -56, k: 'sketch', o: 0.055 },
      { x: 430, y: 575, s: 0.64, r: 42, k: 'stamp', o: 0.055 },
      { x: 1120, y: 360, s: 0.82, r: -108, k: 'sketch', c: 'olive', o: 0.055 },
    ],
  },
  story: {
    leftH: 620,
    rightH: 620,
    left: [
      { x: 16, y: 86, s: 1.5, r: -38, k: 'sketch', o: 0.11 },
      { x: 82, y: 148, s: 0.7, r: 54, k: 'profile', c: 'accent', o: 0.13 },
      { x: 8, y: 310, s: 1.15, r: 142, k: 'sketch', o: 0.095 },
      { x: 64, y: 446, s: 1.35, r: -16, k: 'sprig', o: 0.095 },
      { x: 18, y: 548, s: 0.78, r: 84, k: 'stamp', c: 'accent', o: 0.11 },
    ],
    right: [
      { x: 192, y: 78, s: 1.6, r: 34, k: 'sprig', o: 0.1 },
      { x: 134, y: 210, s: 0.74, r: -66, k: 'sketch', c: 'accent', o: 0.12 },
      { x: 202, y: 368, s: 1.4, r: -18, k: 'sketch', o: 0.105 },
      { x: 152, y: 498, s: 0.86, r: 108, k: 'profile', o: 0.09 },
      { x: 196, y: 564, s: 0.64, r: -42, k: 'stamp', c: 'accent', o: 0.11 },
    ],
    center: [
      { x: 560, y: 68, s: 0.92, r: 22, k: 'sketch', o: 0.065 },
      { x: 710, y: 180, s: 0.66, r: -74, k: 'stamp', c: 'accent', o: 0.075 },
      { x: 460, y: 520, s: 1.08, r: 128, k: 'sketch', o: 0.06 },
      { x: 650, y: 548, s: 0.72, r: -28, k: 'profile', o: 0.06 },
    ],
  },
  cafe: {
    leftH: 980,
    rightH: 980,
    left: [
      { x: 14, y: 108, s: 1.5, r: 32, k: 'sketch', o: 0.12 },
      { x: 76, y: 186, s: 0.68, r: -48, k: 'stamp', o: 0.095 },
      { x: -8, y: 372, s: 1.28, r: -112, k: 'profile', c: 'accent', o: 0.1 },
      { x: 54, y: 538, s: 1.15, r: 24, k: 'sketch', o: 0.11 },
      { x: 16, y: 718, s: 1.6, r: -36, k: 'sprig', c: 'olive', o: 0.105 },
      { x: 84, y: 846, s: 0.76, r: 92, k: 'stamp', o: 0.09 },
    ],
    right: [
      { x: 190, y: 86, s: 1.55, r: -26, k: 'sketch', o: 0.125 },
      { x: 124, y: 164, s: 0.72, r: 58, k: 'stamp', c: 'accent', o: 0.11 },
      { x: 204, y: 322, s: 1.18, r: 138, k: 'profile', o: 0.11 },
      { x: 142, y: 478, s: 0.9, r: -72, k: 'sketch', c: 'olive', o: 0.1 },
      { x: 188, y: 654, s: 1.65, r: 18, k: 'sketch', o: 0.12 },
      { x: 126, y: 782, s: 0.68, r: -54, k: 'stamp', o: 0.09 },
      { x: 198, y: 902, s: 1.2, r: 76, k: 'profile', c: 'accent', o: 0.105 },
    ],
    center: [
      { x: 880, y: 72, s: 1.05, r: -32, k: 'sketch', o: 0.065 },
      { x: 1140, y: 118, s: 0.74, r: 48, k: 'stamp', c: 'accent', o: 0.06 },
      { x: 670, y: 310, s: 0.72, r: 112, k: 'profile', o: 0.05 },
      { x: 980, y: 575, s: 1.12, r: 24, k: 'sketch', o: 0.06 },
      { x: 520, y: 665, s: 0.8, r: -68, k: 'stamp', c: 'olive', o: 0.055 },
      { x: 820, y: 715, s: 0.68, r: 84, k: 'sketch', o: 0.06 },
      { x: 1090, y: 895, s: 0.92, r: -42, k: 'profile', o: 0.05 },
      { x: 390, y: 905, s: 0.66, r: 36, k: 'stamp', c: 'accent', o: 0.055 },
    ],
  },
  delivery: {
    leftH: 340,
    rightH: 340,
    left: [
      { x: 18, y: 78, s: 1.4, r: -28, k: 'profile', o: 0.12 },
      { x: 78, y: 162, s: 0.7, r: 64, k: 'stamp', c: 'accent', o: 0.11 },
      { x: 12, y: 268, s: 1.25, r: 124, k: 'sketch', o: 0.115 },
    ],
    right: [
      { x: 194, y: 72, s: 1.48, r: 38, k: 'sketch', o: 0.125 },
      { x: 132, y: 176, s: 0.76, r: -58, k: 'stamp', c: 'olive', o: 0.1 },
      { x: 198, y: 274, s: 1.32, r: -18, k: 'sprig', c: 'accent', o: 0.105 },
    ],
    center: [
      { x: 520, y: 68, s: 0.88, r: 22, k: 'sketch', o: 0.065 },
      { x: 960, y: 272, s: 0.72, r: -46, k: 'stamp', o: 0.055 },
      { x: 420, y: 278, s: 0.96, r: 108, k: 'sketch', o: 0.06 },
      { x: 1110, y: 64, s: 0.68, r: -82, k: 'profile', c: 'accent', o: 0.06 },
    ],
  },
  footer: {
    leftH: 480,
    rightH: 480,
    left: [
      { x: 14, y: 84, s: 1.45, r: 24, k: 'sketch', o: 0.1 },
      { x: 74, y: 196, s: 0.72, r: -62, k: 'stamp', c: 'accent', o: 0.12 },
      { x: 18, y: 342, s: 1.35, r: -34, k: 'profile', o: 0.095 },
      { x: 88, y: 422, s: 0.64, r: 78, k: 'sketch', o: 0.09 },
    ],
    right: [
      { x: 194, y: 74, s: 1.5, r: -40, k: 'sprig', o: 0.095 },
      { x: 136, y: 224, s: 0.7, r: 48, k: 'sketch', c: 'accent', o: 0.11 },
      { x: 198, y: 386, s: 1.4, r: 26, k: 'sketch', o: 0.1 },
    ],
    center: [
      { x: 590, y: 76, s: 0.86, r: -28, k: 'sketch', o: 0.06 },
      { x: 720, y: 392, s: 0.74, r: 54, k: 'stamp', c: 'accent', o: 0.07 },
      { x: 480, y: 418, s: 0.96, r: 122, k: 'profile', o: 0.055 },
    ],
  },
};

const BeanGlyph: React.FC<{
  spec: BeanSpec;
  color: string;
  opacityScale: number;
}> = ({ spec, color, opacityScale }) => {
  const transform = `translate(${spec.x} ${spec.y}) rotate(${spec.r}) scale(${spec.s})`;
  const opacity = Number((spec.o * opacityScale).toFixed(3));

  if (spec.k === 'stamp') {
    // Linocut / rubber-stamp roasted coffee bean with organic negative-space S-crease
    return (
      <g transform={transform} opacity={opacity} fill={color}>
        <path d="M-1.2 -19.5C-10.2 -18.8 -16.4 -10.5 -15.6 0.6C-14.9 10.6 -8.8 18.2 -0.6 19.3C-4.3 13.4 -4.9 6.6 -0.8 -0.2C3.1 -6.7 2.5 -13.9 -1.2 -19.5Z" />
        <path d="M2.2 -19.2C5.8 -13.6 6.2 -6.5 2.2 0.2C-2 7.1 -1.3 13.7 2.6 19C10.9 17.5 16.5 9.1 15.6 -1.4C14.7 -11.3 9.2 -17.9 2.2 -19.2Z" />
      </g>
    );
  }

  if (spec.k === 'profile') {
    // 3/4 tilted plump artisanal outline bean with subtle shading arc
    return (
      <g transform={transform} opacity={opacity} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M1 -20C10.8 -19.4 17 -10.8 16.2 0.8C15.4 12.2 8.2 20 -0.8 19.8C-9.8 19.6 -15.2 11.4 -14.8 -0.4C-14.4 -12 -8.2 -20.6 1 -20Z"
          strokeWidth="1.75"
        />
        <path
          d="M-3.5 -19C-8.5 -11.2 -9.4 -1.4 -6.8 8.2C-5.4 13.2 -2.8 16.9 0 19.4"
          strokeWidth="1.4"
        />
        <path
          d="M6.8 -12.6C10.8 -8.2 12.2 -1.2 10.8 6.4"
          strokeWidth="1.05"
          strokeOpacity="0.68"
        />
        <path
          d="M4.2 -7.5C6.8 -4.4 7.8 0.2 7 4.8"
          strokeWidth="0.95"
          strokeOpacity="0.48"
        />
      </g>
    );
  }

  if (spec.k === 'sprig') {
    // Coffee bean resting beside a delicate minimalist coffee-plant leaf sprig
    return (
      <g transform={transform} opacity={opacity} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M-4 -14C4.2 -14.6 10.4 -8 10.2 1.2C10 10.2 3.8 16.6 -3.8 16.2C-11.4 15.8 -16.8 9.2 -16.4 0.2C-16 -8.8 -11.6 -13.4 -4 -14Z"
          strokeWidth="1.65"
        />
        <path
          d="M-4.6 -13.6C-0.8 -7.8 -0.8 -1.8 -3.6 3.2C-6.2 8 -6.4 12.2 -3.8 15.8"
          strokeWidth="1.45"
        />
        <path d="M5 -10C10 -16 17 -19 24 -18.5" strokeWidth="1.25" />
        <path
          d="M11.5 -14.8C12.2 -21.2 17.8 -25.2 24 -24C21.8 -18.2 17 -14.4 11.5 -14.8Z"
          strokeWidth="1.2"
        />
        <path
          d="M12.5 -13.2C18 -13.4 22.8 -10.2 24.5 -5.4C19 -4.8 14.2 -7.8 12.5 -13.2Z"
          strokeWidth="1.15"
        />
      </g>
    );
  }

  // Default: hand-drawn botanical ink-sketch coffee bean with graceful S-seam & hatching
  return (
    <g transform={transform} opacity={opacity} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M0.4 -21C10.4 -20.8 17.2 -12 16.8 0.4C16.4 12.6 9.4 21.2 -0.6 21C-10.6 20.8 -17.4 11.8 -16.8 -0.6C-16.2 -12.8 -9.2 -21.2 0.4 -21Z"
        strokeWidth="1.7"
      />
      <path
        d="M-0.4 -20.4C3.8 -13.2 4.2 -5.8 0.2 0.6C-3.8 7.2 -3.6 14.2 0.2 20.4"
        strokeWidth="1.6"
      />
      <path
        d="M-0.8 -11.5C1.2 -7.5 1.4 -3.2 -0.8 0.4C-3 4.2 -2.8 8.8 -0.4 12.8"
        strokeWidth="1"
        strokeOpacity="0.58"
      />
      <path d="M-11.2 -7.5C-12.8 -3.4 -13 2.2 -11 7.2" strokeWidth="1.05" strokeOpacity="0.62" />
      <path d="M-8 -11.2C-9.4 -8.2 -10 -4.8 -10 -1.4" strokeWidth="0.95" strokeOpacity="0.45" />
      <path d="M10.4 -6.4C12.2 -2.2 12.4 3.2 10.6 8.2" strokeWidth="1.05" strokeOpacity="0.56" />
    </g>
  );
};

/**
 * Lightweight, static (zero-filter, zero-blend-mode) hand-drawn coffee bean
 * scatter anchored along the viewport's left & right edges plus a sparse,
 * whisper-soft center field so content remains crisp and 3D flips stay 60fps.
 */
export const ScatteredBeans: React.FC<ScatteredBeansProps> = ({
  variant,
  tone,
}) => {
  const layout = LAYOUTS[variant];
  const palette = PALETTES[tone];
  const centerH = Math.max(layout.leftH, layout.rightH);
  const edgeScale = EDGE_OPACITY_SCALE[tone];
  const centerScale = CENTER_OPACITY_SCALE[tone];
  const isTallMobileBand = variant === 'catalog' || variant === 'cafe';

  const pickColor = (spec: BeanSpec) =>
    spec.c ? palette[spec.c] : palette.primary;

  const renderEdgeGlyphs = (specs: BeanSpec[], prefix: string) =>
    specs.map((spec, idx) => (
      <BeanGlyph
        key={`${prefix}-${idx}`}
        spec={spec}
        color={pickColor(spec)}
        opacityScale={edgeScale}
      />
    ));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* Desktop & tablet left viewport edge scatter (inset inside xl editorial rail) */}
      <svg
        data-parallax="0.032"
        viewBox={`0 0 210 ${layout.leftH}`}
        preserveAspectRatio="xMinYMid slice"
        className="hidden md:block absolute -inset-y-10 left-0 xl:left-11 h-[calc(100%+5rem)] w-40 lg:w-52 xl:w-56 2xl:w-64 will-change-transform"
      >
        {renderEdgeGlyphs(layout.left, 'l')}
      </svg>

      {/* Desktop & tablet right viewport edge scatter (inset inside xl editorial rail) */}
      <svg
        data-parallax="-0.028"
        viewBox={`0 0 210 ${layout.rightH}`}
        preserveAspectRatio="xMaxYMid slice"
        className="hidden md:block absolute -inset-y-10 right-0 xl:right-11 h-[calc(100%+5rem)] w-40 lg:w-52 xl:w-56 2xl:w-64 will-change-transform"
      >
        {renderEdgeGlyphs(layout.right, 'r')}
      </svg>

      {/* Mobile proportional edge scatter (prevents oversized blow-up on stacked layouts) */}
      <svg
        viewBox={`0 0 210 ${layout.leftH}`}
        className="md:hidden absolute top-0 left-0 w-32 sm:w-40 h-auto opacity-80"
      >
        {renderEdgeGlyphs(layout.left, 'ml')}
      </svg>
      <svg
        viewBox={`0 0 210 ${layout.rightH}`}
        className="md:hidden absolute top-0 right-0 w-32 sm:w-40 h-auto opacity-80"
      >
        {renderEdgeGlyphs(layout.right, 'mr')}
      </svg>

      {isTallMobileBand && (
        <>
          <svg
            viewBox={`0 0 210 ${layout.leftH}`}
            className="md:hidden absolute bottom-0 left-0 w-32 sm:w-40 h-auto -scale-y-100 opacity-80"
          >
            {renderEdgeGlyphs(layout.left, 'mlb')}
          </svg>
          <svg
            viewBox={`0 0 210 ${layout.rightH}`}
            className="md:hidden absolute bottom-0 right-0 w-32 sm:w-40 h-auto -scale-y-100 opacity-80"
          >
            {renderEdgeGlyphs(layout.right, 'mrb')}
          </svg>
        </>
      )}

      {/* Sparse whisper-soft scatter across the full middle canvas */}
      <svg
        viewBox={`0 0 1440 ${centerH}`}
        preserveAspectRatio="xMidYMid slice"
        className="hidden md:block absolute inset-0 w-full h-full"
      >
        {layout.center.map((spec, idx) => (
          <BeanGlyph
            key={`c-${idx}`}
            spec={spec}
            color={pickColor(spec)}
            opacityScale={centerScale}
          />
        ))}
      </svg>
    </div>
  );
};
