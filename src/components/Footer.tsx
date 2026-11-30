import React from 'react';
import { Sparkles, RefreshCw, CheckCircle2 } from 'lucide-react';
import { ALL_LEVEL_IDS, LEVEL_METADATA } from '../utils/lessonLoader';
import type { LevelId } from '../types/lesson';

interface FooterProps {
  onNavigateLevel: (levelId: LevelId) => void;
  onResetProgress: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateLevel, onResetProgress }) => {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white/70 backdrop-blur-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-900 via-red-600 to-amber-500 p-0.5 flex items-center justify-center">
                <div className="w-full h-full bg-white rounded-[6px] flex items-center justify-center font-black text-amber-600 text-xs">
                  DE
                </div>
              </div>
              <span className="font-bold text-slate-900 tracking-tight text-base">FluentPath</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              A comprehensive, modern web platform designed for English speakers to master the German language from absolute beginner (A1) to full native mastery (C2).
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onResetProgress}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                title="Clears saved completion history from localStorage"
              >
                <RefreshCw size={12} />
                <span>Reset Learning Progress</span>
              </button>
            </div>
          </div>

          {/* CEFR Level Guide */}
          <div className="space-y-3 md:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Common European Framework of Reference (CEFR)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ALL_LEVEL_IDS.map((lvl) => {
                const info = LEVEL_METADATA[lvl];
                return (
                  <button
                    key={lvl}
                    onClick={() => onNavigateLevel(lvl)}
                    className="text-left p-2 rounded-xl border border-slate-100 hover:border-amber-300 hover:bg-amber-50/50 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-slate-900 group-hover:text-amber-700">
                        {lvl}
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium truncate">
                        {info.name}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{info.germanTitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Zero-Code Architecture Info */}
          <div className="space-y-3 md:col-span-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <Sparkles size={14} className="text-amber-500" />
              <span>Extensible Architecture</span>
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Auto-discovers lessons from <code>/content/&lt;level&gt;/lesson-XX.json</code>. Drop in any compliant JSON file and it is instantly indexed, validated, and available for study!
            </p>
            <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
              <CheckCircle2 size={13} />
              <span>Zero code changes required</span>
            </div>
          </div>
        </div>

        <div className="mt-8 sm:mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2 sm:gap-4 text-center sm:text-left">
          <p>© {new Date().getFullYear()} FluentPath. Built with React, Vite & Tailwind CSS.</p>
          <p className="text-slate-400">Offline-ready • LocalStorage synced • Web Speech enabled</p>
        </div>
      </div>
    </footer>
  );
};
