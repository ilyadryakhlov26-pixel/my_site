import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { HERO_VISUAL } from '../data/clinicData';
import { ClinicLogo } from './ClinicLogo';

interface HeroToothStageProps {
  /** Normalized pointer offset (-1..1) shared from the parent hero band for subtle parallax */
  pointerRef?: MutableRefObject<{ x: number; y: number }>;
  className?: string;
  decorative?: boolean;
}

interface OrbitRibbon {
  cxOffset: number;
  rx: number;
  rz: number;
  cyOffset: number;
  /** Negative tiltX pitches the front arc lower, matching the camera looking slightly down at the tooth */
  tiltX: number;
  tiltZ: number;
  waveAmp: number;
  waveFreq: number;
  speed: number;
  phase: number;
  width: number;
  baseAlpha: number;
  pulses: number;
  trailLen: number;
  whisper: number;
  companion?: {
    rxDelta: number;
    rzDelta: number;
    cyDelta: number;
    phaseOffset: number;
    width: number;
    alphaMult: number;
  };
}

interface OrbitMote {
  cxOffset: number;
  rx: number;
  rz: number;
  cyOffset: number;
  tiltX: number;
  tiltZ: number;
  speed: number;
  phase: number;
  radius: number;
  alpha: number;
}

interface StarGlint {
  /** Normalized coordinates inside the 1200x896 stage */
  nx: number;
  ny: number;
  size: number;
  speed: number;
  phase: number;
  tilt: number;
  peakAlpha: number;
}

interface RimGlint {
  /** Normalized position along the glass dome perimeter (0 = bottom-left, 0.5 = top apex, 1 = bottom-right) */
  startS: number;
  /** Arc travel speed in normalized perimeter units per second */
  speed: number;
  /** Visible glowing streak span in normalized perimeter units */
  span: number;
  /** Peak stroke width multiplier */
  width: number;
  peakAlpha: number;
  /** Optional bounce/range within the rim so highlights glide smoothly across the dome */
  minS: number;
  maxS: number;
}

interface ProjectedPoint {
  sx: number;
  sy: number;
  z: number;
}

interface RimSample {
  nx: number;
  ny: number;
  s: number;
}

interface RibbonLayer {
  /** Normalized start position along the trail (0 = far tail, 1 = glowing head) */
  startFrac: number;
  widthMult: number;
  color: string;
  shadowColor?: string;
  shadowBlur?: number;
  alphaMult: number;
}

// Centered directly on the upright sculpted molar inside the 1200x896 (4:3) hero render
const CENTER_X = 0.492;
const CENTER_Y = 0.495;
const FOV = 2.05;
const TAU = Math.PI * 2;
const RING_STEPS = 136;
const TRAIL_STEPS = 96;

/**
 * Pixel-verified normalized outer perimeter of the transparent tooth-shaped glass shield
 * (bottom-left -> left wall -> top arch -> right wall -> bottom-right) for traveling rim glow.
 */
const GLASS_RIM_CTRL: ReadonlyArray<readonly [number, number]> = [
  [0.312, 0.854],
  [0.273, 0.79],
  [0.241, 0.7],
  [0.219, 0.59],
  [0.21, 0.46],
  [0.212, 0.322],
  [0.228, 0.204],
  [0.264, 0.124],
  [0.324, 0.082],
  [0.41, 0.069],
  [0.5, 0.067],
  [0.59, 0.07],
  [0.672, 0.084],
  [0.728, 0.129],
  [0.76, 0.21],
  [0.775, 0.325],
  [0.777, 0.455],
  [0.765, 0.585],
  [0.741, 0.7],
  [0.705, 0.795],
  [0.66, 0.862],
];

function buildGlassRimSamples(segsPerSpan = 10): RimSample[] {
  const raw: Array<{ nx: number; ny: number }> = [];
  const n = GLASS_RIM_CTRL.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = GLASS_RIM_CTRL[Math.max(0, i - 1)];
    const p1 = GLASS_RIM_CTRL[i];
    const p2 = GLASS_RIM_CTRL[i + 1];
    const p3 = GLASS_RIM_CTRL[Math.min(n - 1, i + 2)];
    for (let s = 0; s < segsPerSpan; s++) {
      const t = s / segsPerSpan;
      const t2 = t * t;
      const t3 = t2 * t;
      const nx =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const ny =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      raw.push({ nx, ny });
    }
  }
  raw.push({ nx: GLASS_RIM_CTRL[n - 1][0], ny: GLASS_RIM_CTRL[n - 1][1] });

  // Arc-length parameterization (accounting for 1200/896 aspect so rim speed is optically uniform)
  const aspect = 1200 / 896;
  const dists = [0];
  let total = 0;
  for (let i = 1; i < raw.length; i++) {
    const dx = (raw[i].nx - raw[i - 1].nx) * aspect;
    const dy = raw[i].ny - raw[i - 1].ny;
    total += Math.hypot(dx, dy);
    dists.push(total);
  }

  return raw.map((pt, i) => ({
    nx: pt.nx,
    ny: pt.ny,
    s: total > 0 ? dists[i] / total : 0,
  }));
}

const GLASS_RIM_SAMPLES = buildGlassRimSamples(12);

function findRimIndex(targetS: number): number {
  let lo = 0;
  let hi = GLASS_RIM_SAMPLES.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (GLASS_RIM_SAMPLES[mid].s < targetS) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const RIM_GLINTS: RimGlint[] = [
  // Right sweeping vertical glass-wall reflection gliding upward/around the shoulder
  { startS: 0.72, speed: 0.085, span: 0.24, width: 3.1, peakAlpha: 0.88, minS: 0.44, maxS: 0.96 },
  // Left shoulder & top arch pearlescent shimmer
  { startS: 0.26, speed: 0.068, span: 0.22, width: 2.8, peakAlpha: 0.78, minS: 0.08, maxS: 0.58 },
  // Subtle full-perimeter traveling highlight catching the entire rounded shield
  { startS: 0.48, speed: 0.052, span: 0.18, width: 2.2, peakAlpha: 0.68, minS: 0.12, maxS: 0.92 },
];

/**
 * Airy, sweeping luminous white bands matching the reference composition:
 * keeps the upper glossy tooth crown clean and unobstructed while paired arcs flare
 * gracefully outside the right glass shield and sweep across the lower roots.
 */
const ORBIT_RIBBONS: OrbitRibbon[] = [
  // 1. Primary signature diagonal sweep wrapping gracefully outside the right glass bubble
  {
    cxOffset: 0.022,
    rx: 0.485,
    rz: 0.415,
    cyOffset: 0.055,
    tiltX: -0.52,
    tiltZ: -0.6,
    waveAmp: 0.014,
    waveFreq: 1,
    speed: 0.34,
    phase: 0.45,
    width: 2.35,
    baseAlpha: 0.98,
    pulses: 1,
    trailLen: 4.15,
    whisper: 0.28,
    companion: {
      rxDelta: 0.025,
      rzDelta: 0.021,
      cyDelta: 0.008,
      phaseOffset: -0.42,
      width: 0.95,
      alphaMult: 0.68,
    },
  },
  // 2. Wide embracing outer-shield loop framing the glass dome perimeter without slashing the crown
  {
    cxOffset: 0.016,
    rx: 0.465,
    rz: 0.455,
    cyOffset: -0.01,
    tiltX: -0.84,
    tiltZ: -0.76,
    waveAmp: 0.012,
    waveFreq: 1,
    speed: 0.24,
    phase: 5.7,
    width: 2.0,
    baseAlpha: 0.94,
    pulses: 1,
    trailLen: 3.95,
    whisper: 0.24,
    companion: {
      rxDelta: 0.023,
      rzDelta: 0.021,
      cyDelta: -0.01,
      phaseOffset: 0.58,
      width: 0.88,
      alphaMult: 0.6,
    },
  },
  // 3. Wide airy horizontal-tilted loop flaring generously out to the right mint backdrop
  {
    cxOffset: 0.034,
    rx: 0.515,
    rz: 0.388,
    cyOffset: 0.13,
    tiltX: -0.36,
    tiltZ: -0.18,
    waveAmp: 0.015,
    waveFreq: 1,
    speed: -0.28,
    phase: 0.2,
    width: 2.1,
    baseAlpha: 0.96,
    pulses: 1,
    trailLen: 4.3,
    whisper: 0.26,
    companion: {
      rxDelta: 0.025,
      rzDelta: 0.02,
      cyDelta: 0.014,
      phaseOffset: -0.68,
      width: 0.9,
      alphaMult: 0.6,
    },
  },
  // 4. Gentle counter-sweep across the lower waist & roots for depth symmetry
  {
    cxOffset: 0.008,
    rx: 0.448,
    rz: 0.378,
    cyOffset: 0.08,
    tiltX: -0.34,
    tiltZ: 0.24,
    waveAmp: 0.01,
    waveFreq: 2,
    speed: -0.33,
    phase: 1.55,
    width: 1.7,
    baseAlpha: 0.88,
    pulses: 2,
    trailLen: 2.9,
    whisper: 0.22,
  },
];

/**
 * Airy, luminous pearlescent-white multi-pass silk layers (with a whisper-soft frosty-aqua aura
 * so every streak stays radiant and crisp against both pale-mint and shaded-white surfaces).
 */
const TRAIL_LAYERS: RibbonLayer[] = [
  {
    startFrac: 0.0,
    widthMult: 5.0,
    color: '45, 212, 191',
    alphaMult: 0.17,
  },
  {
    startFrac: 0.08,
    widthMult: 3.2,
    color: '224, 252, 249',
    shadowColor: 'rgba(13, 148, 136, 0.26)',
    shadowBlur: 12,
    alphaMult: 0.52,
  },
  {
    startFrac: 0.24,
    widthMult: 1.75,
    color: '255, 255, 255',
    shadowColor: 'rgba(255, 255, 255, 0.92)',
    shadowBlur: 10,
    alphaMult: 0.86,
  },
  {
    startFrac: 0.58,
    widthMult: 1.15,
    color: '255, 255, 255',
    shadowColor: 'rgba(153, 246, 228, 0.92)',
    shadowBlur: 14,
    alphaMult: 1.0,
  },
];

const COMPANION_LAYERS: RibbonLayer[] = [
  {
    startFrac: 0.05,
    widthMult: 2.8,
    color: '204, 251, 241',
    shadowColor: 'rgba(20, 184, 166, 0.22)',
    shadowBlur: 7,
    alphaMult: 0.45,
  },
  {
    startFrac: 0.28,
    widthMult: 1.25,
    color: '255, 255, 255',
    shadowColor: 'rgba(255, 255, 255, 0.85)',
    shadowBlur: 6,
    alphaMult: 0.92,
  },
];

const ORBIT_MOTES: OrbitMote[] = [
  { cxOffset: 0.022, rx: 0.5, rz: 0.428, cyOffset: 0.048, tiltX: -0.52, tiltZ: -0.6, speed: 0.4, phase: 0.65, radius: 3.1, alpha: 0.92 },
  { cxOffset: 0.022, rx: 0.472, rz: 0.402, cyOffset: 0.072, tiltX: -0.52, tiltZ: -0.6, speed: 0.29, phase: 3.5, radius: 2.1, alpha: 0.72 },
  { cxOffset: 0.016, rx: 0.48, rz: 0.468, cyOffset: -0.018, tiltX: -0.84, tiltZ: -0.76, speed: 0.27, phase: 5.95, radius: 2.8, alpha: 0.86 },
  { cxOffset: 0.016, rx: 0.454, rz: 0.442, cyOffset: 0.008, tiltX: -0.84, tiltZ: -0.76, speed: 0.19, phase: 2.3, radius: 2.0, alpha: 0.68 },
  { cxOffset: 0.034, rx: 0.53, rz: 0.398, cyOffset: 0.125, tiltX: -0.36, tiltZ: -0.18, speed: -0.32, phase: 0.35, radius: 3.0, alpha: 0.88 },
  { cxOffset: 0.034, rx: 0.502, rz: 0.374, cyOffset: 0.148, tiltX: -0.36, tiltZ: -0.18, speed: -0.22, phase: 2.95, radius: 2.0, alpha: 0.66 },
  { cxOffset: 0.034, rx: 0.52, rz: 0.392, cyOffset: 0.136, tiltX: -0.36, tiltZ: -0.18, speed: -0.26, phase: 5.2, radius: 2.3, alpha: 0.76 },
  { cxOffset: 0.008, rx: 0.46, rz: 0.39, cyOffset: 0.072, tiltX: -0.34, tiltZ: 0.24, speed: -0.38, phase: 1.85, radius: 2.6, alpha: 0.8 },
  { cxOffset: 0.008, rx: 0.435, rz: 0.366, cyOffset: 0.092, tiltX: -0.34, tiltZ: 0.24, speed: -0.27, phase: 4.8, radius: 1.9, alpha: 0.64 },
  { cxOffset: 0.022, rx: 0.492, rz: 0.422, cyOffset: 0.058, tiltX: -0.52, tiltZ: -0.6, speed: 0.31, phase: 1.9, radius: 2.2, alpha: 0.74 },
];

// Whisper-delicate twinkling 4-point optical lens glints placed around the glass bubble like the reference
const STAR_GLINTS: StarGlint[] = [
  { nx: 0.742, ny: 0.148, size: 11.5, speed: 1.35, phase: 0.4, tilt: 0.12, peakAlpha: 0.92 },
  { nx: 0.808, ny: 0.268, size: 9.0, speed: 1.05, phase: 2.1, tilt: -0.18, peakAlpha: 0.8 },
  { nx: 0.875, ny: 0.535, size: 9.5, speed: 1.55, phase: 3.7, tilt: 0.22, peakAlpha: 0.78 },
  { nx: 0.778, ny: 0.715, size: 10.5, speed: 1.2, phase: 5.1, tilt: -0.08, peakAlpha: 0.84 },
  { nx: 0.248, ny: 0.142, size: 9.5, speed: 1.15, phase: 1.5, tilt: -0.14, peakAlpha: 0.8 },
  { nx: 0.292, ny: 0.728, size: 7.5, speed: 1.45, phase: 4.4, tilt: 0.16, peakAlpha: 0.68 },
];

function projectOrbitPoint(
  angle: number,
  cxOffset: number,
  rx: number,
  rz: number,
  cyOffset: number,
  tiltX: number,
  tiltZ: number,
  waveAmp: number,
  waveFreq: number,
  width: number,
  height: number,
  out: ProjectedPoint
) {
  const lx = Math.cos(angle) * rx;
  const lz = Math.sin(angle) * rz;
  const ly = waveAmp !== 0 ? Math.sin(angle * waveFreq) * waveAmp : 0;

  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const y1 = ly * cosX - lz * sinX;
  const z1 = ly * sinX + lz * cosX;

  const cosZ = Math.cos(tiltZ);
  const sinZ = Math.sin(tiltZ);
  const x2 = lx * cosZ - y1 * sinZ;
  const y2 = lx * sinZ + y1 * cosZ;

  // Uniform pixel scale relative to height so 3D circles stay geometrically round inside 4:3
  const persp = FOV / (FOV - z1);
  out.sx = (CENTER_X + cxOffset) * width + x2 * persp * height;
  out.sy = (CENTER_Y + cyOffset) * height + y2 * persp * height;
  out.z = z1;
}

/**
 * Traces only the portion of a polyline strictly on one side of z = 0,
 * interpolating exact zero-crossings so front/back occlusion splits cleanly.
 */
function traceDepthRuns(
  ctx: CanvasRenderingContext2D,
  points: ProjectedPoint[],
  count: number,
  wantFront: boolean,
  startOffset = 0
): boolean {
  let hasGeometry = false;
  let drawing = false;
  ctx.beginPath();

  for (let i = 0; i < count; i++) {
    const p = points[startOffset + i];
    const inside = wantFront ? p.z >= 0 : p.z < 0;

    if (i === 0) {
      if (inside) {
        ctx.moveTo(p.sx, p.sy);
        drawing = true;
      }
      continue;
    }

    const prev = points[startOffset + i - 1];
    const prevInside = wantFront ? prev.z >= 0 : prev.z < 0;

    if (inside && prevInside) {
      ctx.lineTo(p.sx, p.sy);
      hasGeometry = true;
    } else if (inside !== prevInside) {
      const denom = p.z - prev.z;
      const t = denom !== 0 ? -prev.z / denom : 0.5;
      const cx = prev.sx + (p.sx - prev.sx) * t;
      const cy = prev.sy + (p.sy - prev.sy) * t;
      if (inside) {
        ctx.moveTo(cx, cy);
        ctx.lineTo(p.sx, p.sy);
        drawing = true;
        hasGeometry = true;
      } else if (drawing) {
        ctx.lineTo(cx, cy);
        drawing = false;
        hasGeometry = true;
      }
    }
  }

  return hasGeometry;
}

function drawGlowOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
  isFront: boolean
) {
  if (alpha <= 0.01 || radius <= 0.2) return;
  const a = isFront ? alpha : alpha * 0.48;
  const r = radius * (isFront ? 1 : 0.8);
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, a)})`);
  grad.addColorStop(0.28, `rgba(240, 253, 250, ${a * 0.86})`);
  grad.addColorStop(0.58, `rgba(153, 246, 228, ${a * 0.34})`);
  grad.addColorStop(1, 'rgba(94, 234, 212, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function drawStarGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  armLen: number,
  tilt: number,
  alpha: number
) {
  if (alpha <= 0.02 || armLen <= 0.8) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.shadowBlur = 0;

  // Soft airy halo core
  const haloR = armLen * 0.95;
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, haloR);
  halo.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha)})`);
  halo.addColorStop(0.32, `rgba(230, 255, 250, ${alpha * 0.55})`);
  halo.addColorStop(1, 'rgba(153, 246, 228, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, TAU);
  ctx.fill();

  // Razor-thin tapered 4-point optical diffraction cross
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 0.96)})`;
  const w = Math.max(0.6, armLen * 0.085);
  const drawSpike = (len: number, thick: number, angle: number) => {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.quadraticCurveTo(thick * 0.4, -thick * 0.4, thick, 0);
    ctx.quadraticCurveTo(thick * 0.4, thick * 0.4, 0, len);
    ctx.quadraticCurveTo(-thick * 0.4, thick * 0.4, -thick, 0);
    ctx.quadraticCurveTo(-thick * 0.4, -thick * 0.4, 0, -len);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawSpike(armLen, w, 0);
  drawSpike(armLen * 0.88, w * 0.9, Math.PI / 2);

  ctx.restore();
}

function drawTrailStreak(
  backCtx: CanvasRenderingContext2D,
  frontCtx: CanvasRenderingContext2D,
  trailPts: ProjectedPoint[],
  layers: RibbonLayer[],
  cxOffset: number,
  rx: number,
  rz: number,
  cyOffset: number,
  wobbleX: number,
  wobbleZ: number,
  waveAmp: number,
  waveFreq: number,
  headAngle: number,
  dir: number,
  trailLen: number,
  baseWidth: number,
  baseAlpha: number,
  width: number,
  height: number,
  scaleFactor: number
) {
  for (let lIdx = 0; lIdx < layers.length; lIdx++) {
    const layer = layers[lIdx];
    const span = trailLen * (1 - layer.startFrac);
    const steps = Math.max(24, Math.round(TRAIL_STEPS * (1 - layer.startFrac)));
    const chunks = Math.max(1, Math.ceil(span / 1.1));

    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const theta = headAngle - dir * span * (1 - frac);
      projectOrbitPoint(
        theta,
        cxOffset,
        rx,
        rz,
        cyOffset,
        wobbleX,
        wobbleZ,
        waveAmp,
        waveFreq,
        width,
        height,
        trailPts[i]
      );
    }

    const alphaAt = (u: number) => Math.pow(u, 1.55);

    for (let side = 0; side < 2; side++) {
      const isFront = side === 1;
      const ctx = isFront ? frontCtx : backCtx;
      const sideMult = isFront ? 1 : 0.58;
      const peakAlpha = Math.min(1, baseAlpha * layer.alphaMult * sideMult);

      ctx.lineWidth = baseWidth * layer.widthMult * scaleFactor * (isFront ? 1 : 0.9);
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';
      if (layer.shadowBlur && layer.shadowColor) {
        ctx.shadowColor = layer.shadowColor;
        ctx.shadowBlur = layer.shadowBlur * scaleFactor * (isFront ? 1 : 0.65);
      } else {
        ctx.shadowBlur = 0;
      }

      for (let c = 0; c < chunks; c++) {
        const iStart = Math.floor((c / chunks) * steps);
        const iEnd = Math.floor(((c + 1) / chunks) * steps);
        const chunkCount = iEnd - iStart + 1;
        if (chunkCount < 2) continue;

        const pA = trailPts[iStart];
        const pB = trailPts[iEnd];
        const aStart = peakAlpha * alphaAt(iStart / steps);
        const aMid = peakAlpha * alphaAt((iStart + iEnd) / (2 * steps));
        const aEnd = peakAlpha * alphaAt(iEnd / steps);

        const dist = Math.hypot(pB.sx - pA.sx, pB.sy - pA.sy);
        if (dist > 0.5) {
          const grad = ctx.createLinearGradient(pA.sx, pA.sy, pB.sx, pB.sy);
          grad.addColorStop(0, `rgba(${layer.color}, ${aStart.toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(${layer.color}, ${aMid.toFixed(3)})`);
          grad.addColorStop(1, `rgba(${layer.color}, ${aEnd.toFixed(3)})`);
          ctx.strokeStyle = grad;
        } else {
          ctx.strokeStyle = `rgba(${layer.color}, ${aMid.toFixed(3)})`;
        }

        if (traceDepthRuns(ctx, trailPts, chunkCount, isFront, iStart)) {
          ctx.stroke();
        }
      }
    }
  }
}

export function HeroToothStage({
  pointerRef,
  className = '',
  decorative = true,
}: HeroToothStageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const motionRef = useRef<HTMLDivElement | null>(null);
  const backCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const backCanvas = backCanvasRef.current;
    const frontCanvas = frontCanvasRef.current;
    if (!root || !backCanvas || !frontCanvas || imageFailed) return;

    const backCtx = backCanvas.getContext('2d');
    const frontCtx = frontCanvas.getContext('2d');
    if (!backCtx || !frontCtx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let cssW = 800;
    let cssH = 597;
    let dpr = 1;
    let isVisible = false;
    let rafId: number | null = null;
    let startTime = performance.now();
    let lastTime = startTime;
    const smoothPtr = { x: 0, y: 0 };

    // Reusable projected point buffers (zero GC per frame)
    const ringPts: ProjectedPoint[] = Array.from({ length: RING_STEPS + 1 }, () => ({
      sx: 0,
      sy: 0,
      z: 0,
    }));
    const trailPts: ProjectedPoint[] = Array.from({ length: TRAIL_STEPS + 1 }, () => ({
      sx: 0,
      sy: 0,
      z: 0,
    }));
    const motePt: ProjectedPoint = { sx: 0, sy: 0, z: 0 };

    const syncSize = () => {
      const rect = root.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      cssW = rect.width;
      cssH = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(cssW * dpr);
      const ph = Math.round(cssH * dpr);
      if (backCanvas.width !== pw || backCanvas.height !== ph) {
        backCanvas.width = pw;
        backCanvas.height = ph;
        frontCanvas.width = pw;
        frontCanvas.height = ph;
      }
    };

    const drawGlassRimGlow = (ctx: CanvasRenderingContext2D, elapsedSec: number, breath: number, sf: number) => {
      // 1. Soft breathing pearlescent-white contour along the entire glass bubble shield
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < GLASS_RIM_SAMPLES.length; i++) {
        const pt = GLASS_RIM_SAMPLES[i];
        const x = pt.nx * cssW;
        const y = pt.ny * cssH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.14 + breath * 0.12).toFixed(3)})`;
      ctx.lineWidth = 5.5 * sf;
      ctx.shadowColor = 'rgba(220, 252, 247, 0.72)';
      ctx.shadowBlur = 14 * sf;
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.22 + breath * 0.18).toFixed(3)})`;
      ctx.lineWidth = 1.45 * sf;
      ctx.shadowBlur = 6 * sf;
      ctx.stroke();

      // 2. Traveling luminous specular highlights gliding around the rounded glass shield rim
      for (let gIdx = 0; gIdx < RIM_GLINTS.length; gIdx++) {
        const glint = RIM_GLINTS[gIdx];
        const range = glint.maxS - glint.minS;
        const rawPhase = ((glint.startS - glint.minS) / range + elapsedSec * (glint.speed / range)) % 1;
        const centerS = glint.minS + rawPhase * range;
        // Fade gently in and out near the ends of the travel range
        const edgeFade = Math.sin(rawPhase * Math.PI);
        const alpha = glint.peakAlpha * Math.pow(Math.max(0, edgeFade), 0.55);
        if (alpha <= 0.02) continue;

        const halfSpan = glint.span * 0.5;
        const s0 = Math.max(0, centerS - halfSpan);
        const s1 = Math.min(1, centerS + halfSpan);
        const chunks = 4;

        for (let c = 0; c < chunks; c++) {
          const cs0 = s0 + (c / chunks) * (s1 - s0);
          const cs1 = s0 + ((c + 1) / chunks) * (s1 - s0);
          const i0 = findRimIndex(cs0);
          const i1 = findRimIndex(cs1);
          if (i1 <= i0) continue;

          const bell = (s: number) => {
            const u = (s - s0) / Math.max(0.0001, s1 - s0);
            return Math.sin(Math.min(1, Math.max(0, u)) * Math.PI);
          };
          const aStart = alpha * bell(GLASS_RIM_SAMPLES[i0].s);
          const aMid = alpha * bell(GLASS_RIM_SAMPLES[Math.floor((i0 + i1) / 2)].s);
          const aEnd = alpha * bell(GLASS_RIM_SAMPLES[i1].s);

          const pA = GLASS_RIM_SAMPLES[i0];
          const pB = GLASS_RIM_SAMPLES[i1];
          const x0 = pA.nx * cssW;
          const y0 = pA.ny * cssH;
          const x1 = pB.nx * cssW;
          const y1 = pB.ny * cssH;
          const dist = Math.hypot(x1 - x0, y1 - y0);

          ctx.beginPath();
          ctx.moveTo(x0, y0);
          for (let i = i0 + 1; i <= i1; i++) {
            ctx.lineTo(GLASS_RIM_SAMPLES[i].nx * cssW, GLASS_RIM_SAMPLES[i].ny * cssH);
          }

          // Wide soft pure-white halo pass
          if (dist > 0.5) {
            const haloGrad = ctx.createLinearGradient(x0, y0, x1, y1);
            haloGrad.addColorStop(0, `rgba(236, 254, 255, ${(aStart * 0.42).toFixed(3)})`);
            haloGrad.addColorStop(0.5, `rgba(255, 255, 255, ${(aMid * 0.52).toFixed(3)})`);
            haloGrad.addColorStop(1, `rgba(236, 254, 255, ${(aEnd * 0.42).toFixed(3)})`);
            ctx.strokeStyle = haloGrad;
          } else {
            ctx.strokeStyle = `rgba(255, 255, 255, ${(aMid * 0.48).toFixed(3)})`;
          }
          ctx.lineCap = 'butt';
          ctx.lineWidth = glint.width * 2.8 * sf;
          ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
          ctx.shadowBlur = 12 * sf;
          ctx.stroke();

          // Crisp bright specular filament
          if (dist > 0.5) {
            const coreGrad = ctx.createLinearGradient(x0, y0, x1, y1);
            coreGrad.addColorStop(0, `rgba(255, 255, 255, ${aStart.toFixed(3)})`);
            coreGrad.addColorStop(0.5, `rgba(255, 255, 255, ${aMid.toFixed(3)})`);
            coreGrad.addColorStop(1, `rgba(255, 255, 255, ${aEnd.toFixed(3)})`);
            ctx.strokeStyle = coreGrad;
          } else {
            ctx.strokeStyle = `rgba(255, 255, 255, ${aMid.toFixed(3)})`;
          }
          ctx.lineWidth = glint.width * 0.85 * sf;
          ctx.shadowColor = 'rgba(153, 246, 228, 0.85)';
          ctx.shadowBlur = 6 * sf;
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    const drawWhisperRing = (
      cxOffset: number,
      rx: number,
      rz: number,
      cyOffset: number,
      wobbleX: number,
      wobbleZ: number,
      waveAmp: number,
      waveFreq: number,
      lineWidth: number,
      whisperAlpha: number,
      sf: number
    ) => {
      for (let i = 0; i <= RING_STEPS; i++) {
        const theta = (i / RING_STEPS) * TAU;
        projectOrbitPoint(
          theta,
          cxOffset,
          rx,
          rz,
          cyOffset,
          wobbleX,
          wobbleZ,
          waveAmp,
          waveFreq,
          cssW,
          cssH,
          ringPts[i]
        );
      }

      for (let side = 0; side < 2; side++) {
        const isFront = side === 1;
        const ctx = isFront ? frontCtx : backCtx;
        const sideMult = isFront ? 1 : 0.58;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowBlur = 0;
        if (traceDepthRuns(ctx, ringPts, RING_STEPS + 1, isFront)) {
          // Whisper-soft aqua contrast cushion so the white gossamer line reads clearly over light mint
          ctx.strokeStyle = `rgba(20, 184, 166, ${(whisperAlpha * 0.24 * sideMult).toFixed(3)})`;
          ctx.lineWidth = lineWidth * 2.15 * sf;
          ctx.stroke();

          // Luminous silky pure-white gossamer filament
          ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.88, whisperAlpha * 1.45 * sideMult).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.7, lineWidth * 0.58 * sf);
          ctx.stroke();
        }
      }
    };

    const renderFrame = (elapsedSec: number) => {
      if (cssW < 10 || cssH < 10) return;
      const sf = cssH / 620;

      backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      backCtx.clearRect(0, 0, cssW, cssH);
      frontCtx.clearRect(0, 0, cssW, cssH);

      const breath = 0.5 + 0.5 * Math.sin(elapsedSec * 1.08);
      const breathAlt = 0.5 + 0.5 * Math.sin(elapsedSec * 0.78 + 1.4);

      // 1. Soft breathing radiant white-and-mint halo glowing behind the sculpted tooth
      const auraX = CENTER_X * cssW;
      const auraY = (CENTER_Y - 0.015) * cssH;
      const auraR = cssH * (0.43 + breath * 0.036);
      const aura = backCtx.createRadialGradient(auraX, auraY, cssH * 0.05, auraX, auraY, auraR);
      aura.addColorStop(0, `rgba(255, 255, 255, ${(0.58 + breath * 0.16).toFixed(3)})`);
      aura.addColorStop(0.42, `rgba(226, 253, 249, ${(0.28 + breath * 0.1).toFixed(3)})`);
      aura.addColorStop(0.74, `rgba(110, 231, 216, ${(0.1 + breath * 0.04).toFixed(3)})`);
      aura.addColorStop(1, 'rgba(110, 231, 216, 0)');
      backCtx.fillStyle = aura;
      backCtx.beginPath();
      backCtx.arc(auraX, auraY, auraR, 0, TAU);
      backCtx.fill();

      // Secondary airy glow bloom nestled along the right luminous sweep (like the reference right aura)
      const rightX = 0.735 * cssW;
      const rightY = 0.54 * cssH;
      const rightR = cssH * (0.28 + breathAlt * 0.03);
      const rightGlow = backCtx.createRadialGradient(rightX, rightY, 0, rightX, rightY, rightR);
      rightGlow.addColorStop(0, `rgba(255, 255, 255, ${(0.22 + breathAlt * 0.09).toFixed(3)})`);
      rightGlow.addColorStop(0.5, `rgba(186, 248, 238, ${(0.1 + breathAlt * 0.04).toFixed(3)})`);
      rightGlow.addColorStop(1, 'rgba(186, 248, 238, 0)');
      backCtx.fillStyle = rightGlow;
      backCtx.beginPath();
      backCtx.arc(rightX, rightY, rightR, 0, TAU);
      backCtx.fill();

      // 2. Sweeping luminous white paired 3D bands circling behind and in front of the tooth
      for (let rIdx = 0; rIdx < ORBIT_RIBBONS.length; rIdx++) {
        const ribbon = ORBIT_RIBBONS[rIdx];
        const headBase = ribbon.phase + elapsedSec * ribbon.speed;
        const dir = ribbon.speed >= 0 ? 1 : -1;
        const wobbleX = ribbon.tiltX + Math.sin(elapsedSec * 0.48 + rIdx * 1.6) * 0.026;
        const wobbleZ = ribbon.tiltZ + Math.cos(elapsedSec * 0.36 + rIdx * 2.0) * 0.02;

        // Continuous gossamer whisper filament for primary orbit (and delicate twin companion hairline)
        drawWhisperRing(
          ribbon.cxOffset,
          ribbon.rx,
          ribbon.rz,
          ribbon.cyOffset,
          wobbleX,
          wobbleZ,
          ribbon.waveAmp,
          ribbon.waveFreq,
          ribbon.width,
          ribbon.whisper,
          sf
        );

        if (ribbon.companion) {
          drawWhisperRing(
            ribbon.cxOffset,
            ribbon.rx + ribbon.companion.rxDelta,
            ribbon.rz + ribbon.companion.rzDelta,
            ribbon.cyOffset + ribbon.companion.cyDelta,
            wobbleX,
            wobbleZ,
            ribbon.waveAmp * 0.85,
            ribbon.waveFreq,
            ribbon.companion.width,
            ribbon.whisper * ribbon.companion.alphaMult,
            sf
          );
        }

        // Smooth glowing continuous optical-silk light pulses riding each orbit
        for (let k = 0; k < ribbon.pulses; k++) {
          const headAngle = headBase + (k * TAU) / ribbon.pulses;

          drawTrailStreak(
            backCtx,
            frontCtx,
            trailPts,
            TRAIL_LAYERS,
            ribbon.cxOffset,
            ribbon.rx,
            ribbon.rz,
            ribbon.cyOffset,
            wobbleX,
            wobbleZ,
            ribbon.waveAmp,
            ribbon.waveFreq,
            headAngle,
            dir,
            ribbon.trailLen,
            ribbon.width,
            ribbon.baseAlpha,
            cssW,
            cssH,
            sf
          );

          if (ribbon.companion) {
            drawTrailStreak(
              backCtx,
              frontCtx,
              trailPts,
              COMPANION_LAYERS,
              ribbon.cxOffset,
              ribbon.rx + ribbon.companion.rxDelta,
              ribbon.rz + ribbon.companion.rzDelta,
              ribbon.cyOffset + ribbon.companion.cyDelta,
              wobbleX,
              wobbleZ,
              ribbon.waveAmp * 0.85,
              ribbon.waveFreq,
              headAngle + ribbon.companion.phaseOffset,
              dir,
              ribbon.trailLen * 0.82,
              ribbon.companion.width,
              ribbon.baseAlpha * ribbon.companion.alphaMult,
              cssW,
              cssH,
              sf
            );
          }

          // Luminous pure-white leading crest
          projectOrbitPoint(
            headAngle,
            ribbon.cxOffset,
            ribbon.rx,
            ribbon.rz,
            ribbon.cyOffset,
            wobbleX,
            wobbleZ,
            ribbon.waveAmp,
            ribbon.waveFreq,
            cssW,
            cssH,
            motePt
          );
          const isFront = motePt.z >= 0;
          const orbCtx = isFront ? frontCtx : backCtx;
          orbCtx.shadowBlur = 0;
          drawGlowOrb(
            orbCtx,
            motePt.sx,
            motePt.sy,
            ribbon.width * 7.8 * sf,
            ribbon.baseAlpha * 0.96,
            isFront
          );
        }
      }

      // 3. Soft pulsing contour glow & traveling highlight glints hugging the transparent glass shield
      drawGlassRimGlow(frontCtx, elapsedSec, breath, sf);

      // 4. Gentle breathing airy mist bloom softening the lower roots
      frontCtx.shadowBlur = 0;
      const mistX = 0.49 * cssW;
      const mistY = 0.865 * cssH;
      const mistR = cssH * (0.21 + breath * 0.02);
      const mist = frontCtx.createRadialGradient(mistX, mistY, 0, mistX, mistY, mistR);
      mist.addColorStop(0, `rgba(255, 255, 255, ${(0.22 + breath * 0.08).toFixed(3)})`);
      mist.addColorStop(0.55, `rgba(238, 249, 247, ${(0.1 + breath * 0.04).toFixed(3)})`);
      mist.addColorStop(1, 'rgba(238, 249, 247, 0)');
      frontCtx.fillStyle = mist;
      frontCtx.beginPath();
      frontCtx.arc(mistX, mistY, mistR, 0, TAU);
      frontCtx.fill();

      // 5. Delicate luminous micro-motes drifting smoothly along the 3D ribbons
      backCtx.shadowBlur = 0;
      for (let mIdx = 0; mIdx < ORBIT_MOTES.length; mIdx++) {
        const mote = ORBIT_MOTES[mIdx];
        const angle = mote.phase + elapsedSec * mote.speed;
        projectOrbitPoint(
          angle,
          mote.cxOffset,
          mote.rx,
          mote.rz,
          mote.cyOffset,
          mote.tiltX,
          mote.tiltZ,
          0.008,
          1,
          cssW,
          cssH,
          motePt
        );
        const isFront = motePt.z >= 0;
        const twinkle = 0.62 + 0.38 * Math.sin(elapsedSec * 2.0 + mIdx * 1.35);
        drawGlowOrb(
          isFront ? frontCtx : backCtx,
          motePt.sx,
          motePt.sy,
          mote.radius * 3.0 * sf,
          mote.alpha * twinkle,
          isFront
        );
      }

      // 6. Crisp whisper-small twinkling optical starlight glints around the glass shield
      for (let sIdx = 0; sIdx < STAR_GLINTS.length; sIdx++) {
        const glint = STAR_GLINTS[sIdx];
        const wave = 0.5 + 0.5 * Math.sin(elapsedSec * glint.speed + glint.phase);
        const eased = Math.pow(wave, 1.9);
        const alpha = glint.peakAlpha * (0.2 + 0.8 * eased);
        const arm = glint.size * (0.68 + 0.38 * eased) * sf;
        drawStarGlint(
          frontCtx,
          glint.nx * cssW,
          glint.ny * cssH,
          arm,
          glint.tilt + Math.sin(elapsedSec * 0.5 + sIdx) * 0.08,
          alpha
        );
      }
    };

    const tick = (now: number) => {
      rafId = null;
      if (!isVisible) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsedSec = (now - startTime) / 1000;

      const motionNode = motionRef.current;
      if (motionNode && !prefersReduced) {
        const targetX = pointerRef?.current.x ?? 0;
        const targetY = pointerRef?.current.y ?? 0;
        const damp = 1 - Math.exp(-4.2 * dt);
        smoothPtr.x += (targetX - smoothPtr.x) * damp;
        smoothPtr.y += (targetY - smoothPtr.y) * damp;

        // Calm upright levitation & whisper parallax preserving the reference poise
        const floatY = Math.sin(elapsedSec * 0.98) * 3.8;
        const microRot = Math.sin(elapsedSec * 0.66) * 0.5 + smoothPtr.x * 1.05;
        const shiftX = smoothPtr.x * 6;
        const shiftY = floatY + smoothPtr.y * 4.5;
        const rotY = smoothPtr.x * 2.1;
        const rotX = -smoothPtr.y * 1.5;

        motionNode.style.transform = `perspective(1200px) translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotate(${microRot.toFixed(2)}deg)`;
      }

      renderFrame(elapsedSec);
      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (rafId !== null) return;
      lastTime = performance.now();
      if (prefersReduced) {
        renderFrame(1.6);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    syncSize();
    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      if (prefersReduced) renderFrame(1.6);
    });
    resizeObserver.observe(root);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries.some((entry) => entry.isIntersecting);
        isVisible = nextVisible;
        if (nextVisible) {
          syncSize();
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(root);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isVisible) {
        startTime = performance.now() - (lastTime - startTime);
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (prefersReduced && root.getBoundingClientRect().width >= 10) {
      renderFrame(1.6);
    }

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [imageFailed, pointerRef]);

  if (imageFailed) {
    return (
      <div
        className={`flex aspect-[1200/896] items-center justify-center rounded-full bg-gradient-to-br from-mint-subtle via-hero-mid to-teal-soft/60 ${className}`.trim()}
      >
        <ClinicLogo size={72} />
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      aria-hidden={decorative || undefined}
      className={`pointer-events-none relative aspect-[1200/896] select-none ${className}`.trim()}
    >
      {/* Single pixel-locked transform layer so glass shield, tooth cutout, and both orbit canvases never drift */}
      <div ref={motionRef} className="relative h-full w-full will-change-transform">
        {/* Layer 1: Upright glossy 3D tooth inside contour-hugging transparent glass bubble shield with green sprig */}
        <img
          src={HERO_VISUAL.src}
          alt={decorative ? '' : HERO_VISUAL.alt}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImageFailed(true)}
          className="hero-stage-mask absolute inset-0 h-full w-full object-contain"
        />

        {/* Layer 2: Breathing radiant halo & rear arcs of glowing 3D orbital bands (pass behind the tooth) */}
        <canvas
          ref={backCanvasRef}
          aria-hidden="true"
          className="absolute inset-0 z-10 h-full w-full"
        />

        {/* Layer 3: Pixel-aligned tooth foreground cutout for true 3D occlusion */}
        <img
          src={HERO_VISUAL.foregroundSrc}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          className="hero-stage-mask absolute inset-0 z-20 h-full w-full object-contain"
        />

        {/* Layer 4: Front arcs of glowing luminous bands, glass-rim traveling glints & starlight sparkles */}
        <canvas
          ref={frontCanvasRef}
          aria-hidden="true"
          className="absolute inset-0 z-30 h-full w-full"
        />
      </div>
    </div>
  );
}
