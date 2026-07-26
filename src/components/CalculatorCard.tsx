import React from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  Receipt, 
  TrendingUp, 
  Percent, 
  Tag, 
  Landmark, 
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';
import { CalculatorInfo } from '../types';

interface CalculatorCardProps {
  calculator: CalculatorInfo;
  onSelect: (calc: CalculatorInfo) => void;
}

const getIcon = (iconName: string) => {
  switch (iconName) {
    case 'Building2': return <Building2 className="w-6 h-6" />;
    case 'Receipt': return <Receipt className="w-6 h-6" />;
    case 'TrendingUp': return <TrendingUp className="w-6 h-6" />;
    case 'Percent': return <Percent className="w-6 h-6" />;
    case 'Tag': return <Tag className="w-6 h-6" />;
    case 'Landmark': return <Landmark className="w-6 h-6" />;
    default: return <Building2 className="w-6 h-6" />;
  }
};

export const CalculatorCard: React.FC<CalculatorCardProps> = ({ calculator, onSelect }) => {
  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(calculator)}
      className={`group relative bg-white dark:bg-slate-900 ${calculator.color.bottomBorder} p-6 sm:p-7 rounded-2xl border-x border-t border-slate-200/80 dark:border-slate-800 shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden`}
    >
      <div>
        {/* Top Icon & Badge Row */}
        <div className="flex items-start justify-between mb-4">
          <div className={`w-12 h-12 rounded-xl ${calculator.color.bg} ${calculator.color.text} flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-300`}>
            {getIcon(calculator.iconName)}
          </div>

          <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${calculator.color.badgeBg} ${calculator.color.badgeText}`}>
            {calculator.badge}
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-1 group-hover:text-blue-900 dark:group-hover:text-orange-400 transition-colors">
          {calculator.title}
        </h3>
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
          {calculator.subtitle}
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-4 line-clamp-2">
          {calculator.description}
        </p>

        {/* Feature Tags */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {calculator.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Footer / Launch CTA Row */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Instant Calc
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(calculator);
          }}
          className="bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-extrabold text-xs uppercase tracking-wider px-4 py-2 rounded-xl shadow-sm shadow-orange-500/30 transition-all flex items-center space-x-1.5 group-hover:translate-x-0.5 group-hover:shadow-md"
        >
          <span>Calculate Now</span>
          <ChevronRight className="w-4 h-4 text-white" />
        </button>
      </div>
    </motion.div>
  );
};
