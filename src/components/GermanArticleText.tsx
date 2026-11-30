import React from 'react';

interface GermanArticleTextProps {
  text?: string;
  className?: string;
}

/**
 * Renders German text with automatic color-coding for articles (der, die, das)
 * followed by a capitalized noun, conforming to:
 * /\b(der|die|das)\s+(?=[A-ZÄÖÜ])/i
 *
 * der = blue
 * die = red / rose
 * das = green / emerald
 */
export const GermanArticleText: React.FC<GermanArticleTextProps> = ({
  text,
  className = '',
}) => {
  if (!text) return null;

  // Case-insensitive regex matching der/die/das immediately followed by whitespace and a capitalized letter
  const regex = /\b(der|die|das)\s+(?=[A-ZÄÖÜ])/gi;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const matchIndex = match.index;
    const matchedArticle = match[1];
    const lowerArticle = matchedArticle.toLowerCase();

    // Push preceding text
    if (matchIndex > lastIndex) {
      parts.push(text.substring(lastIndex, matchIndex));
    }

    // Determine chip color styling
    let chipClasses = '';
    if (lowerArticle === 'der') {
      chipClasses =
        'bg-blue-100 text-blue-800 border border-blue-300 dark:bg-blue-900/60 dark:text-blue-200 dark:border-blue-700';
    } else if (lowerArticle === 'die') {
      chipClasses =
        'bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-900/60 dark:text-rose-200 dark:border-rose-700';
    } else if (lowerArticle === 'das') {
      chipClasses =
        'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-900/60 dark:text-emerald-200 dark:border-emerald-700';
    }

    parts.push(
      <span
        key={matchIndex}
        className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[0.88em] font-bold align-baseline mx-0.5 shadow-2xs ${chipClasses}`}
      >
        {matchedArticle}
      </span>
    );
    parts.push(' ');

    lastIndex = matchIndex + match[0].length;
  }

  // Push remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return <span className={className}>{parts.length > 0 ? parts : text}</span>;
};

/**
 * Article Legend component shown in Vocabulary sections
 */
export const ArticleLegend: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <div
      className={`inline-flex flex-wrap items-center gap-2 text-xs font-medium px-3 py-1.5 bg-slate-100/90 rounded-xl border border-slate-200 text-slate-600 ${className}`}
    >
      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
        Articles:
      </span>
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-800 border border-blue-300 font-bold text-[11px]">
        der <span className="font-normal text-[10px] text-blue-600">(masculine)</span>
      </span>
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-300 font-bold text-[11px]">
        die <span className="font-normal text-[10px] text-rose-600">(feminine)</span>
      </span>
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[11px]">
        das <span className="font-normal text-[10px] text-emerald-600">(neutral)</span>
      </span>
    </div>
  );
};
