import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { isSpeechSupported, speakGerman } from '../utils/speech';

interface SpeakerButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  title?: string;
}

export const SpeakerButton: React.FC<SpeakerButtonProps> = ({
  text,
  size = 'md',
  className = '',
  title = 'Listen to German pronunciation',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  if (!isSpeechSupported()) {
    // Hide gracefully if speech synthesis is not supported by browser
    return null;
  }

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) return;

    setIsPlaying(true);
    speakGerman(text, {
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
  };

  const sizeClasses = {
    sm: 'p-1.5 text-xs',
    md: 'p-2 text-sm',
    lg: 'p-3 text-base',
  }[size];

  const iconSizes = {
    sm: 14,
    md: 18,
    lg: 22,
  }[size];

  return (
    <button
      type="button"
      onClick={handleSpeak}
      title={title}
      aria-label={title}
      className={`inline-flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer ${
        isPlaying
          ? 'bg-amber-500 text-white scale-110 shadow-md ring-4 ring-amber-200 animate-pulse'
          : 'bg-amber-100 hover:bg-amber-200 text-amber-900 active:scale-95 hover:shadow'
      } ${sizeClasses} ${className}`}
    >
      {isPlaying ? (
        <Volume2 size={iconSizes} className="animate-bounce" />
      ) : (
        <Volume2 size={iconSizes} />
      )}
    </button>
  );
};
