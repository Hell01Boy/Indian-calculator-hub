import React from 'react';
import { motion } from 'motion/react';
import { History, Trash2, ArrowRight, Clock, Calculator, Receipt, TrendingUp, Sparkles, Check, X } from 'lucide-react';
import { CalculationHistoryItem } from '../types';

interface RecentHistoryProps {
  history: CalculationHistoryItem[];
  onClearHistory: () => void;
  onDeleteHistoryItem: (id: string) => void;
  onSelectCalculator: (calculatorId: string) => void;
}

const getCalculatorIcon = (calcId: string) => {
  switch (calcId) {
    case 'emi':
      return <Calculator className="w-4 h-4 text-blue-900 dark:text-blue-400" />;
    case 'gst':
      return <Receipt className="w-4 h-4 text-orange-500" />;
    case 'sip':
      return <TrendingUp className="w-4 h-4 text-emerald-500" />;
    default:
      return <Calculator className="w-4 h-4 text-slate-500" />;
  }
};

export const RecentHistory: React.FC<RecentHistoryProps> = ({
  history,
  onClearHistory,
  onDeleteHistoryItem,
  onSelectCalculator,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-amber-50/70 dark:bg-amber-950/20 rounded-2xl p-5 border border-amber-200/80 dark:border-amber-800/40 shadow-sm space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight flex items-center gap-2">
              <span>Recent History</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {history.length} / 5
              </span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Your last calculations stored locally
            </p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 text-xs font-bold transition-colors border border-red-200 dark:border-red-900/40"
            title="Clear all calculation history"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* Content */}
      {history.length === 0 ? (
        <div className="py-6 px-4 text-center rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700/60 space-y-2">
          <Clock className="w-6 h-6 text-slate-400 mx-auto" />
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
            No recent calculations yet
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Use any calculator (EMI, GST, or SIP) to perform calculations and they will automatically appear here for fast access.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {history.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectCalculator(item.calculatorId)}
              className="group cursor-pointer p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50/60 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-300 dark:hover:border-blue-700 transition-all space-y-2 shadow-xs relative"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <div className="p-1 rounded bg-white dark:bg-slate-900 shadow-xs">
                    {getCalculatorIcon(item.calculatorId)}
                  </div>
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 group-hover:text-blue-900 dark:group-hover:text-blue-300 transition-colors">
                    {item.calculatorTitle}
                  </span>
                </div>

                <div className="flex items-center space-x-1">
                  <span className="text-[10px] font-mono font-medium text-slate-400">
                    {item.timestamp}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteHistoryItem(item.id);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-100 dark:hover:bg-red-950/60 transition-colors"
                    title="Remove this item from history"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <span className="text-sm font-black font-mono text-blue-900 dark:text-orange-400 block">
                  {item.resultValue}
                </span>
                <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium line-clamp-1 block">
                  {item.summaryText}
                </span>
              </div>

              <div className="pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 group-hover:text-blue-900 dark:group-hover:text-blue-300">
                <span>Relaunch Tool</span>
                <ArrowRight className="w-3 h-3 transform group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};
