import React from 'react';
import { useUrdu } from '../context/UrduContext';

interface UrduTextProps {
  text?: string;
  className?: string;
  inline?: boolean;
}

export const UrduText: React.FC<UrduTextProps> = ({
  text,
  className = '',
  inline = false,
}) => {
  const { isUrduEnabled } = useUrdu();

  // If toggle is OFF or text is missing/empty, silently hide
  if (!isUrduEnabled || !text || !text.trim()) {
    return null;
  }

  const trimmed = text.trim();

  if (inline) {
    return (
      <span
        dir="rtl"
        lang="ur"
        style={{ unicodeBidi: 'isolate' }}
        className={`font-urdu text-right text-amber-900/90 ${className}`}
      >
        {trimmed}
      </span>
    );
  }

  return (
    <p
      dir="rtl"
      lang="ur"
      style={{ unicodeBidi: 'isolate' }}
      className={`font-urdu text-right text-amber-900/90 break-words ${className}`}
    >
      {trimmed}
    </p>
  );
};
