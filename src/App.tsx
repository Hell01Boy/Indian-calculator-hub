import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Sparkles, 
  ShieldCheck, 
  Smartphone, 
  Compass, 
  HelpCircle, 
  CheckCircle2, 
  ArrowRight,
  TrendingUp,
  Landmark,
  Calculator,
  Sliders,
  Award,
  Layers
} from 'lucide-react';
import { CALCULATORS } from './data/calculators';
import { CalculatorInfo, CalculatorCategory, ViewState, CalculationHistoryItem } from './types';
import { Header } from './components/Header';
import { CalculatorCard } from './components/CalculatorCard';
import { PlaceholderScreen } from './components/PlaceholderScreen';
import { RecentHistory } from './components/RecentHistory';
import { InfoModal } from './components/InfoModal';
import { BottomNav } from './components/BottomNav';

export default function App() {
  const [selectedCalculator, setSelectedCalculator] = useState<CalculatorInfo | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CalculatorCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>('home');

  // Local storage history state (Max 5 calculations)
  const [history, setHistory] = useState<CalculationHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('indian_calc_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const handleSaveCalculation = useCallback((item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => {
    setHistory((prev) => {
      const formattedTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newItem: CalculationHistoryItem = {
        ...item,
        id: Date.now().toString(),
        timestamp: formattedTime,
      };

      // Filter out duplicate identical calculation
      const filtered = prev.filter(
        (h) => !(h.calculatorId === newItem.calculatorId && h.summaryText === newItem.summaryText)
      );
      const updated = [newItem, ...filtered].slice(0, 5);
      try {
        localStorage.setItem('indian_calc_history', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save calculation history:', e);
      }
      return updated;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem('indian_calc_history');
    } catch (e) {
      console.error('Failed to clear history:', e);
    }
  }, []);

  const handleDeleteHistoryItem = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        if (updated.length === 0) {
          localStorage.removeItem('indian_calc_history');
        } else {
          localStorage.setItem('indian_calc_history', JSON.stringify(updated));
        }
      } catch (e) {
        console.error('Failed to delete history item:', e);
      }
      return updated;
    });
  }, []);

  const handleRelaunchFromHistory = useCallback((calculatorId: string) => {
    const found = CALCULATORS.find((c) => c.id === calculatorId);
    if (found) {
      handleSelectCalculator(found);
    }
  }, []);

  // Filter calculators by category and search term
  const filteredCalculators = useMemo(() => {
    return CALCULATORS.filter(calc => {
      const matchesCategory = selectedCategory === 'all' || calc.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        calc.title.toLowerCase().includes(q) || 
        calc.subtitle.toLowerCase().includes(q) || 
        calc.description.toLowerCase().includes(q) ||
        calc.tags.some(t => t.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleSelectCalculator = (calc: CalculatorInfo) => {
    setSelectedCalculator(calc);
    setCurrentView('calculator-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToHub = () => {
    setSelectedCalculator(null);
    setCurrentView('home');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans pb-20 sm:pb-0 flex flex-col selection:bg-orange-500 selection:text-white">
      {/* Top Main Header */}
      <Header 
        onOpenInfo={() => setIsInfoOpen(true)} 
        selectedCategory={selectedCategory} 
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {currentView === 'calculator-detail' && selectedCalculator ? (
          <PlaceholderScreen 
            calculator={selectedCalculator} 
            onBack={handleBackToHub} 
            onSaveCalculation={handleSaveCalculation}
          />
        ) : currentView === 'about' ? (
          /* About App Screen View */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto py-6 space-y-6"
          >
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-md space-y-4">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800 uppercase tracking-wider">
                <Smartphone className="w-3.5 h-3.5 text-blue-900" />
                <span>Android v1.0.4 Ready</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-800 dark:text-slate-100 uppercase">
                About Indian <span className="text-blue-900 dark:text-blue-400">Calculator</span> Hub
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                Indian Calculator Hub provides structured financial precision for Indian citizens. Optimized for high speed, offline compatibility, and mobile viewports with Indian comma notation (₹ Lakhs & Crores) and GST slabs.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                  <h4 className="font-bold text-xs uppercase text-slate-400 mb-1 tracking-wider">Architecture</h4>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Geometric Balance + React</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                  <h4 className="font-bold text-xs uppercase text-slate-400 mb-1 tracking-wider">Currency Standard</h4>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Indian Rupee (₹ INR) & Slabs</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  onClick={() => setCurrentView('home')}
                  className="px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-md"
                >
                  Return to Home Hub
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          /* HOME HUB SCREEN */
          <div className="space-y-6">
            {/* Geometric Banner / Search Bar Section */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-md space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="inline-flex items-center space-x-2 px-3 py-0.5 rounded-md bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 text-[11px] font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                    <span>Indian Financial Suite</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase">
                    Select a <span className="text-blue-900 dark:text-blue-400">Calculator</span> Below
                  </h2>
                </div>

                <div className="flex items-center space-x-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Indian Comma Format (₹)</span>
                </div>
              </div>

              {/* Prominent Search Bar & Category Filter Suite */}
              <div className="space-y-4 pt-1">
                {/* Search Bar Input */}
                <div className="relative">
                  <Search className="w-5 h-5 text-orange-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search calculators by name, GST, EMI, SIP, FD/RD, or %..."
                    className="w-full bg-slate-50 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 pl-12 pr-12 py-3.5 sm:py-4 rounded-2xl text-sm border-2 border-slate-200/90 dark:border-slate-700 focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/20 shadow-md shadow-slate-200/40 dark:shadow-none transition-all font-semibold placeholder:text-slate-400"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-300 transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Category Filter Pills Container with Gradient Fade Indicators */}
                <div className="relative">
                  {/* Subtle right gradient indicator for overflow horizontal scrolling */}
                  <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white dark:from-slate-900 to-transparent z-10 rounded-r-xl" />

                  <div className="flex items-center space-x-2 overflow-x-auto pb-1.5 pt-0.5 scrollbar-none text-xs">
                    {[
                      { id: 'all', label: `All Tools (${CALCULATORS.length})` },
                      { id: 'financial', label: 'Loan Calculators' },
                      { id: 'tax', label: 'Tax & GST' },
                      { id: 'investment', label: 'SIP & Deposits' },
                      { id: 'utility', label: 'Math & Percentage' },
                    ].map((cat) => {
                      const isActive = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id as CalculatorCategory)}
                          className={`px-4 py-2.5 rounded-xl font-bold uppercase tracking-wider text-[11px] whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                            isActive
                              ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25 scale-100'
                              : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700/60'
                          }`}
                        >
                          <span>{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Recent History Section */}
            <RecentHistory
              history={history}
              onClearHistory={handleClearHistory}
              onDeleteHistoryItem={handleDeleteHistoryItem}
              onSelectCalculator={handleRelaunchFromHistory}
            />

            {/* Grid of the 6 Calculators */}
            <div>
              <div className="flex items-center justify-between mb-4 px-1">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-blue-900 dark:text-blue-400" />
                  <span>Calculators ({filteredCalculators.length})</span>
                </h3>
              </div>

              {filteredCalculators.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 text-center border border-slate-200 dark:border-slate-800 space-y-2">
                  <HelpCircle className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">No calculators found matching "{searchQuery}"</p>
                  <p className="text-xs text-slate-500">Try searching for EMI, GST, SIP, or Discount.</p>
                  <button
                    onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                    className="mt-2 text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-400 hover:underline"
                  >
                    Reset Search Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredCalculators.map((calc) => (
                    <CalculatorCard
                      key={calc.id}
                      calculator={calc}
                      onSelect={handleSelectCalculator}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Quick Guide Banner */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">
                    Step 1 Geometric Balance Theme
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Clean, structured navigation layout built for Android and Web.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsInfoOpen(true)}
                className="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-sm shrink-0"
              >
                ₹ Financial Guide
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Geometric Balance Footer */}
      <footer className="mt-8 hidden sm:flex h-16 px-6 sm:px-12 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
        <div className="flex gap-6">
          <button onClick={() => setIsInfoOpen(true)} className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors">Indian ₹ Guide</button>
          <button onClick={() => setCurrentView('about')} className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors">About Hub</button>
          <span>Android Ready</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span>All Systems Operational</span>
        </div>
      </footer>

      {/* Info Reference Modal */}
      <InfoModal 
        isOpen={isInfoOpen} 
        onClose={() => setIsInfoOpen(false)} 
      />

      {/* Mobile Bottom Navigation */}
      <BottomNav 
        currentView={currentView}
        onNavigate={(view) => {
          if (view === 'home') handleBackToHub();
          else setCurrentView(view);
        }}
        onOpenInfo={() => setIsInfoOpen(true)}
      />
    </div>
  );
}
