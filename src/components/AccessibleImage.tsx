import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface AccessibleImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const AccessibleImage: React.FC<AccessibleImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#F1F5F9] p-6 text-center text-[#475569] ${className}`}
      >
        <ImageOff className="mb-2 h-8 w-8 text-[#1034A6]/60" aria-hidden="true" />
        <span className="text-xs font-medium">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
