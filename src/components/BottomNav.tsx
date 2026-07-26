import React from 'react';
import { Home, Compass, Info, Calculator } from 'lucide-react';
import { ViewState } from '../types';

interface BottomNavProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  onOpenInfo: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentView, onNavigate, onOpenInfo }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-slate-300 sm:hidden">
      <div className="flex items-center justify-around py-2 px-4 max-w-md mx-auto">
        <button
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-xl transition-colors ${
            currentView === 'home'
              ? 'text-orange-400 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px]">Hub</span>
        </button>

        <button
          onClick={onOpenInfo}
          className="flex flex-col items-center space-y-1 py-1 px-3 rounded-xl text-slate-400 hover:text-slate-200 transition-colors"
        >
          <Compass className="w-5 h-5 text-emerald-400" />
          <span className="text-[10px]">₹ Guide</span>
        </button>

        <button
          onClick={() => onNavigate('about')}
          className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-xl transition-colors ${
            currentView === 'about'
              ? 'text-orange-400 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Info className="w-5 h-5" />
          <span className="text-[10px]">About</span>
        </button>
      </div>
    </div>
  );
};
