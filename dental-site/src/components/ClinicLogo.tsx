import { useId } from 'react';

interface ClinicLogoProps {
  size?: number;
  className?: string;
}

/**
 * Bespoke geometric emblem for «Белая линия»:
 * a refined botanical-teal squircle cradling a gently tilted sculpted tooth
 * and a continuous sweeping luminous smile-orbit line.
 */
export function ClinicLogo({ size = 36, className = '' }: ClinicLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `${uid}-bg`;
  const glowId = `${uid}-glow`;
  const toothId = `${uid}-tooth`;
  const lineId = `${uid}-line`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0b827a" />
          <stop offset="56%" stopColor="#065a54" />
          <stop offset="100%" stopColor="#043c38" />
        </linearGradient>
        <radialGradient
          id={glowId}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(12 8) rotate(48) scale(25)"
        >
          <stop offset="0%" stopColor="#b9ebe0" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#b9ebe0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={toothId} x1="12" y1="9" x2="27" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e4f4f0" />
        </linearGradient>
        <linearGradient id={lineId} x1="7.5" y1="27" x2="33" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9fd8cc" stopOpacity="0.28" />
          <stop offset="48%" stopColor="#b4e8dc" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
      </defs>

      <rect x="1" y="1" width="38" height="38" rx="11.5" fill={`url(#${bgId})`} />
      <rect x="1" y="1" width="38" height="38" rx="11.5" fill={`url(#${glowId})`} />
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="11"
        stroke="#d4eae5"
        strokeOpacity="0.28"
        strokeWidth="1"
      />

      {/* Sculpted tooth silhouette with subtle poised tilt mirroring the hero visual */}
      <g transform="translate(0 -1.2) rotate(6 20 19.5)">
        <path
          d="M20 12.0C18.2 12.0 17.0 10.1 14.8 10.1C12.1 10.1 10.5 12.5 10.8 15.8C11.1 19.3 12.6 22.5 13.7 27.1C14.1 28.5 15.3 29.1 16.2 28.2C17.3 27.0 18.2 23.2 20.0 23.2C21.8 23.2 22.7 27.0 23.8 28.2C24.7 29.1 25.9 28.5 26.3 27.1C27.4 22.5 28.9 19.3 29.2 15.8C29.5 12.5 27.9 10.1 25.2 10.1C23.0 10.1 21.8 12.0 20.0 12.0Z"
          fill={`url(#${toothId})`}
        />
        {/* Subtle inner enamel reflection arc */}
        <path
          d="M13.6 15.9C13.9 13.9 15.3 12.9 17.1 13.2"
          stroke="#065a54"
          strokeOpacity="0.26"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>

      {/* Signature continuous "white line" sweeping gracefully around the tooth */}
      <path
        d="M7.8 25.8C12.6 32.8 25.8 33.4 32.0 24.4C33.9 21.65 34.1 17.6 32.4 14.2"
        stroke={`url(#${lineId})`}
        strokeWidth="1.95"
        strokeLinecap="round"
      />
    </svg>
  );
}
