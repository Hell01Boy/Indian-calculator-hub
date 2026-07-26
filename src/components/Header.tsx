import React from 'react';
import { Compass } from 'lucide-react';

interface HeaderProps {
  onOpenInfo: () => void;
  selectedCategory: string;
}

export const Header: React.FC<HeaderProps> = ({ onOpenInfo }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t-4 border-orange-500 border-b border-slate-200 dark:border-slate-800 shadow-sm transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between">
        {/* Geometric Balance Logo & Title */}
        <div className="flex items-center space-x-3.5 group cursor-pointer">
          <div className="w-10 h-10 sm:w-11 sm:h-11 border-4 border-blue-900 rounded-full flex items-center justify-center relative bg-white shadow-sm shrink-0 transition-transform group-hover:scale-105">
            <div className="w-1 h-6 bg-blue-900 rotate-45 absolute"></div>
            <div className="w-1 h-6 bg-blue-900 -rotate-45 absolute"></div>
            <div className="w-3.5 h-3.5 border-2 border-blue-900 rounded-full bg-orange-500"></div>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg sm:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">
                Indian <span className="text-blue-900 dark:text-blue-400">Calculator</span> Hub
              </h1>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium tracking-wide hidden xs:block">
              Financial precision for the Indian citizen
            </p>
          </div>
        </div>

        {/* Right Badges & Actions */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="h-9 sm:h-10 px-3 sm:px-5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 shadow-sm flex items-center gap-1.5 hidden xs:flex">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
            <span>Android v1.0.4</span>
          </div>

          <button
            onClick={onOpenInfo}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold border border-slate-200 dark:border-slate-700 transition-colors shadow-sm"
            title="Indian Financial Quick Guide"
          >
            <Compass className="w-4 h-4 text-blue-900 dark:text-blue-400" />
            <span className="hidden sm:inline">₹ Guide & Slabs</span>
            <span className="sm:hidden">Guide</span>
          </button>
        </div>
      </div>
    </header>
  );
};
