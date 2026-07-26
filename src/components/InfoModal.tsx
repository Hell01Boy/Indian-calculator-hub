import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Landmark, Receipt, Sparkles, Check } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                <Landmark className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Indian Financial Reference Guide
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="py-4 space-y-5 overflow-y-auto pr-1 text-xs text-slate-600 dark:text-slate-300">
            {/* Numbering System */}
            <div>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider mb-2 flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                <span>Indian Numbering System</span>
              </h4>
              <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 block text-[10px]">1 Lakh</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">₹ 1,00,000</span>
                  <span className="text-slate-500 block text-[10px]">100 Thousand</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 block text-[10px]">1 Crore</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">₹ 1,00,00,000</span>
                  <span className="text-slate-500 block text-[10px]">100 Lakhs</span>
                </div>
              </div>
            </div>

            {/* GST Standard Slabs */}
            <div>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider mb-2 flex items-center space-x-1">
                <Receipt className="w-3.5 h-3.5 text-indigo-500" />
                <span>Standard Indian GST Tax Slabs</span>
              </h4>
              <div className="grid grid-cols-4 gap-1.5 text-center font-semibold">
                <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  5%
                  <span className="block text-[9px] font-normal text-emerald-600 dark:text-emerald-400">Essential</span>
                </div>
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  12%
                  <span className="block text-[9px] font-normal text-blue-600 dark:text-blue-400">Standard</span>
                </div>
                <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  18%
                  <span className="block text-[9px] font-normal text-indigo-600 dark:text-indigo-400">Services</span>
                </div>
                <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                  28%
                  <span className="block text-[9px] font-normal text-rose-600 dark:text-rose-400">Luxury</span>
                </div>
              </div>
            </div>

            {/* Hub Features */}
            <div className="p-3.5 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-900/50 text-orange-900 dark:text-orange-200">
              <h5 className="font-bold text-xs mb-1">Android & Web Ready</h5>
              <p className="text-[11px] leading-relaxed">
                Indian Calculator Hub is built to run fast on mobile browsers and Android webviews, with offline calculations and local storage support.
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-right">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs transition-colors shadow-md shadow-orange-500/20"
            >
              Got it, thanks!
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
