import React, { useState, useEffect } from 'react';
import { BookOpen, Image as ImageIcon } from 'lucide-react';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  aspectRatio?: 'square' | 'video' | 'wide' | 'auto' | '4/3';
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  aspectRatio = '4/3',
}) => {
  const [currentSrc, setCurrentSrc] = useState<string | undefined>(src);
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // When src prop changes, reset state
  useEffect(() => {
    setCurrentSrc(src);
    setHasError(!src);
    setIsLoaded(false);
  }, [src]);

  const handleError = () => {
    if (!currentSrc) {
      setHasError(true);
      return;
    }

    // Graceful fallback chain: .webp -> .png -> .jpg -> placeholder
    if (currentSrc.endsWith('.webp')) {
      setCurrentSrc(currentSrc.slice(0, -5) + '.png');
    } else if (currentSrc.endsWith('.png')) {
      setCurrentSrc(currentSrc.slice(0, -4) + '.jpg');
    } else {
      setHasError(true);
    }
  };

  const aspectClass = {
    square: 'aspect-square',
    video: 'aspect-video',
    wide: 'aspect-2/1',
    '4/3': 'aspect-[4/3]',
    auto: '',
  }[aspectRatio] || 'aspect-[4/3]';

  const isDev = Boolean(import.meta.env?.DEV);

  if (!src || hasError) {
    return (
      <div
        className={`w-full ${aspectClass} rounded-2xl bg-gradient-to-br from-slate-100 via-amber-50/40 to-slate-200 border border-slate-200/80 flex flex-col items-center justify-center p-4 text-center select-none overflow-hidden relative shadow-inner ${className}`}
        aria-label={alt}
      >
        {/* Subtle decorative background German flag bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 flex">
          <div className="h-full w-1/3 bg-slate-900" />
          <div className="h-full w-1/3 bg-red-600" />
          <div className="h-full w-1/3 bg-amber-400" />
        </div>

        {/* DEV-only "Missing image" badge */}
        {isDev && src && (
          <span className="absolute top-2 right-2 bg-amber-600 text-white text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded-full shadow-xs uppercase pointer-events-none">
            Missing image
          </span>
        )}

        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-500 mb-2">
          {fallbackTitle ? <BookOpen size={22} className="text-amber-600" /> : <ImageIcon size={22} />}
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 line-clamp-1 px-2">
          {fallbackTitle || alt || 'FluentPath Visual'}
        </span>
        <span className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5">German Learning Resource</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-2xl ${aspectClass} bg-slate-100 ${className}`}>
      {!isLoaded && (
        <div className="absolute inset-0 bg-slate-200 animate-pulse flex items-center justify-center">
          <ImageIcon size={22} className="text-slate-400" />
        </div>
      )}
      <img
        src={currentSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setIsLoaded(true)}
        onError={handleError}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
