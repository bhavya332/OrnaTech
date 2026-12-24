import { useState } from 'react';
import { Gem } from 'lucide-react';

interface JewelleryImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
}

export function JewelleryImage({
  src,
  alt,
  className = '',
  aspectClassName = '',
}: JewelleryImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F2EBE0] to-[#E6D9C4] text-[#58111A] px-4 text-center ${aspectClassName} ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gem className="h-8 w-8 text-[#B8860B] mb-2" strokeWidth={1.5} />
        <span className="font-display text-lg leading-tight text-[#58111A] line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${aspectClassName} ${className}`}
    />
  );
}
