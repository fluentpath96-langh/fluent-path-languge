import React, { useState } from 'react';
import { CheckCircle, Menu, Unlock, X, Languages } from 'lucide-react';
import type { LevelId } from '../types/lesson';
import { ALL_LEVEL_IDS } from '../utils/lessonLoader';
import { useUrdu } from '../context/UrduContext';

interface NavbarProps {
  currentLevel?: LevelId;
  onNavigateHome: () => void;
  onNavigateLevel: (levelId: LevelId) => void;
  unlockedOverride: boolean;
  onToggleOverride: () => void;
  completedLessonsCount: number;
  totalLessonsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLevel,
  onNavigateHome,
  onNavigateLevel,
  unlockedOverride,
  onToggleOverride,
  completedLessonsCount,
  totalLessonsCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isUrduEnabled, toggleUrdu } = useUrdu();

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Logo */}
          <div
            onClick={onNavigateHome}
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group select-none min-w-0 shrink-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-slate-900 via-red-600 to-amber-500 p-0.5 shadow-sm group-hover:scale-105 transition-transform flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
                <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-amber-600 text-base sm:text-lg">
                  DE
                </span>
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base sm:text-lg text-slate-900 tracking-tight group-hover:text-amber-700 transition-colors truncate">
                  FluentPath
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded-md uppercase tracking-wider shrink-0">
                  A1 - C2
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block truncate">
                Master German from scratch
              </p>
            </div>
          </div>

          {/* Desktop Level Quick Switcher */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            {ALL_LEVEL_IDS.map((lvl) => {
              const isActive = currentLevel === lvl;
              return (
                <button
                  key={lvl}
                  onClick={() => onNavigateLevel(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs font-extrabold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Urdu Toggle + Placement Override + Progress Badge */}
          <div className="hidden sm:flex items-center gap-2.5">
            {/* Urdu Support Toggle Switch */}
            <button
              type="button"
              onClick={toggleUrdu}
              aria-pressed={isUrduEnabled}
              title={
                isUrduEnabled
                  ? 'Urdu translations enabled (اردو ترجمہ فعال ہے)'
                  : 'Click to enable Urdu translations (اردو ترجمہ آن کریں)'
              }
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer select-none ${
                isUrduEnabled
                  ? 'bg-emerald-50 text-emerald-950 border-emerald-300 ring-2 ring-emerald-400/20'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-baseline gap-1">
                <span className="font-urdu text-sm font-semibold leading-none pt-0.5">
                  اردو
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  Urdu
                </span>
              </div>
              {/* Toggle switch graphic */}
              <div
                className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                  isUrduEnabled ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <div className="w-3 h-3 rounded-full bg-white shadow-xs" />
              </div>
            </button>

            {/* Placement / Skip Ahead Override Toggle */}
            <button
              type="button"
              onClick={onToggleOverride}
              title={
                unlockedOverride
                  ? 'Placement override is ON: All levels and lessons are unlocked'
                  : 'Click to enable Placement Override (unlock all levels freely)'
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                unlockedOverride
                  ? 'bg-amber-100 text-amber-900 border-amber-300 ring-2 ring-amber-400/30'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Unlock size={14} className={unlockedOverride ? 'text-amber-600' : 'text-slate-400'} />
              <span>{unlockedOverride ? 'Unlock All: ON' : 'Placement Mode'}</span>
            </button>

            {/* Overall Progress Badge */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold">
              <CheckCircle size={14} className="text-emerald-600" />
              <span>
                {completedLessonsCount}/{totalLessonsCount}
              </span>
            </div>
          </div>

          {/* Mobile menu trigger and fast Urdu toggle */}
          <div className="flex items-center gap-1.5 sm:hidden shrink-0">
            <button
              type="button"
              onClick={toggleUrdu}
              aria-pressed={isUrduEnabled}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                isUrduEnabled
                  ? 'bg-emerald-50 text-emerald-950 border-emerald-300'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              <span className="font-urdu text-sm leading-none pt-0.5">اردو</span>
              <div
                className={`w-4 h-2.5 rounded-full p-0.5 flex items-center ${
                  isUrduEnabled ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-white shadow-xs" />
              </div>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-4 shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Select Level (A1 - C2)
            </p>
            <div className="grid grid-cols-6 gap-1 sm:gap-1.5">
              {ALL_LEVEL_IDS.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => {
                    onNavigateLevel(lvl);
                    setMobileMenuOpen(false);
                  }}
                  className={`py-2 text-center rounded-lg text-xs font-bold ${
                    currentLevel === lvl
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {/* Mobile Urdu Toggle */}
            <button
              type="button"
              onClick={toggleUrdu}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
                isUrduEnabled
                  ? 'bg-emerald-50 text-emerald-950 border-emerald-300'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <Languages size={16} className={isUrduEnabled ? 'text-emerald-600' : 'text-slate-400'} />
                <span>اردو ترجمہ (Urdu Support)</span>
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  isUrduEnabled ? 'bg-emerald-200 text-emerald-900' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {isUrduEnabled ? 'ACTIVE / فعال' : 'OFF / بند'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleOverride}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
                unlockedOverride
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <Unlock size={16} className={unlockedOverride ? 'text-amber-600' : 'text-slate-400'} />
                <span>Placement Override (Unlock All)</span>
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  unlockedOverride ? 'bg-amber-200 text-amber-900' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {unlockedOverride ? 'ACTIVE' : 'OFF'}
              </span>
            </button>

            <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-bold">
              <span>Overall Progress</span>
              <span>
                {completedLessonsCount} / {totalLessonsCount} Lessons Finished
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
