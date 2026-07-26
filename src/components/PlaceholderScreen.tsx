import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Building2, 
  Receipt, 
  TrendingUp, 
  Percent, 
  Tag, 
  Landmark, 
  Sparkles, 
  CheckCircle2, 
  Copy, 
  Check, 
  Sliders, 
  Calculator,
  Info,
  Download
} from 'lucide-react';
import { CalculatorInfo, CalculationHistoryItem } from '../types';
import { generatePdfReport } from '../utils/pdfGenerator';
import { EmiCalculator } from './calculators/EmiCalculator';
import { GstCalculator } from './calculators/GstCalculator';
import { SipCalculator } from './calculators/SipCalculator';
import { PercentageCalculator } from './calculators/PercentageCalculator';
import { FdRdCalculator } from './calculators/FdRdCalculator';

interface PlaceholderScreenProps {
  calculator: CalculatorInfo;
  onBack: () => void;
  onSaveCalculation?: (item: Omit<CalculationHistoryItem, 'id' | 'timestamp'>) => void;
}

const getIcon = (iconName: string) => {
  switch (iconName) {
    case 'Building2': return <Building2 className="w-8 h-8" />;
    case 'Receipt': return <Receipt className="w-8 h-8" />;
    case 'TrendingUp': return <TrendingUp className="w-8 h-8" />;
    case 'Percent': return <Percent className="w-8 h-8" />;
    case 'Tag': return <Tag className="w-8 h-8" />;
    case 'Landmark': return <Landmark className="w-8 h-8" />;
    default: return <Calculator className="w-8 h-8" />;
  }
};

export const PlaceholderScreen: React.FC<PlaceholderScreenProps> = ({ calculator, onBack, onSaveCalculation }) => {
  const [copied, setCopied] = useState(false);
  const [copiedResult, setCopiedResult] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [inputs, setInputs] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    calculator.sampleInputs.forEach(i => {
      initial[i.label] = i.placeholder;
    });
    return initial;
  });

  // Dynamically compute preview results for sample inputs
  const computedPreviewResult = React.useMemo(() => {
    if (calculator.id === 'percentage') {
      const v1 = parseFloat((inputs['Obtained Value'] || inputs['Amount (X)'] || '').replace(/[^0-9.-]/g, ''));
      const v2 = parseFloat((inputs['Total Value'] || inputs['Percentage (Y%)'] || '').replace(/[^0-9.-]/g, ''));

      if (!isNaN(v1) && !isNaN(v2) && v2 > 0) {
        const pctOf = (v1 * v2) / 100;
        const ratioPct = ((v1 / v2) * 100).toFixed(2);
        const increased = v1 + pctOf;
        const decreased = v1 - pctOf;
        return `${v2}% of ${v1} = ${pctOf} | Increased: ${increased} | Decreased: ${decreased}`;
      }
    }

    if (calculator.id === 'discount') {
      const orig = parseFloat((inputs['Original Price'] || '2999').replace(/[^0-9.-]/g, '')) || 0;
      const disc = parseFloat((inputs['Discount Offered'] || '25').replace(/[^0-9.-]/g, '')) || 0;
      const coup = parseFloat((inputs['Extra Coupon Off'] || '200').replace(/[^0-9.-]/g, '')) || 0;
      const savings = (orig * disc) / 100 + coup;
      const finalPrice = Math.max(0, orig - savings);
      return `Final Price: ₹${finalPrice.toLocaleString('en-IN')} (Saved ₹${savings.toLocaleString('en-IN')})`;
    }

    if (calculator.id === 'fdrd') {
      const p = parseFloat((inputs['Deposit Amount'] || '100000').replace(/[^0-9.-]/g, '')) || 0;
      const r = parseFloat((inputs['Interest Rate'] || '7.25').replace(/[^0-9.-]/g, '')) || 0;
      const t = parseFloat((inputs['Tenure'] || '3').replace(/[^0-9.-]/g, '')) || 0;
      const maturity = p * Math.pow(1 + r / 100, t);
      return `Est. Maturity: ₹${Math.round(maturity).toLocaleString('en-IN')}`;
    }

    return null;
  }, [calculator.id, inputs]);

  // Record preview calculator accesses if not EMI, GST, SIP, Percentage, or FD/RD
  React.useEffect(() => {
    if (calculator.id !== 'emi' && calculator.id !== 'gst' && calculator.id !== 'sip' && calculator.id !== 'percentage' && calculator.id !== 'fdrd' && onSaveCalculation) {
      const timer = setTimeout(() => {
        onSaveCalculation({
          calculatorId: calculator.id,
          calculatorTitle: calculator.title,
          summaryText: calculator.subtitle,
          resultValue: `Formula: ${calculator.formulaPreview}`,
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [calculator.id, calculator.title, calculator.subtitle, calculator.formulaPreview, onSaveCalculation]);

  const handleCopyFormula = () => {
    navigator.clipboard.writeText(calculator.formulaPreview);
    setCopied(true);
    setToastMessage(`Formula: ${calculator.formulaPreview}`);
    setTimeout(() => setCopied(false), 2000);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCopyResult = () => {
    const textToCopy = `${calculator.title} (${calculator.subtitle}) | Formula: ${calculator.formulaPreview}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedResult(true);
    setToastMessage(`${calculator.title} Formula Copied`);
    setTimeout(() => setCopiedResult(false), 2000);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDownloadPdf = () => {
    generatePdfReport({
      title: `${calculator.title} Calculation Statement`,
      subtitle: calculator.subtitle,
      inputs: calculator.sampleInputs.map((input) => ({
        label: input.label,
        value: inputs[input.key] || input.defaultValue,
      })),
      keyResults: [
        { label: 'Calculation Formula', value: calculator.formulaPreview, highlight: true },
        { label: 'Category', value: calculator.category.toUpperCase() },
      ],
      footerNote: 'Generated by Indian Calculator Hub.',
    });
    setToastMessage(`${calculator.title} PDF downloaded!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
      className="max-w-5xl mx-auto px-4 py-6 space-y-6"
    >
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 shadow-sm font-bold text-xs uppercase tracking-wider transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-orange-500" />
          <span>Back to Hub</span>
        </button>

        <div className="flex items-center space-x-2">
          <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            {calculator.title} Engine
          </span>
        </div>
      </div>

      {/* Main Banner Header */}
      <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${calculator.color.gradient} p-6 sm:p-7 text-white shadow-md`}>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="p-3 rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/30 shadow-inner">
              {getIcon(calculator.iconName)}
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-widest bg-white/20 backdrop-blur-sm px-2.5 py-0.5 rounded text-white">
                  {calculator.badge}
                </span>
                <span className="text-xs font-semibold text-white/80">Indian Rupee (₹) Standard</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight uppercase">
                {calculator.title}
              </h2>
              <p className="text-xs sm:text-sm text-white/90 mt-1 max-w-xl font-medium">
                {calculator.subtitle}
              </p>
            </div>
          </div>

          <button
            onClick={handleCopyFormula}
            className="self-start sm:self-center flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white border border-white/30 backdrop-blur-md text-xs font-bold uppercase tracking-wider transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Formula'}</span>
          </button>
        </div>
      </div>

      {/* Render Actual Interactive Calculator Based on ID */}
      {calculator.id === 'emi' ? (
        <EmiCalculator onSaveCalculation={onSaveCalculation} />
      ) : calculator.id === 'gst' ? (
        <GstCalculator onSaveCalculation={onSaveCalculation} />
      ) : calculator.id === 'sip' ? (
        <SipCalculator onSaveCalculation={onSaveCalculation} />
      ) : calculator.id === 'percentage' ? (
        <PercentageCalculator onSaveCalculation={onSaveCalculation} />
      ) : calculator.id === 'fdrd' ? (
        <FdRdCalculator onSaveCalculation={onSaveCalculation} />
      ) : (
        <>
          {/* Notice Box for non-EMI calculators */}
          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-4 flex items-start space-x-3 text-amber-900 dark:text-amber-200">
            <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
            <div className="text-xs leading-relaxed">
              <p className="font-bold text-sm mb-1 uppercase tracking-wider">Navigation Preview Mode</p>
              <p>
                You are viewing the interactive layout for <strong>{calculator.title}</strong>. Try out the EMI Calculator from the main hub for live interactive calculations in ₹ Lakhs & Crores.
              </p>
            </div>
          </div>

          {/* Grid: Wireframe Input Preview & Formula Reference */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Wireframe Input Controls Preview */}
            <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center space-x-2">
                  <Sliders className="w-5 h-5 text-blue-900 dark:text-blue-400" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 uppercase tracking-tight">
                    Inputs Preview
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-slate-400">Layout</span>
              </div>

              <div className="space-y-4">
                {calculator.sampleInputs.map((input, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        {input.label}
                      </label>
                      <span className="text-xs font-extrabold text-blue-900 dark:text-orange-400">
                        {inputs[input.label] || input.placeholder} {input.unit}
                      </span>
                    </div>
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={inputs[input.label] || ''}
                        onChange={(e) => setInputs({ ...inputs, [input.label]: e.target.value })}
                        placeholder={input.placeholder}
                        className="w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 px-3 py-2 rounded-lg text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-900/40 font-medium"
                      />
                      <span className="absolute right-3 text-xs text-slate-400 font-bold">
                        {input.unit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 rounded-xl bg-slate-900 text-slate-100 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-orange-400 uppercase tracking-wider block">
                    Calculated Result Preview
                  </span>
                  <p className="text-sm sm:text-base font-black text-white font-mono">
                    {computedPreviewResult || '₹ --,---'}
                  </p>
                </div>
                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={handleCopyResult}
                    className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs transition-all shadow-md active:scale-95"
                    title="Copy preview details"
                  >
                    {copiedResult ? <Check className="w-3.5 h-3.5 text-slate-950" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedResult ? 'Copied!' : 'Copy Result'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs transition-all border border-slate-700 active:scale-95"
                    title="Download calculation as PDF"
                  >
                    <Download className="w-3.5 h-3.5 text-orange-400" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Formula & Indian Details Sidebar */}
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                  <Info className="w-3.5 h-3.5 text-blue-900" />
                  <span>Indian Formula</span>
                </h4>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl font-mono text-xs text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 break-words mb-3">
                  {calculator.formulaPreview}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  Designed according to Indian Banking & Income Tax norms with Lakhs (1,00,000) and Crores (1,00,00,000) comma placement.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-tight mb-2">
                  Features Included:
                </h4>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 font-medium">
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Interactive sliders & preset buttons</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Formatted Indian Rupee (₹) outputs</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Yearly amortization schedule breakdown</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900/95 dark:bg-slate-800/95 backdrop-blur-md border border-emerald-500/50 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 text-xs font-bold transition-all animate-bounce-once">
          <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-xl">
            <Check className="w-4 h-4" />
          </div>
          <div>
            <p className="text-emerald-400 font-extrabold text-xs">Copied to Clipboard!</p>
            <p className="text-slate-300 font-mono text-[11px] truncate max-w-xs">{toastMessage}</p>
          </div>
        </div>
      )}
    </motion.div>
  );
};

