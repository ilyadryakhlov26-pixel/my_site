import React, { useCallback, useEffect, useRef, useState } from 'react';
import beanFrontSrc from '../assets/images/intro_coffee_bean_cutout.webp';
import beanBackSrc from '../assets/images/intro_coffee_bean_back.webp';
import espressoDropSrc from '../assets/images/intro_espresso_drop_cutout.webp';
import cremaCrownSrc from '../assets/images/intro_crema_splash_crown.webp';
import cremaJetSrc from '../assets/images/intro_crema_splash_jet.webp';

type SplashPhase = 'playing' | 'interactive' | 'skipping' | 'done';

interface CupTarget {
  x: number;
  y: number;
  rx: number;
  ry: number;
  visible: boolean;
}

interface GrindGrain {
  // Starting offset normalized inside bean silhouette (-1..1)
  nu: number;
  nv: number;
  // Swirl / burst angular & radial distribution
  baseAngle: number;
  burstR: number;
  burstEccX: number;
  burstEccY: number;
  burstSpin: number;
  swirlSpin: number;
  layer: 'core' | 'mid' | 'fine' | 'chaff' | 'bokeh';
  size: number;
  verts: Array<{ a: number; r: number }>;
  color: string;
  hiColor: string;
  rot0: number;
  rotSpeed: number;
  jitterDelay: number;
  funnelLag: number;
  arcBend: number;
  alpha: number;
}

interface SplashDroplet {
  // Normalized velocity (relative to cupRx)
  vx: number;
  vy: number;
  drag: number;
  r: number;
  delay: number;
  life: number;
  kind: 'crema' | 'espresso' | 'mist';
  x0: number;
}

interface SteamWisp {
  xOff: number;
  drift: number;
  rise: number;
  r0: number;
  r1: number;
  delay: number;
  life: number;
  alpha: number;
}

interface MicroSatellite {
  xOff: number;
  vy: number;
  r: number;
  delay: number;
  life: number;
}

// Exact measured pixel coordinates of the real cup's golden crema inside hero_cup_table_studio (1376x768)
const HERO_NAT_W = 1376;
const HERO_NAT_H = 768;
const HERO_OBJ_X = 0.64;
const HERO_OBJ_Y = 0.5;
const CUP_U_C = 879 / HERO_NAT_W; // 0.6388
const CUP_V_C = 371 / HERO_NAT_H; // 0.4831
const CUP_RX_U = 139 / HERO_NAT_W; // 0.1010
const CUP_RY_V = 24 / HERO_NAT_H; // 0.03125

// Exact traced S-crease seam on intro_coffee_bean_cutout.webp (normalized 0..1)
const BEAN_SEAM: ReadonlyArray<readonly [number, number]> = [
  [0.52, -0.02],
  [0.51, 0.1],
  [0.44, 0.25],
  [0.48, 0.4],
  [0.51, 0.54],
  [0.49, 0.68],
  [0.46, 0.82],
  [0.5, 1.02],
];

// Timeline milestones in seconds
const T_BEAN_IN = 0.34;
const T_SPIN_START = 0.18;
const T_CRACK_START = 1.32;
const T_CRACK_END = 1.56;
const T_GRIND_START = 1.34;
const T_GRIND_PEAK = 1.78;
const T_GRIND_HOLD = 2.02;
const T_GRIND_END = 2.46;
const T_REVEAL_START = 2.18;
const T_REVEAL_END = 2.86;
const T_DROP_START = 2.34;
const T_DROP_HANG = 2.66;
const T_DROP_FALL = 2.92;
const T_DROP_IMPACT = 3.28;
const T_TOTAL_END = 4.36;

// Measured anchor pivots (center of horizontal crema base) on the foam splash WebPs
const CROWN_ANCHOR_U = 0.501;
const CROWN_ANCHOR_V = 0.858;
const JET_ANCHOR_U = 0.501;
const JET_ANCHOR_V = 0.885;

const MAX_FRAME_DT = 0.05;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeInCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * c;
}

function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutBack(t: number): number {
  const c = clamp(t, 0, 1);
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const ROAST_PALETTE = [
  { c: '#1E0C05', h: '#4B2312' },
  { c: '#2B1207', h: '#5E2B15' },
  { c: '#3B190A', h: '#73371B' },
  { c: '#4C210E', h: '#8A4422' },
  { c: '#602B13', h: '#A3542C' },
  { c: '#78381A', h: '#BC6A3B' },
  { c: '#924824', h: '#CF7E4B' },
];

const CHAFF_PALETTE = [
  { c: '#D8B788', h: '#F2DFC0' },
  { c: '#C7A06E', h: '#E8CCA0' },
  { c: '#E6CBA1', h: '#FBF0DC' },
];

function buildGrindGrains(): GrindGrain[] {
  const list: GrindGrain[] = [];
  const total = 250;

  for (let i = 0; i < total; i++) {
    const u1 = seeded(i * 1.13 + 7);
    const u2 = seeded(i * 2.37 + 19);
    const u3 = seeded(i * 3.71 + 43);
    const u4 = seeded(i * 5.19 + 89);
    const u5 = seeded(i * 7.03 + 131);

    const layer: GrindGrain['layer'] =
      i < 110
        ? 'core'
        : i < 180
          ? 'mid'
          : i < 212
            ? 'fine'
            : i < 234
              ? 'chaff'
              : 'bokeh';

    // Distribute inside oval coffee bean (slightly denser near center seam)
    const theta = u1 * Math.PI * 2;
    const rad = Math.pow(u2, 0.72) * 0.92;
    const nu = Math.cos(theta) * rad * (layer === 'chaff' ? 0.34 : 0.92);
    const nv = Math.sin(theta) * rad * 0.94;

    const baseAngle = Math.atan2(nv * 0.9, nu) + (u3 - 0.5) * 0.65;
    const burstR =
      layer === 'core'
        ? 0.24 + u4 * 0.72
        : layer === 'mid'
          ? 0.68 + u4 * 0.58
          : layer === 'fine'
            ? 0.85 + u4 * 0.82
            : layer === 'chaff'
              ? 0.38 + u4 * 0.88
              : 0.72 + u4 * 1.15;

    const size =
      layer === 'core'
        ? 2.4 + u5 * 3.8
        : layer === 'mid'
          ? 1.8 + u5 * 2.7
          : layer === 'fine'
            ? 0.9 + u5 * 1.2
            : layer === 'chaff'
              ? 2.2 + u5 * 3.1
              : 5.5 + u5 * 7.5;

    const vertCount = layer === 'chaff' ? 4 : 5 + Math.floor(u3 * 2);
    const verts: Array<{ a: number; r: number }> = [];
    for (let v = 0; v < vertCount; v++) {
      const va = (v / vertCount) * Math.PI * 2 + (seeded(i * 17 + v * 31) - 0.5) * 0.5;
      const vr =
        layer === 'chaff'
          ? v % 2 === 0
            ? 1.15 + seeded(i * 23 + v) * 0.45
            : 0.3 + seeded(i * 29 + v) * 0.22
          : 0.62 + seeded(i * 19 + v * 41) * 0.52;
      verts.push({ a: va, r: vr });
    }

    const swatch =
      layer === 'chaff'
        ? CHAFF_PALETTE[Math.floor(u4 * CHAFF_PALETTE.length)]
        : ROAST_PALETTE[Math.floor(Math.pow(u4, 0.85) * ROAST_PALETTE.length)];

    list.push({
      nu,
      nv,
      baseAngle,
      burstR,
      burstEccX: 1.28 + (u5 - 0.5) * 0.28,
      burstEccY: 0.74 + (u3 - 0.5) * 0.24,
      burstSpin: 0.85 + u2 * 0.85,
      swirlSpin: 2.1 + u4 * 2.2,
      layer,
      size,
      verts,
      color: swatch.c,
      hiColor: swatch.h,
      rot0: u1 * Math.PI * 2,
      rotSpeed: (u2 - 0.5) * 14,
      jitterDelay: u5 * 0.085,
      funnelLag: u3 * 0.14,
      arcBend: (u4 - 0.5) * 90,
      alpha: layer === 'bokeh' ? 0.14 + u2 * 0.14 : layer === 'fine' ? 0.78 : 0.96,
    });
  }
  return list;
}

function buildSplashDroplets(): SplashDroplet[] {
  const drops: SplashDroplet[] = [];
  const specs: Array<[number, number, number, number, SplashDroplet['kind'], number]> = [
    // Subtle airborne cappuccino micro-foam droplets extending the real splash crown motion
    [-0.78, -1.52, 0.019, 0.02, 'crema', -0.14],
    [-0.56, -1.88, 0.015, 0.04, 'crema', -0.09],
    [-1.08, -1.16, 0.014, 0.03, 'crema', -0.18],
    [-0.34, -2.02, 0.012, 0.05, 'mist', -0.05],
    [-1.28, -0.82, 0.01, 0.06, 'mist', -0.2],
    [-0.68, -1.28, 0.012, 0.07, 'espresso', -0.11],
    [-0.18, -1.62, 0.01, 0.14, 'crema', -0.03],
    [0.82, -1.58, 0.02, 0.02, 'crema', 0.14],
    [0.54, -1.92, 0.015, 0.035, 'crema', 0.09],
    [1.12, -1.12, 0.014, 0.03, 'crema', 0.18],
    [0.32, -1.98, 0.012, 0.055, 'mist', 0.05],
    [1.32, -0.78, 0.01, 0.065, 'mist', 0.2],
    [0.66, -1.24, 0.011, 0.075, 'espresso', 0.11],
    [0.19, -1.56, 0.01, 0.15, 'crema', 0.03],
    [-0.92, -1.68, 0.009, 0.045, 'mist', -0.15],
    [0.96, -1.62, 0.009, 0.048, 'mist', 0.15],
  ];

  for (let i = 0; i < specs.length; i++) {
    const [vx, vy, r, delay, kind, x0] = specs[i];
    drops.push({
      vx,
      vy,
      drag: kind === 'mist' ? 1.65 : 0.78,
      r,
      delay,
      life: kind === 'mist' ? 0.56 : 0.72,
      kind,
      x0,
    });
  }
  return drops;
}

const STEAM_WISPS: SteamWisp[] = [
  { xOff: -0.14, drift: -14, rise: 68, r0: 8, r1: 28, delay: 0.16, life: 0.8, alpha: 0.15 },
  { xOff: 0.02, drift: 10, rise: 78, r0: 10, r1: 32, delay: 0.12, life: 0.85, alpha: 0.17 },
  { xOff: 0.16, drift: 16, rise: 62, r0: 7, r1: 25, delay: 0.22, life: 0.74, alpha: 0.13 },
  { xOff: -0.06, drift: 6, rise: 54, r0: 6, r1: 22, delay: 0.28, life: 0.68, alpha: 0.12 },
];

const MICRO_SATELLITES: MicroSatellite[] = [
  { xOff: 0, vy: 58, r: 0.18, delay: 0.0, life: 0.28 },
  { xOff: -2.2, vy: 28, r: 0.11, delay: 0.03, life: 0.24 },
  { xOff: 2.0, vy: 18, r: 0.09, delay: 0.06, life: 0.2 },
];

const GRIND_GRAINS = buildGrindGrains();
const SPLASH_DROPLETS = buildSplashDroplets();

function shouldSkipIntro(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return true;
  }
  return false;
}

function measureRealCup(vw: number, vh: number): CupTarget {
  const imgs = document.querySelectorAll<HTMLImageElement>('img[data-hero-cup-img="true"]');
  let rect: DOMRect | null = null;
  for (let i = 0; i < imgs.length; i++) {
    const r = imgs[i].getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      rect = r;
      break;
    }
  }

  if (!rect) {
    const anyHeroImg = document.querySelector('#top img');
    if (anyHeroImg) {
      // User already switched away from the studio cup slide
      return { x: vw * 0.64, y: vh * 0.483, rx: 120, ry: 22, visible: false };
    }
    // Fallback matching object-[64%_50%] against viewport
    const scale = Math.max(vw / HERO_NAT_W, vh / HERO_NAT_H);
    const rw = HERO_NAT_W * scale;
    const rh = HERO_NAT_H * scale;
    const ox = (vw - rw) * HERO_OBJ_X;
    const oy = (vh - rh) * HERO_OBJ_Y;
    return {
      x: ox + CUP_U_C * rw,
      y: oy + CUP_V_C * rh,
      rx: CUP_RX_U * rw,
      ry: CUP_RY_V * rh,
      visible: true,
    };
  }

  const scale = Math.max(rect.width / HERO_NAT_W, rect.height / HERO_NAT_H);
  const renderedW = HERO_NAT_W * scale;
  const renderedH = HERO_NAT_H * scale;
  const offsetX = rect.left + (rect.width - renderedW) * HERO_OBJ_X;
  const offsetY = rect.top + (rect.height - renderedH) * HERO_OBJ_Y;

  return {
    x: offsetX + CUP_U_C * renderedW,
    y: offsetY + CUP_V_C * renderedH,
    rx: CUP_RX_U * renderedW,
    ry: CUP_RY_V * renderedH,
    visible: true,
  };
}

function createKraftPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  const tile = document.createElement('canvas');
  tile.width = 192;
  tile.height = 192;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  const imgData = tctx.createImageData(192, 192);
  const d = imgData.data;
  for (let i = 0; i < 192 * 192; i++) {
    const n = seeded(i * 1.7 + 13);
    const o = i * 4;
    if (n > 0.72) {
      d[o] = 74;
      d[o + 1] = 48;
      d[o + 2] = 28;
      d[o + 3] = Math.floor((n - 0.72) * 34);
    } else if (n < 0.16) {
      d[o] = 255;
      d[o + 1] = 250;
      d[o + 2] = 240;
      d[o + 3] = Math.floor((0.16 - n) * 28);
    } else {
      d[o + 3] = 0;
    }
  }
  tctx.putImageData(imgData, 0, 0);

  // Delicate tiny handmade paper fibers
  tctx.lineWidth = 0.65;
  for (let f = 0; f < 34; f++) {
    const x = seeded(f * 11 + 3) * 192;
    const y = seeded(f * 17 + 9) * 192;
    const len = 3 + seeded(f * 23 + 5) * 8;
    const ang = seeded(f * 29 + 7) * Math.PI * 2;
    tctx.strokeStyle =
      f % 3 === 0 ? 'rgba(124, 96, 80, 0.09)' : 'rgba(68, 42, 24, 0.06)';
    tctx.beginPath();
    tctx.moveTo(x, y);
    tctx.quadraticCurveTo(
      x + Math.cos(ang + 0.4) * len * 0.5,
      y + Math.sin(ang + 0.4) * len * 0.5,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len
    );
    tctx.stroke();
  }

  return ctx.createPattern(tile, 'repeat');
}

function drawRealisticDrop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  neckLen: number,
  alpha: number,
  onDarkFactor: number
) {
  if (alpha <= 0.005 || rx <= 0.4 || ry <= 0.4) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.translate(x, y);

  // Subtle warm rim halo so deep espresso reads sharply against the dark-chocolate hero wall
  if (onDarkFactor > 0.05) {
    const glow = ctx.createRadialGradient(0, ry * 0.25, rx * 0.2, 0, ry * 0.1, rx * 1.9);
    glow.addColorStop(0, `rgba(222, 138, 66, ${0.22 * onDarkFactor})`);
    glow.addColorStop(0.6, `rgba(182, 86, 40, ${0.08 * onDarkFactor})`);
    glow.addColorStop(1, 'rgba(30, 16, 9, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, ry * 0.1, rx * 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  const topY = -ry * (1.28 + neckLen * 0.72);
  const botY = ry * 1.02;

  const traceTeardrop = () => {
    ctx.beginPath();
    ctx.moveTo(0, topY);
    ctx.bezierCurveTo(
      rx * (0.14 - neckLen * 0.06),
      topY + ry * (0.58 + neckLen * 0.48),
      rx * 1.04,
      -ry * 0.18,
      rx * 1.0,
      ry * 0.34
    );
    ctx.bezierCurveTo(rx * 0.96, ry * 0.84, rx * 0.48, botY, 0, botY);
    ctx.bezierCurveTo(-rx * 0.48, botY, -rx * 0.96, ry * 0.84, -rx * 1.0, ry * 0.34);
    ctx.bezierCurveTo(
      -rx * 1.04,
      -ry * 0.18,
      -rx * (0.14 - neckLen * 0.06),
      topY + ry * (0.58 + neckLen * 0.48),
      0,
      topY
    );
    ctx.closePath();
  };

  // 1. Deep velvety espresso body
  traceTeardrop();
  const body = ctx.createRadialGradient(
    rx * 0.16,
    ry * 0.48,
    rx * 0.08,
    -rx * 0.1,
    0,
    ry * 1.55
  );
  body.addColorStop(0, '#7D3516');
  body.addColorStop(0.38, '#3B1508');
  body.addColorStop(0.78, '#1B0803');
  body.addColorStop(1, '#0E0401');
  ctx.fillStyle = body;
  ctx.fill();

  // Clip interior for realistic liquid refraction & subsurface scatter
  ctx.save();
  traceTeardrop();
  ctx.clip();

  // 2. Warm amber-golden backlit subsurface glow along the rounded belly
  const sss = ctx.createRadialGradient(
    rx * 0.18,
    ry * 0.68,
    rx * 0.05,
    rx * 0.14,
    ry * 0.56,
    rx * 0.88
  );
  sss.addColorStop(0, 'rgba(246, 178, 92, 0.92)');
  sss.addColorStop(0.36, 'rgba(208, 102, 42, 0.68)');
  sss.addColorStop(0.72, 'rgba(130, 48, 18, 0.22)');
  sss.addColorStop(1, 'rgba(40, 14, 5, 0)');
  ctx.fillStyle = sss;
  ctx.fillRect(-rx * 1.3, topY - 4, rx * 2.6, botY - topY + 8);

  // 3. Soft golden warm caustic bounce along bottom-right crescent (reflecting the cup's crema)
  ctx.strokeStyle = `rgba(255, 212, 142, ${0.42 + onDarkFactor * 0.36})`;
  ctx.lineWidth = Math.max(1.2, rx * 0.14);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, ry * 0.28, rx * 0.72, 0.25, 1.38);
  ctx.stroke();

  // 4. Natural soft studio-window reflection ribbon on upper-left flank
  ctx.save();
  ctx.translate(-rx * 0.46, ry * 0.26);
  ctx.rotate(-0.28);
  const refl = ctx.createLinearGradient(0, -ry * 0.36, 0, ry * 0.36);
  refl.addColorStop(0, 'rgba(255, 245, 228, 0.82)');
  refl.addColorStop(0.55, 'rgba(255, 232, 198, 0.42)');
  refl.addColorStop(1, 'rgba(255, 220, 175, 0.05)');
  ctx.fillStyle = refl;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(0.9, rx * 0.15), Math.max(1.6, ry * 0.36), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tiny soft upper secondary pin reflection
  ctx.fillStyle = 'rgba(255, 246, 232, 0.58)';
  ctx.beginPath();
  ctx.ellipse(
    -rx * 0.2,
    -ry * 0.34,
    Math.max(0.7, rx * 0.08),
    Math.max(1.2, ry * 0.16),
    0.18,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.restore();

  // 5. Crisp ultra-thin warm edge definition so the drop never vanishes into shadows
  traceTeardrop();
  ctx.strokeStyle = `rgba(232, 152, 82, ${0.18 + onDarkFactor * 0.36})`;
  ctx.lineWidth = 0.85;
  ctx.stroke();

  ctx.restore();
}

export const IntroSplash: React.FC = () => {
  const [phase, setPhase] = useState<SplashPhase>(() =>
    shouldSkipIntro() ? 'done' : 'playing'
  );
  const [isDarkStage, setIsDarkStage] = useState(false);

  const backdropRef = useRef<HTMLCanvasElement | null>(null);
  const fxRef = useRef<HTMLCanvasElement | null>(null);
  const skipTimerRef = useRef<number | null>(null);
  const cancelledRef = useRef(false);

  const handleSkip = useCallback(() => {
    cancelledRef.current = true;
    document.body.style.overflow = '';
    setPhase((curr) => (curr === 'done' ? 'done' : 'skipping'));
    if (skipTimerRef.current !== null) {
      window.clearTimeout(skipTimerRef.current);
    }
    skipTimerRef.current = window.setTimeout(() => {
      setPhase('done');
    }, 320);
  }, []);

  useEffect(() => {
    return () => {
      if (skipTimerRef.current !== null) {
        window.clearTimeout(skipTimerRef.current);
      }
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    if (phase === 'done' || phase === 'skipping') return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [phase, handleSkip]);

  useEffect(() => {
    if (shouldSkipIntro()) return;
    const bCanvas = backdropRef.current;
    const fCanvas = fxRef.current;
    if (!bCanvas || !fCanvas) return;

    const bctx = bCanvas.getContext('2d');
    const fctx = fCanvas.getContext('2d');
    if (!bctx || !fctx) return;

    cancelledRef.current = false;
    try {
      if (window.location.hash) {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}`
        );
      }
    } catch {
      // Ignore history restrictions inside sandboxed iframes
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const scrollResetRaf = window.requestAnimationFrame(() => {
      if (!cancelledRef.current && window.scrollY > 0) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      bCanvas.width = Math.max(1, Math.round(vw * dpr));
      bCanvas.height = Math.max(1, Math.round(vh * dpr));
      fCanvas.width = Math.max(1, Math.round(vw * dpr));
      fCanvas.height = Math.max(1, Math.round(vh * dpr));
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const kraftPattern = createKraftPattern(bctx);

    // Reusable offscreen scratch canvas for shaded 3D bean blit (zero rectangular bleed)
    const scratch = document.createElement('canvas');
    scratch.width = 420;
    scratch.height = 540;
    const sctx = scratch.getContext('2d');

    // Load photorealistic macro cutouts (bean front/back, espresso drop, cappuccino foam crown & jet)
    let rafId = 0;
    let frontImg: HTMLImageElement | null = null;
    let backImg: HTMLImageElement | null = null;
    let dropImg: HTMLImageElement | null = null;
    let crownImg: HTMLImageElement | null = null;
    let jetImg: HTMLImageElement | null = null;
    let lastFrameTime = 0;
    let elapsed = 0;
    let markedDark = false;
    let markedInteractive = false;
    let backdropCleared = false;

    const loadImg = (src: string, onReady: (img: HTMLImageElement) => void) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          onReady(img);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      });

    // Paint initial warm cream kraft backdrop immediately so frame 0 has zero flash
    const paintCreamBackdrop = (
      t: number,
      cx: number,
      cy: number,
      beanH: number,
      dropX: number,
      dropY: number
    ) => {
      if (t >= T_REVEAL_END) {
        bctx.clearRect(0, 0, vw, vh);
        return;
      }

      bctx.save();
      bctx.globalCompositeOperation = 'source-over';
      bctx.globalAlpha = 1;

      // Sunlit handmade cream kraft paper base matching #F6EFE2
      const bgGrad = bctx.createRadialGradient(
        cx,
        cy,
        beanH * 0.12,
        cx,
        cy,
        Math.max(vw, vh) * 0.78
      );
      bgGrad.addColorStop(0, '#FBF7EE');
      bgGrad.addColorStop(0.45, '#F6EFE2');
      bgGrad.addColorStop(0.85, '#EDE0CC');
      bgGrad.addColorStop(1, '#E4D3BA');
      bctx.fillStyle = bgGrad;
      bctx.fillRect(0, 0, vw, vh);

      // Subtle tactile kraft grain overlay
      if (kraftPattern) {
        bctx.fillStyle = kraftPattern;
        bctx.fillRect(0, 0, vw, vh);
      }

      // Delicate roastery compass hairline ring around the large bean (echoes BrandLogo)
      if (t < T_REVEAL_START + 0.25) {
        const ringFadeIn = easeOutCubic(t / 0.55);
        const ringFadeOut = 1 - easeInCubic((t - 1.55) / 0.52);
        const ringAlpha = ringFadeIn * ringFadeOut * 0.18;
        if (ringAlpha > 0.004) {
          const ringR = beanH * (0.64 + easeOutCubic(clamp((t - 1.32) / 0.55, 0, 1)) * 0.18);
          bctx.save();
          bctx.translate(cx, cy);
          bctx.rotate(-t * 0.38);
          bctx.strokeStyle = `rgba(38, 23, 16, ${ringAlpha})`;
          bctx.lineWidth = 1;
          bctx.setLineDash([4, 6]);
          bctx.beginPath();
          bctx.arc(0, 0, ringR, 0, Math.PI * 2);
          bctx.stroke();

          // Quiet cardinal tick marks
          bctx.setLineDash([]);
          bctx.strokeStyle = `rgba(192, 86, 51, ${ringAlpha * 1.45})`;
          for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            bctx.beginPath();
            bctx.moveTo(Math.cos(a) * (ringR - 5), Math.sin(a) * (ringR - 5));
            bctx.lineTo(Math.cos(a) * (ringR + 5), Math.sin(a) * (ringR + 5));
            bctx.stroke();
          }
          bctx.restore();
        }
      }

      // Creative silky radial aperture blooming open around the drop to reveal the REAL hero & cup
      if (t > T_REVEAL_START) {
        const p = clamp((t - T_REVEAL_START) / (T_REVEAL_END - T_REVEAL_START), 0, 1);
        const ep = easeInOutCubic(p);
        const maxR =
          Math.hypot(Math.max(dropX, vw - dropX), Math.max(dropY, vh - dropY)) + 200;
        const outerR = ep * maxR;
        const feather = 130 + (1 - ep) * 150;
        const innerR = Math.max(0, outerR - feather);

        if (outerR > 1) {
          bctx.globalCompositeOperation = 'destination-out';
          const hole = bctx.createRadialGradient(
            dropX,
            dropY,
            innerR,
            dropX,
            dropY,
            outerR
          );
          hole.addColorStop(0, 'rgba(0,0,0,1)');
          hole.addColorStop(0.55, 'rgba(0,0,0,0.92)');
          hole.addColorStop(0.84, 'rgba(0,0,0,0.36)');
          hole.addColorStop(1, 'rgba(0,0,0,0)');
          bctx.fillStyle = hole;
          bctx.fillRect(0, 0, vw, vh);

          // Soft final corner dissolve
          if (p > 0.78) {
            const fp = (p - 0.78) / 0.22;
            bctx.fillStyle = `rgba(0,0,0,${fp * fp})`;
            bctx.fillRect(0, 0, vw, vh);
          }

          // Whisper-thin warm terracotta edge ring riding the expanding aperture
          const edgeAlpha = Math.sin(p * Math.PI) * 0.34;
          if (edgeAlpha > 0.01) {
            bctx.globalCompositeOperation = 'source-over';
            bctx.strokeStyle = `rgba(192, 86, 51, ${edgeAlpha})`;
            bctx.lineWidth = 1.25;
            bctx.beginPath();
            bctx.arc(dropX, dropY, innerR + feather * 0.42, 0, Math.PI * 2);
            bctx.stroke();
          }
        }
      }

      bctx.restore();
    };

    const drawShadedBeanFace = (
      img: HTMLImageElement,
      x: number,
      y: number,
      drawW: number,
      drawH: number,
      shadeAlpha: number,
      half?: 'left' | 'right'
    ) => {
      if (drawW < 1 || drawH < 1) return;
      if (sctx && shadeAlpha > 0.01 && !half) {
        const sw = scratch.width;
        const sh = scratch.height;
        sctx.globalCompositeOperation = 'source-over';
        sctx.clearRect(0, 0, sw, sh);
        sctx.drawImage(img, 0, 0, sw, sh);
        sctx.globalCompositeOperation = 'source-atop';
        sctx.fillStyle = `rgba(24, 9, 3, ${clamp(shadeAlpha, 0, 0.55)})`;
        sctx.fillRect(0, 0, sw, sh);
        sctx.globalCompositeOperation = 'source-over';
        fctx.drawImage(scratch, x - drawW / 2, y - drawH / 2, drawW, drawH);
        return;
      }

      fctx.save();
      fctx.translate(x - drawW / 2, y - drawH / 2);
      if (half) {
        fctx.beginPath();
        if (half === 'left') {
          fctx.moveTo(-4, -4);
          for (let i = 0; i < BEAN_SEAM.length; i++) {
            fctx.lineTo(BEAN_SEAM[i][0] * drawW, BEAN_SEAM[i][1] * drawH);
          }
          fctx.lineTo(-4, drawH + 4);
        } else {
          fctx.moveTo(drawW + 4, -4);
          for (let i = 0; i < BEAN_SEAM.length; i++) {
            fctx.lineTo(BEAN_SEAM[i][0] * drawW, BEAN_SEAM[i][1] * drawH);
          }
          fctx.lineTo(drawW + 4, drawH + 4);
        }
        fctx.closePath();
        fctx.clip();
      }
      fctx.drawImage(img, 0, 0, drawW, drawH);
      fctx.restore();
    };

    // Draw initial cream frame while waiting briefly for bean textures
    {
      const initBeanH = clamp(Math.min(vw * 0.56, vh * 0.44), 195, 335);
      paintCreamBackdrop(0, vw * 0.5, vh * 0.47, initBeanH, vw * 0.64, vh * 0.22);
    }

    const renderFrame = (now: number) => {
      if (cancelledRef.current) return;
      if (document.hidden) {
        lastFrameTime = now;
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }
      if (lastFrameTime === 0) {
        lastFrameTime = now;
      } else {
        const dt = Math.min(Math.max(0, (now - lastFrameTime) / 1000), MAX_FRAME_DT);
        lastFrameTime = now;
        elapsed += dt;
      }
      const t = elapsed;

      if (t >= T_REVEAL_START + 0.04 && !markedDark) {
        markedDark = true;
        setIsDarkStage(true);
      }

      if (t >= T_REVEAL_END && !markedInteractive) {
        markedInteractive = true;
        document.body.style.overflow = prevOverflow;
        setPhase('interactive');
      }

      if (t >= T_TOTAL_END) {
        document.body.style.overflow = prevOverflow;
        setPhase('done');
        return;
      }

      const cx = vw * 0.5;
      const cy = vh * 0.47;
      const beanH = clamp(Math.min(vw * 0.56, vh * 0.44), 195, 335);
      const beanAspect =
        frontImg && frontImg.naturalHeight > 0
          ? frontImg.naturalWidth / frontImg.naturalHeight
          : 401 / 556;
      const beanW = beanH * beanAspect;

      const cup = measureRealCup(vw, vh);
      const dropX = cup.x;
      const fallDist = vw < 768 ? clamp(vh * 0.26, 150, 235) : clamp(vh * 0.28, 175, 265);
      const dropY = Math.max(vw < 768 ? 78 : 92, cup.y - fallDist);

      // 1. Update cream kraft backdrop (stops work once fully cleared)
      if (!backdropCleared) {
        paintCreamBackdrop(t, cx, cy, beanH, dropX, dropY);
        if (t >= T_REVEAL_END) {
          backdropCleared = true;
        }
      }

      // 2. Clear foreground FX canvas
      fctx.clearRect(0, 0, vw, vh);

      // ============================================================
      // STAGE 1: Large photorealistic 3D spinning roasted coffee bean
      // ============================================================
      if (t <= T_CRACK_END) {
        const popP = clamp(t / T_BEAN_IN, 0, 1);
        const popScale = t < T_BEAN_IN ? lerp(0.46, 1, easeOutBack(popP)) : 1;
        const popAlpha = clamp(t / 0.18, 0, 1);

        // Smooth accelerating 3D vertical spin ending face-forward (6 * PI = 3 full turns)
        const spinP = clamp((t - T_SPIN_START) / (T_CRACK_START - T_SPIN_START), 0, 1);
        // Slow graceful showcase early so user enjoys macro texture, then accelerates swiftly
        const spinCurve = 0.22 * spinP + 0.78 * Math.pow(spinP, 2.35);
        const rotY = spinCurve * Math.PI * 6;
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);

        // Subtle organic axial levitation & tilt
        const bobY = Math.sin(t * 4.2) * 6 * (1 - spinP * 0.4);
        const tiltZ = -0.2 + Math.sin(spinP * Math.PI * 2) * 0.14;

        // Subtle micro-vibration right before cracking open
        const vibP = clamp((t - 1.12) / (T_CRACK_START - 1.12), 0, 1);
        const vibAmp = vibP * vibP * 4.5;
        const vibX = Math.sin(t * 145) * vibAmp;
        const vibY = Math.cos(t * 172) * vibAmp * 0.7;

        const bx = cx + vibX;
        const by = cy + bobY + vibY;
        const curH = beanH * popScale;
        const curW = beanW * popScale;
        const faceScaleX = Math.max(0.035, Math.abs(cosY));

        // Soft realistic floating shadow on the cream kraft paper underneath the bean
        const shadowFade = 1 - easeInCubic(clamp((t - T_CRACK_START) / 0.22, 0, 1));
        const shadowAlpha = popAlpha * shadowFade * 0.22;
        if (shadowAlpha > 0.005) {
          const shY = cy + beanH * 0.59;
          const shRx = curW * (0.28 + faceScaleX * 0.28) * (1 - bobY * 0.008);
          const shRy = curH * 0.068;
          const shGrad = fctx.createRadialGradient(cx, shY, shRx * 0.08, cx, shY, shRx);
          shGrad.addColorStop(0, `rgba(42, 22, 10, ${shadowAlpha})`);
          shGrad.addColorStop(0.55, `rgba(56, 30, 15, ${shadowAlpha * 0.45})`);
          shGrad.addColorStop(1, 'rgba(56, 30, 15, 0)');
          fctx.fillStyle = shGrad;
          fctx.beginPath();
          fctx.ellipse(cx, shY, shRx, shRy, 0, 0, Math.PI * 2);
          fctx.fill();
        }

        // Subtle curved motion-blur spin arcs around the bean during peak acceleration
        if (spinP > 0.42 && t < T_CRACK_START + 0.05) {
          const arcAlpha =
            Math.sin(clamp((spinP - 0.42) / 0.58, 0, 1) * Math.PI) * 0.24;
          fctx.save();
          fctx.translate(bx, by);
          fctx.rotate(tiltZ);
          fctx.strokeStyle = `rgba(92, 46, 22, ${arcAlpha})`;
          fctx.lineWidth = 1.4;
          fctx.lineCap = 'round';
          const ar = curW * 0.68;
          fctx.beginPath();
          fctx.ellipse(0, 0, ar, curH * 0.14, 0, -0.35 + rotY * 0.2, 0.95 + rotY * 0.2);
          fctx.stroke();
          fctx.strokeStyle = `rgba(192, 86, 51, ${arcAlpha * 0.9})`;
          fctx.beginPath();
          fctx.ellipse(
            0,
            0,
            ar * 0.92,
            curH * 0.12,
            0,
            Math.PI - 0.35 + rotY * 0.2,
            Math.PI + 0.85 + rotY * 0.2
          );
          fctx.stroke();
          fctx.restore();
        }

        fctx.save();
        fctx.translate(bx, by);
        fctx.rotate(tiltZ);

        if (t < T_CRACK_START) {
          fctx.globalAlpha = popAlpha;
          // Chunky 3D side-shell thickness ridge when rotating edge-on
          if (Math.abs(sinY) > 0.08) {
            const sideShift = sinY * curW * 0.18;
            const sideRx = Math.max(curW * 0.11, curW * 0.44 * faceScaleX + Math.abs(sideShift) * 0.55);
            const sideGrad = fctx.createLinearGradient(-sideRx, -curH * 0.4, sideRx, curH * 0.4);
            sideGrad.addColorStop(0, '#5B2813');
            sideGrad.addColorStop(0.5, '#331509');
            sideGrad.addColorStop(1, '#1C0A04');
            fctx.fillStyle = sideGrad;
            fctx.beginPath();
            fctx.ellipse(sideShift * 0.42, 0, sideRx, curH * 0.465, 0, 0, Math.PI * 2);
            fctx.fill();
          }

          const activeImg = cosY >= 0 ? frontImg : backImg || frontImg;
          if (activeImg) {
            const shadeAlpha = (1 - Math.abs(cosY)) * 0.4;
            const faceShift = -sinY * curW * 0.08;
            drawShadedBeanFace(
              activeImg,
              faceShift,
              0,
              curW * faceScaleX,
              curH,
              shadeAlpha
            );
          } else {
            // Ultra-clean fallback only if image decoding somehow failed
            fctx.fillStyle = '#5B2813';
            fctx.beginPath();
            fctx.ellipse(0, 0, curW * 0.46 * faceScaleX, curH * 0.47, 0, 0, Math.PI * 2);
            fctx.fill();
          }
        } else if (frontImg) {
          // Split the real photographed bean along its exact S-seam and crumble away
          const cp = clamp((t - T_CRACK_START) / (T_CRACK_END - T_CRACK_START), 0, 1);
          const sep = easeOutCubic(cp) * curW * 0.22;
          const splitRot = easeOutCubic(cp) * 0.34;
          const halfScale = 1 - cp * 0.16;
          fctx.globalAlpha = 1 - easeInCubic(cp);

          fctx.save();
          fctx.translate(-sep, cp * 8);
          fctx.rotate(-splitRot);
          drawShadedBeanFace(frontImg, 0, 0, curW * halfScale, curH * halfScale, 0, 'left');
          fctx.restore();

          fctx.save();
          fctx.translate(sep, -cp * 6);
          fctx.rotate(splitRot);
          drawShadedBeanFace(frontImg, 0, 0, curW * halfScale, curH * halfScale, 0, 'right');
          fctx.restore();
        }
        fctx.restore();
      }

      // ============================================================
      // STAGE 2: 250 realistic freshly ground coffee grains -> vortex
      //          sweeping smoothly to dropX, dropY above the REAL cup
      // ============================================================
      if (t >= T_GRIND_START && t <= T_GRIND_END + 0.18) {
        const revealFactor = clamp(
          (t - T_REVEAL_START) / (T_REVEAL_END - T_REVEAL_START),
          0,
          1
        );

        // Soft fragrant warm coffee-dust haze right in the center of the grounds cloud
        const hazeIn = easeOutCubic((t - T_GRIND_START) / 0.28);
        const hazeOut = 1 - easeInCubic((t - 1.88) / 0.46);
        const hazeAlpha = hazeIn * hazeOut * 0.2 * (1 - revealFactor);
        if (hazeAlpha > 0.004) {
          const hazeR = beanH * 0.62;
          const hg = fctx.createRadialGradient(cx, cy + 6, hazeR * 0.06, cx, cy + 6, hazeR);
          hg.addColorStop(0, `rgba(96, 44, 18, ${hazeAlpha})`);
          hg.addColorStop(0.5, `rgba(142, 74, 36, ${hazeAlpha * 0.42})`);
          hg.addColorStop(1, 'rgba(142, 74, 36, 0)');
          fctx.fillStyle = hg;
          fctx.beginPath();
          fctx.ellipse(cx, cy + 6, hazeR * 1.18, hazeR * 0.72, 0, 0, Math.PI * 2);
          fctx.fill();
        }

        // Subtle warm amber-espresso swirling glow right where the grounds condense into the drop
        if (t >= 2.16 && t <= 2.58) {
          const vp = (t - 2.16) / 0.42;
          const vAlpha = Math.sin(vp * Math.PI) * 0.34;
          const vr = clamp(cup.rx * 0.34, 24, 58) * (1.2 - vp * 0.75);
          const vg = fctx.createRadialGradient(dropX, dropY, vr * 0.05, dropX, dropY, vr);
          vg.addColorStop(0, `rgba(232, 146, 68, ${vAlpha})`);
          vg.addColorStop(0.55, `rgba(176, 82, 34, ${vAlpha * 0.45})`);
          vg.addColorStop(1, 'rgba(30, 16, 9, 0)');
          fctx.fillStyle = vg;
          fctx.beginPath();
          fctx.arc(dropX, dropY, vr, 0, Math.PI * 2);
          fctx.fill();
        }

        const scaleUnit = beanH / 260;

        for (let i = 0; i < GRIND_GRAINS.length; i++) {
          const g = GRIND_GRAINS[i];
          const gt = t - (T_GRIND_START + g.jitterDelay);
          if (gt <= 0) continue;

          // Starting position directly inside the splitting bean
          const sx = cx + g.nu * beanW * 0.46;
          const sy = cy + g.nv * beanH * 0.46;

          const burstDur = T_GRIND_PEAK - T_GRIND_START;
          const holdDur = T_GRIND_HOLD - T_GRIND_PEAK;
          const funnelDur = Math.max(0.24, T_GRIND_END - T_GRIND_HOLD + g.funnelLag);

          // Target position in the swirling fresh-grounds cloud
          const bAng = g.baseAngle + g.burstSpin;
          const bRad = g.burstR * beanW * 0.78;
          const bx = cx + Math.cos(bAng) * bRad * g.burstEccX;
          const by = cy + Math.sin(bAng) * bRad * g.burstEccY + 8;

          let px = sx;
          let py = sy;
          let pScale = 1;
          let pAlpha = g.alpha;
          let pRot = g.rot0 + gt * g.rotSpeed;

          if (gt < burstDur) {
            // Burst outward along the bean's angular momentum
            const p = easeOutCubic(gt / burstDur);
            px = lerp(sx, bx, p);
            py = lerp(sy, by, p);
            pScale = lerp(0.35, 1.05, p);
            pAlpha = g.alpha * clamp(gt / 0.075, 0, 1);
          } else if (gt < burstDur + holdDur) {
            // Graceful swirling vortex as rich freshly ground coffee
            const hp = (gt - burstDur) / holdDur;
            const ang = bAng + hp * 0.58;
            const r = bRad * (1 - hp * 0.08);
            px = cx + Math.cos(ang) * r * g.burstEccX;
            py = cy + Math.sin(ang) * r * g.burstEccY + 8 + hp * 4;
            pScale = 1.02 - hp * 0.06;
          } else {
            // Spiral tightly & sweep along a graceful curved arc into (dropX, dropY)
            const fp = (gt - burstDur - holdDur) / funnelDur;
            if (fp >= 1) continue;
            const ep = easeInOutCubic(fp);
            const tight = 1 - easeInCubic(fp);
            const ang = bAng + 0.58 + fp * g.swirlSpin * (1 + fp * 1.4);
            const r = bRad * 0.92 * tight;

            // Curved quadratic Bezier trajectory from screen center toward drop anchor above the REAL cup
            const ctrlX = (cx + dropX) * 0.5 - (dropX - cx) * 0.12 + g.arcBend * (1 - ep);
            const ctrlY = Math.min(cy, dropY) - clamp(vh * 0.08, 30, 75) + g.arcBend * 0.25 * (1 - ep);
            const inv = 1 - ep;
            const pathX = inv * inv * cx + 2 * inv * ep * ctrlX + ep * ep * dropX;
            const pathY = inv * inv * (cy + 12) + 2 * inv * ep * ctrlY + ep * ep * dropY;

            px = pathX + Math.cos(ang) * r * g.burstEccX;
            py = pathY + Math.sin(ang) * r * g.burstEccY;
            pScale = lerp(0.96, 0.14, easeInCubic(fp));
            pAlpha = g.alpha * (1 - clamp((fp - 0.78) / 0.22, 0, 1));
            pRot += fp * 10;
          }

          if (pAlpha <= 0.01) continue;
          const rPx = g.size * scaleUnit * pScale;

          // Faint ambient shadow speck on the cream kraft paper (fades once aperture opens)
          if (revealFactor < 0.7 && (g.layer === 'core' || g.layer === 'mid') && rPx > 1.8) {
            fctx.fillStyle = `rgba(48, 24, 10, ${0.14 * pAlpha * (1 - revealFactor)})`;
            fctx.beginPath();
            fctx.ellipse(px + 2.2, py + 5.5, rPx * 0.95, rPx * 0.62, pRot, 0, Math.PI * 2);
            fctx.fill();
          }

          fctx.save();
          fctx.globalAlpha = pAlpha;
          fctx.translate(px, py);
          fctx.rotate(pRot);

          if (g.layer === 'bokeh') {
            const bg = fctx.createRadialGradient(0, 0, 0, 0, 0, rPx);
            bg.addColorStop(0, g.color);
            bg.addColorStop(1, 'rgba(60, 26, 10, 0)');
            fctx.fillStyle = bg;
            fctx.beginPath();
            fctx.arc(0, 0, rPx, 0, Math.PI * 2);
            fctx.fill();
          } else if (g.layer === 'fine') {
            fctx.fillStyle = g.color;
            fctx.fillRect(-rPx * 0.5, -rPx * 0.5, rPx * 1.1, rPx * 0.9);
          } else {
            // Irregular faceted matte roasted coffee crumb polygon
            fctx.beginPath();
            for (let v = 0; v < g.verts.length; v++) {
              const vx = Math.cos(g.verts[v].a) * g.verts[v].r * rPx;
              const vy = Math.sin(g.verts[v].a) * g.verts[v].r * rPx;
              if (v === 0) fctx.moveTo(vx, vy);
              else fctx.lineTo(vx, vy);
            }
            fctx.closePath();
            fctx.fillStyle = g.color;
            fctx.fill();

            // Subtle lit roasted micro-facet edge for tactile macro grit depth
            if (rPx > 2.2) {
              fctx.strokeStyle = g.hiColor;
              fctx.lineWidth = 0.6;
              fctx.globalAlpha = pAlpha * 0.55;
              fctx.beginPath();
              fctx.moveTo(
                Math.cos(g.verts[0].a) * g.verts[0].r * rPx * 0.78,
                Math.sin(g.verts[0].a) * g.verts[0].r * rPx * 0.78
              );
              fctx.lineTo(
                Math.cos(g.verts[1].a) * g.verts[1].r * rPx * 0.78,
                Math.sin(g.verts[1].a) * g.verts[1].r * rPx * 0.78
              );
              fctx.stroke();
            }
          }

          fctx.restore();
        }
      }

      // ============================================================
      // STAGE 3 & 4: Photorealistic espresso drop condenses, hangs taut,
      //              casts a rising contact shadow on the cappuccino foam,
      //              and plunges straight into the REAL cup on screen
      // ============================================================
      const dropHBase = clamp(cup.rx * 0.4, 28, 66);
      const dropAspect =
        dropImg && dropImg.naturalHeight > 0
          ? dropImg.naturalWidth / dropImg.naturalHeight
          : 182 / 320;
      const dropWBase = dropHBase * dropAspect;
      const baseDropR = dropWBase * 0.48;
      const onDarkFactor = clamp((t - (T_REVEAL_START + 0.08)) / 0.34, 0, 1);

      if (t >= T_DROP_START && t <= T_DROP_IMPACT + 0.055) {
        // Center of the droplet's rounded belly sits at ~72% down the cutout height
        const bellyFrac = 0.72;
        let curBellyY = dropY;
        let sx = 1;
        let sy = 1;
        let alpha = 1;
        let fallP = 0;

        if (t < T_DROP_HANG) {
          // Condense from swirling grounds with organic Rayleigh surface-tension wobble
          const p = (t - T_DROP_START) / (T_DROP_HANG - T_DROP_START);
          const grow = easeOutCubic(clamp(p * 1.24, 0, 1));
          const wobble = Math.sin(p * Math.PI * 3.5) * Math.exp(-p * 3.8) * 0.14;
          sx = grow * (1 + wobble);
          sy = grow * (1 - wobble * 0.85);
          alpha = clamp(p / 0.22, 0, 1);
        } else if (t < T_DROP_FALL) {
          // Hang heavy & taut directly above the real cup as gravity stretches the drop
          const p = (t - T_DROP_HANG) / (T_DROP_FALL - T_DROP_HANG);
          const ep = easeInCubic(p);
          sx = lerp(1.0, 0.86, ep);
          sy = lerp(1.0, 1.24, ep);
          curBellyY = dropY + ep * (dropHBase * 0.28);
        } else {
          // Free-fall straight into (cup.x, cup.y) under gravitational acceleration
          fallP = clamp((t - T_DROP_FALL) / (T_DROP_IMPACT - T_DROP_FALL), 0, 1);
          const startY = dropY + dropHBase * 0.28;
          const overT = Math.max(0, t - T_DROP_IMPACT);
          // Carry momentum seamlessly downward past cup.y while submerging behind the foam plane
          curBellyY =
            lerp(startY, cup.y + 1, Math.pow(fallP, 2.08)) + overT * dropHBase * 6.5;
          const stretch = 1 + 0.22 * fallP;
          sx = 0.9 / Math.sqrt(stretch);
          sy = 1.06 * stretch;

          if (overT > 0) {
            alpha = 1 - overT / 0.055;
          }
        }

        // Approaching contact shadow on the real cappuccino foam surface (anchors real 3D depth)
        if (fallP > 0.35 && cup.visible && t <= T_DROP_IMPACT + 0.02) {
          const sp = clamp((fallP - 0.35) / 0.65, 0, 1);
          const shAlpha = sp * sp * 0.42;
          const shRx = dropWBase * lerp(0.95, 0.44, easeInCubic(sp));
          const shRy = shRx * (cup.ry / Math.max(1, cup.rx)) * 1.15;
          fctx.save();
          fctx.translate(cup.x, cup.y + 1);
          fctx.scale(1, shRy / Math.max(1, shRx));
          const shg = fctx.createRadialGradient(0, 0, shRx * 0.08, 0, 0, shRx);
          shg.addColorStop(0, `rgba(42, 16, 5, ${shAlpha})`);
          shg.addColorStop(0.6, `rgba(68, 28, 10, ${shAlpha * 0.45})`);
          shg.addColorStop(1, 'rgba(68, 28, 10, 0)');
          fctx.fillStyle = shg;
          fctx.beginPath();
          fctx.arc(0, 0, shRx, 0, Math.PI * 2);
          fctx.fill();
          fctx.restore();
        }

        const drawW = dropWBase * sx;
        const drawH = dropHBase * sy;

        fctx.save();
        // Clip cleanly at the real cappuccino foam plane so the drop physically submerges on entry
        if (fallP > 0.72 && cup.visible) {
          fctx.beginPath();
          fctx.rect(0, 0, vw, cup.y + 3.5);
          fctx.clip();
        }

        if (dropImg && drawW > 1 && drawH > 1) {
          // Subtle warm backlit studio rim aura so the dark amber drop sings over the dark wall
          if (onDarkFactor > 0.05) {
            const gr = Math.max(drawW, drawH * 0.65) * 1.1;
            const glow = fctx.createRadialGradient(dropX, curBellyY, gr * 0.1, dropX, curBellyY, gr);
            glow.addColorStop(0, `rgba(232, 148, 72, ${0.18 * onDarkFactor * alpha})`);
            glow.addColorStop(0.6, `rgba(182, 86, 38, ${0.06 * onDarkFactor * alpha})`);
            glow.addColorStop(1, 'rgba(30, 16, 9, 0)');
            fctx.fillStyle = glow;
            fctx.beginPath();
            fctx.arc(dropX, curBellyY, gr, 0, Math.PI * 2);
            fctx.fill();
          }

          // Whisper-thin delicate elongated liquid motion streak while falling fast
          if (fallP > 0.25 && fallP < 0.98) {
            const tipY = curBellyY - drawH * bellyFrac;
            const wakeLen = dropHBase * fallP * 0.65;
            const wg = fctx.createLinearGradient(dropX, tipY - wakeLen, dropX, tipY + 4);
            wg.addColorStop(0, 'rgba(218, 128, 56, 0)');
            wg.addColorStop(1, `rgba(218, 128, 56, ${0.22 * alpha})`);
            fctx.strokeStyle = wg;
            fctx.lineWidth = Math.max(1, drawW * 0.1);
            fctx.lineCap = 'round';
            fctx.beginPath();
            fctx.moveTo(dropX, tipY - wakeLen);
            fctx.lineTo(dropX, tipY + 4);
            fctx.stroke();
          }

          fctx.globalAlpha = clamp(alpha, 0, 1);
          fctx.drawImage(
            dropImg,
            dropX - drawW * 0.498,
            curBellyY - drawH * bellyFrac,
            drawW,
            drawH
          );
        } else {
          drawRealisticDrop(
            fctx,
            dropX,
            curBellyY,
            drawW * 0.45,
            drawH * 0.34,
            0.25,
            alpha,
            onDarkFactor
          );
        }
        fctx.restore();
      }

      // Tiny glistening micro-satellite droplets left behind when the drop's neck snaps off
      if (t >= T_DROP_FALL && t <= T_DROP_FALL + 0.36) {
        const dt = t - T_DROP_FALL;
        for (let i = 0; i < MICRO_SATELLITES.length; i++) {
          const ms = MICRO_SATELLITES[i];
          const mt = dt - ms.delay;
          if (mt <= 0 || mt >= ms.life) continue;
          const mp = mt / ms.life;
          const my = dropY - dropHBase * 0.35 + ms.vy * mt + 170 * mt * mt;
          const mr = baseDropR * ms.r * (1 - mp * 0.55);
          fctx.save();
          fctx.globalAlpha = (1 - mp * mp) * 0.9;
          const mg = fctx.createRadialGradient(
            dropX + ms.xOff - mr * 0.3,
            my - mr * 0.3,
            0,
            dropX + ms.xOff,
            my,
            mr
          );
          mg.addColorStop(0, '#FFF0D4');
          mg.addColorStop(0.48, '#D27232');
          mg.addColorStop(1, '#361306');
          fctx.fillStyle = mg;
          fctx.beginPath();
          fctx.arc(dropX + ms.xOff, my, mr, 0, Math.PI * 2);
          fctx.fill();
          fctx.restore();
        }
      }

      // ============================================================
      // STAGE 5: Photorealistic cappuccino foam splash, rebound jet,
      //          directionally-lit frothy ripples & micro-droplets
      //          directly inside the REAL ceramic cup on screen
      // ============================================================
      if (t >= T_DROP_IMPACT - 0.01 && cup.visible) {
        const st = t - T_DROP_IMPACT;

        // 5A. Clip-constrained cappuccino foam ripples, espresso mix ring & soft crown shadow
        fctx.save();
        fctx.beginPath();
        fctx.ellipse(cup.x, cup.y, cup.rx * 0.97, cup.ry * 0.97, 0, 0, Math.PI * 2);
        fctx.clip();

        // Subtle warm espresso swirl & foam stain where the espresso drop enters the cappuccino foam
        if (st >= 0 && st < 0.98) {
          const mp = st / 0.98;
          const mFade = clamp(mp / 0.1, 0, 1) * Math.pow(1 - mp, 1.35);
          const mRx = cup.rx * lerp(0.08, 0.24, easeOutCubic(mp));
          const mRy = mRx * (cup.ry / Math.max(1, cup.rx));
          fctx.save();
          fctx.translate(cup.x, cup.y);
          fctx.scale(1, mRy / Math.max(1, mRx));
          const mg = fctx.createRadialGradient(0, 0, mRx * 0.08, 0, 0, mRx);
          mg.addColorStop(0, `rgba(58, 22, 6, ${mFade * 0.44})`);
          mg.addColorStop(0.5, `rgba(128, 58, 18, ${mFade * 0.28})`);
          mg.addColorStop(0.82, `rgba(252, 228, 184, ${mFade * 0.22})`);
          mg.addColorStop(1, 'rgba(238, 180, 92, 0)');
          fctx.fillStyle = mg;
          fctx.beginPath();
          fctx.arc(0, 0, mRx, 0, Math.PI * 2);
          fctx.fill();
          fctx.restore();
        }

        // Soft diffused shadow cast by the erupting foam crown onto the surrounding cappuccino surface
        if (st >= 0 && st < 0.36) {
          const cp = st / 0.36;
          const shAlpha = Math.sin(cp * Math.PI) * 0.26;
          const shRx = cup.rx * lerp(0.24, 0.56, easeOutCubic(cp));
          const shRy = shRx * (cup.ry / Math.max(1, cup.rx)) * 1.1;
          fctx.save();
          fctx.translate(cup.x + cup.rx * 0.04, cup.y + 3);
          fctx.scale(1, shRy / Math.max(1, shRx));
          const sg = fctx.createRadialGradient(0, 0, shRx * 0.25, 0, 0, shRx);
          sg.addColorStop(0, `rgba(74, 32, 10, ${shAlpha})`);
          sg.addColorStop(0.7, `rgba(98, 46, 16, ${shAlpha * 0.4})`);
          sg.addColorStop(1, 'rgba(98, 46, 16, 0)');
          fctx.fillStyle = sg;
          fctx.beginPath();
          fctx.arc(0, 0, shRx, 0, Math.PI * 2);
          fctx.fill();
          fctx.restore();
        }

        // 3 soft, velvety directionally-lit cappuccino foam waves (not sharp geometric vector lines)
        const ripples = [
          { delay: 0.0, dur: 0.88, strength: 0.62, band: 4.8 },
          { delay: 0.14, dur: 0.84, strength: 0.44, band: 3.6 },
          { delay: 0.38, dur: 0.68, strength: 0.34, band: 2.8 },
        ];
        for (let r = 0; r < ripples.length; r++) {
          const rp = (st - ripples[r].delay) / ripples[r].dur;
          if (rp <= 0 || rp >= 1) continue;
          const rad = lerp(0.1, 0.99, easeOutCubic(rp));
          const fade = Math.sin(clamp(rp * 5.5, 0, Math.PI / 2)) * Math.pow(1 - rp, 1.55);
          const alpha = fade * ripples[r].strength;
          const erx = cup.rx * rad;
          const ery = cup.ry * rad;
          const band = ripples[r].band * clamp(cup.rx / 140, 0.65, 1.2) * (0.75 + rp * 0.55);

          // Upper-left shadowed caramel wave trough (matches upper-left studio light)
          const troughGrad = fctx.createLinearGradient(
            cup.x - erx,
            cup.y - ery,
            cup.x + erx,
            cup.y + ery
          );
          troughGrad.addColorStop(0, `rgba(148, 76, 22, ${alpha * 0.18})`);
          troughGrad.addColorStop(0.5, `rgba(116, 54, 14, ${alpha * 0.42})`);
          troughGrad.addColorStop(1, `rgba(92, 40, 10, ${alpha * 0.52})`);
          fctx.strokeStyle = troughGrad;
          fctx.lineWidth = band * 1.15;
          fctx.beginPath();
          fctx.ellipse(cup.x, cup.y + band * 0.28, erx, ery, 0, 0, Math.PI * 2);
          fctx.stroke();

          // Broad sunlit velvety micro-foam crest
          const crestGrad = fctx.createLinearGradient(
            cup.x - erx,
            cup.y - ery,
            cup.x + erx,
            cup.y + ery
          );
          crestGrad.addColorStop(0, `rgba(255, 240, 208, ${alpha * 0.52})`);
          crestGrad.addColorStop(0.55, `rgba(255, 232, 186, ${alpha * 0.68})`);
          crestGrad.addColorStop(1, `rgba(252, 222, 168, ${alpha * 0.34})`);
          fctx.strokeStyle = crestGrad;
          fctx.lineWidth = band * 0.72;
          fctx.beginPath();
          fctx.ellipse(cup.x, cup.y - band * 0.18, erx * 1.01, ery * 1.02, 0, 0, Math.PI * 2);
          fctx.stroke();

          // Soft inner sunlit specular foam rim
          fctx.strokeStyle = `rgba(255, 246, 226, ${alpha * 0.38})`;
          fctx.lineWidth = Math.max(0.9, band * 0.24);
          fctx.beginPath();
          fctx.ellipse(cup.x, cup.y - band * 0.22, erx * 1.015, ery * 1.025, 0, 0, Math.PI * 2);
          fctx.stroke();
        }
        fctx.restore();

        // Shared upper-space + front-ceramic-rim clip so foam splash can rise freely above the cup
        // while never spilling over the front outer ceramic lip
        const clipInsideFrontRim = () => {
          fctx.beginPath();
          fctx.moveTo(0, 0);
          fctx.lineTo(vw, 0);
          fctx.lineTo(vw, cup.y + 4);
          fctx.lineTo(cup.x + cup.rx * 0.96, cup.y + 4);
          fctx.ellipse(cup.x, cup.y + 2, cup.rx * 0.96, cup.ry * 0.94, 0, 0, Math.PI, false);
          fctx.lineTo(0, cup.y + 4);
          fctx.closePath();
          fctx.clip();
        };

        // 5B. Real photographed high-speed bubbly cappuccino foam crown splash
        if (st >= 0 && st < 0.38 && crownImg) {
          const cp = st / 0.38;
          const riseP = clamp(cp / 0.36, 0, 1);
          const fallDownP = clamp((cp - 0.36) / 0.64, 0, 1);
          const scaleY =
            cp < 0.36
              ? lerp(0.1, 1.06, easeOutCubic(riseP))
              : lerp(1.06, 0.24, easeInCubic(fallDownP));
          const scaleX = lerp(0.64, 1.18, easeOutCubic(cp));
          const alpha =
            clamp(cp / 0.09, 0, 1) * (1 - easeInCubic(clamp((cp - 0.5) / 0.5, 0, 1)));

          const baseW = cup.rx * 1.66;
          const aspect =
            crownImg.naturalHeight > 0
              ? crownImg.naturalHeight / crownImg.naturalWidth
              : 319 / 540;
          const baseH = baseW * aspect;
          const dw = baseW * scaleX;
          const dh = baseH * scaleY;

          fctx.save();
          clipInsideFrontRim();
          fctx.globalAlpha = clamp(alpha, 0, 1);
          fctx.drawImage(
            crownImg,
            cup.x - dw * CROWN_ANCHOR_U,
            cup.y + 3 - dh * CROWN_ANCHOR_V,
            dw,
            dh
          );
          fctx.restore();
        }

        // 5C. Real photographed high-speed cappuccino foam Worthington rebound jet
        if (st >= 0.14 && st < 0.58 && jetImg) {
          const jp = (st - 0.14) / 0.44;
          const upP = clamp(jp / 0.38, 0, 1);
          const downP = clamp((jp - 0.52) / 0.48, 0, 1);
          const scaleY =
            jp < 0.38
              ? lerp(0.08, 1.04, easeOutCubic(upP))
              : jp < 0.52
                ? lerp(1.04, 1.0, (jp - 0.38) / 0.14)
                : lerp(1.0, 0.18, easeInCubic(downP));
          const scaleX = lerp(0.84, 1.14, easeOutCubic(jp));
          const alpha =
            clamp(jp / 0.11, 0, 1) * (1 - easeInCubic(clamp((jp - 0.6) / 0.4, 0, 1)));

          const baseW = cup.rx * 1.16;
          const aspect =
            jetImg.naturalHeight > 0
              ? jetImg.naturalHeight / jetImg.naturalWidth
              : 385 / 420;
          const baseH = baseW * aspect;
          const dw = baseW * scaleX;
          const dh = baseH * scaleY;

          fctx.save();
          clipInsideFrontRim();
          fctx.globalAlpha = clamp(alpha, 0, 1);
          fctx.drawImage(
            jetImg,
            cup.x - dw * JET_ANCHOR_U,
            cup.y + 3 - dh * JET_ANCHOR_V,
            dw,
            dh
          );
          fctx.restore();
        }

        // 5D. 16 subtle ballistic cappuccino-foam droplets with landing micro-ripples inside the cup
        const grav = cup.rx * 6.2;
        for (let i = 0; i < SPLASH_DROPLETS.length; i++) {
          const d = SPLASH_DROPLETS[i];
          const dt = st - d.delay;
          if (dt <= 0) continue;

          const vx0 = d.vx * cup.rx;
          const vy0 = d.vy * cup.rx;
          // Exact time when droplet returns to crema surface y = cup.y
          const landDt = (-2 * vy0) / grav;

          if (dt >= landDt && dt < landDt + 0.24 && d.kind !== 'mist') {
            // Tiny delicate micro-ripple where the flying foam droplet splashes back into the cup
            const landDamp = 1 - Math.exp(-d.drag * landDt);
            const lx = cup.x + d.x0 * cup.rx + (vx0 / d.drag) * landDamp;
            const normX = (lx - cup.x) / (cup.rx * 0.9);
            if (Math.abs(normX) < 1) {
              const mp = (dt - landDt) / 0.24;
              const mrx = cup.rx * lerp(0.015, 0.068, easeOutCubic(mp));
              const mry = mrx * (cup.ry / Math.max(1, cup.rx));
              const ma = (1 - mp) * 0.45;
              fctx.strokeStyle = `rgba(255, 238, 204, ${ma})`;
              fctx.lineWidth = 1.1;
              fctx.beginPath();
              fctx.ellipse(lx, cup.y + 1, mrx, mry, 0, 0, Math.PI * 2);
              fctx.stroke();
            }
            continue;
          }

          if (dt >= Math.min(d.life, landDt)) continue;

          const dp = dt / d.life;
          const damp = 1 - Math.exp(-d.drag * dt);
          const dx = (vx0 / d.drag) * damp;
          const dy = vy0 * dt + 0.5 * grav * dt * dt;
          const px = cup.x + d.x0 * cup.rx + dx;
          const py = cup.y + dy;

          const cvx = vx0 * Math.exp(-d.drag * dt);
          const cvy = vy0 + grav * dt;
          const speed = Math.hypot(cvx, cvy);
          const ang = Math.atan2(cvy, cvx);

          const baseR = Math.max(0.85, d.r * cup.rx);
          const stretch = clamp(1 + speed / (cup.rx * 4.6), 1, 1.78);
          const rx = baseR * stretch;
          const ry = baseR / Math.sqrt(stretch);
          const alpha =
            clamp(dp / 0.1, 0, 1) * (1 - Math.pow(clamp((dp - 0.66) / 0.34, 0, 1), 1.6));

          fctx.save();
          fctx.globalAlpha = alpha;
          fctx.translate(px, py);
          fctx.rotate(ang);

          const dg = fctx.createRadialGradient(-rx * 0.2, -ry * 0.25, 0, 0, 0, rx);
          if (d.kind === 'crema') {
            dg.addColorStop(0, '#FFF4DF');
            dg.addColorStop(0.5, '#EDC078');
            dg.addColorStop(1, '#B36A28');
          } else if (d.kind === 'espresso') {
            dg.addColorStop(0, '#F5C98E');
            dg.addColorStop(0.45, '#B65A22');
            dg.addColorStop(1, '#4C1E08');
          } else {
            dg.addColorStop(0, '#FFF5E2');
            dg.addColorStop(0.58, '#EBC07C');
            dg.addColorStop(1, 'rgba(202, 130, 56, 0)');
          }

          fctx.fillStyle = dg;
          fctx.beginPath();
          fctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          fctx.fill();
          fctx.restore();
        }

        // 5E. Soft warm aromatic vapor wisps rising right after the splash
        for (let i = 0; i < STEAM_WISPS.length; i++) {
          const w = STEAM_WISPS[i];
          const wt = st - w.delay;
          if (wt <= 0 || wt >= w.life) continue;
          const wp = wt / w.life;
          const wx = cup.x + w.xOff * cup.rx + Math.sin(wp * Math.PI * 1.4) * w.drift;
          const wy = cup.y - cup.ry * 0.4 - easeOutCubic(wp) * w.rise;
          const wr = lerp(w.r0, w.r1, wp) * clamp(cup.rx / 130, 0.7, 1.25);
          const wa = Math.sin(wp * Math.PI) * w.alpha;

          const sg = fctx.createRadialGradient(wx, wy, 0, wx, wy, wr);
          sg.addColorStop(0, `rgba(251, 243, 228, ${wa})`);
          sg.addColorStop(0.55, `rgba(242, 226, 200, ${wa * 0.4})`);
          sg.addColorStop(1, 'rgba(242, 226, 200, 0)');
          fctx.fillStyle = sg;
          fctx.beginPath();
          fctx.arc(wx, wy, wr, 0, Math.PI * 2);
          fctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    // Wait briefly for the bean cutouts (needed at t=0); drop & splash cutouts load in parallel well before t=2.3s
    const timeout = new Promise<void>((resolve) => window.setTimeout(() => resolve(), 600));
    loadImg(espressoDropSrc, (img) => {
      dropImg = img;
    });
    loadImg(cremaCrownSrc, (img) => {
      crownImg = img;
    });
    loadImg(cremaJetSrc, (img) => {
      jetImg = img;
    });

    const beanReady = Promise.all([
      loadImg(beanFrontSrc, (img) => {
        frontImg = img;
      }),
      loadImg(beanBackSrc, (img) => {
        backImg = img;
      }),
    ]);
    Promise.race([beanReady, timeout]).then(() => {
      if (cancelledRef.current) return;
      rafId = window.requestAnimationFrame(renderFrame);
    });

    return () => {
      cancelledRef.current = true;
      window.cancelAnimationFrame(scrollResetRaf);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (phase === 'done') {
    return null;
  }

  const isSkipping = phase === 'skipping';
  const isInteractive = phase === 'interactive';

  return (
    <div
      role="presentation"
      className={`fixed inset-0 z-[100] select-none overflow-hidden transition-opacity duration-300 ${
        isSkipping ? 'opacity-0 pointer-events-none' : 'opacity-100'
      } ${isInteractive ? 'pointer-events-none' : ''}`}
    >
      {/* Cream kraft-paper backdrop canvas with radial aperture revealing the real hero */}
      <canvas
        ref={backdropRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Quiet brand wordmark resting on the warm cream kraft backdrop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 bottom-10 sm:bottom-12 flex flex-col items-center transition-all duration-300 ${
          isDarkStage ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
        }`}
      >
        <span className="font-display text-3xl sm:text-[2.1rem] font-bold tracking-tight text-[#261710] inline-flex items-baseline">
          <span>Зер</span>
          <span className="italic text-[#C05633] font-semibold">но</span>
          <span className="text-[#C05633] text-xl leading-none ml-0.5">°</span>
        </span>
        <span className="mt-1 text-[11px] uppercase tracking-[0.2em] text-[#7C6050] font-medium">
          Казань · обжарка раз в 7 дней
        </span>
      </div>

      {/* Foreground 60fps photorealistic canvas: 3D bean, 250 grounds, drop, and real-cup splash */}
      <canvas
        ref={fxRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Subtle skip button while the cream backdrop is active */}
      {!isInteractive && (
        <button
          type="button"
          onClick={handleSkip}
          className={`fixed bottom-6 right-6 z-20 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C05633] ${
            isDarkStage
              ? 'text-[#EADEC9]/75 hover:text-[#FBF7EE]'
              : 'text-[#593E30]/80 hover:text-[#261710]'
          }`}
        >
          Пропустить
        </button>
      )}
    </div>
  );
};
