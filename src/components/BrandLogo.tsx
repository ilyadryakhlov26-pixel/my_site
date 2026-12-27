import React from 'react';

interface BrandLogoProps {
  className?: string;
  tone?: 'dark' | 'light';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'w-9 h-9',
  tone = 'dark',
}) => {
  const isLight = tone === 'light';
  const primaryColor = isLight ? '#FBF7EE' : '#261710';
  const ringColor = isLight ? '#EADEC9' : '#C05633';
  const ringOpacity = isLight ? '0.38' : '0.3';
  const secondarySteam = isLight ? '#EADEC9' : '#C05633';

  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle geometric orbit / roaster ring */}
      <circle
        cx="22"
        cy="23"
        r="18"
        stroke={ringColor}
        strokeOpacity={ringOpacity}
        strokeWidth="1.25"
        strokeDasharray="4 3"
      />

      {/* Left crescent half of roasted coffee bean */}
      <path
        d="M21.5 11.5C15.2 12.2 11.5 17.6 12.4 24.4C13.1 29.8 17.1 33.8 21.8 34.4C19.2 30.8 18.8 26.8 21.6 22.8C24.2 19.1 23.8 14.8 21.5 11.5Z"
        fill={primaryColor}
      />

      {/* Right crescent half of roasted coffee bean (terracotta) */}
      <path
        d="M24.2 11.8C26.5 15.1 26.8 19.4 24.2 23.1C21.4 27.1 21.8 31.1 24.4 34.2C29.4 33.2 32.8 28.1 31.9 21.4C31.1 15.7 28.1 12.5 24.2 11.8Z"
        fill="#C05633"
      />

      {/* Rising minimalist steam curve flowing out of the bean center */}
      <path
        d="M22.2 9.5C20.8 7.4 23.6 5.2 22.4 3"
        stroke={primaryColor}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M26.8 10.2C26.1 8.6 27.9 7.1 27.2 5.4"
        stroke={secondarySteam}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
