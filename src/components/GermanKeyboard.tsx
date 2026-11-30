import React from 'react';
import { Sparkles } from 'lucide-react';

interface GermanKeyboardProps {
  onInsert: (char: string) => void;
  className?: string;
  showHelperTip?: boolean;
}

const SPECIAL_CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

export const GermanKeyboard: React.FC<GermanKeyboardProps> = ({
  onInsert,
  className = '',
  showHelperTip = true,
}) => {
  return (
    <div className={`mt-2 flex flex-col gap-1.5 ${className}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1 select-none">
          Umlaute:
        </span>
        {SPECIAL_CHARS.map((char) => (
          <button
            key={char}
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onInsert(char);
            }}
            className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-800 font-semibold text-base shadow-xs hover:bg-amber-50 hover:border-amber-300 hover:text-amber-800 active:scale-90 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
            aria-label={`Insert ${char}`}
          >
            {char}
          </button>
        ))}
      </div>
      {showHelperTip && (
        <div className="flex items-center gap-1 text-xs text-slate-500 select-none">
          <Sparkles size={12} className="text-amber-500" />
          <span>Tip: You can also type <strong>ae, oe, ue, ss</strong> instead of special keys!</span>
        </div>
      )}
    </div>
  );
};
