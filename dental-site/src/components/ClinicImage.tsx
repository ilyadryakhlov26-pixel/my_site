import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ClinicImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
  draggable?: boolean;
}

export function ClinicImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
  draggable = true,
}: ClinicImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-mint-subtle to-mint-bg p-6 text-center text-graphite-muted ${className}`}
      >
        <ImageOff className="h-6 w-6 stroke-[1.5] text-teal-accent" aria-hidden="true" />
        <span className="max-w-[22ch] text-xs leading-relaxed">{fallbackLabel ?? alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
