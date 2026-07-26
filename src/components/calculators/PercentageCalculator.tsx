import React, { useState, useMemo } from 'react';
import { 
  Percent, 
  RotateCcw, 
  Copy, 
  Check, 
  Download, 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Calculator,
  ArrowRight
} from 'lucide-react';
import { formatINR, formatIndianNumber } from '../../utils/formatters';
import { generatePdfReport } from '../../utils/pdfGenerator';

interface PercentageCalculatorProps {
  onSaveCalculation?: (item: {
    calculatorId: string;
    calculatorTitle: string;
    summaryText: string;
    resultValue: string;
  }) => void;
}

type CalculationMode = 'basic' | 'proportion' | 'change' | 'add_subtract';

export const PercentageCalculator: React.FC<PercentageCalculatorProps> = ({ onSaveCalculation }) => {
  const [mode, setMode] = useState<CalculationMode>('basic');

  // Mode 1: What is X% of Y?
  const [percentX, setPercentX] = useState<number>(15);
  const [numberY, setNumberY] = useState<number>(100000);

  // Mode 2: X is what % of Y? (e.g., Marks obtained / Total marks)
  const [obtainedX, setObtainedX] = useState<number>(420);
  const [totalY, setTotalY] = useState<number>(500);

  // Mode 3: Percentage change from initial X to final Y
  const [initialValue, setInitialValue] = useState<number>(50000);
  const [finalValue, setFinalValue] = useState<number>(65000);

  // Mode 4: Add or Subtract X% from Y
  const [modifierPercent, setModifierPercent] = useState<number>(18);
  const [baseValue, setBaseValue] = useState<number>(25000);
  const [addOrSubtract, setAddOrSubtract] = useState<'add' | 'subtract'>('add');

  const [copiedResult, setCopiedResult] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Mode 1 Results
  const basicResult = useMemo(() => {
    const val = (percentX * numberY) / 100;
    return isNaN(val) ? 0 : val;
  }, [percentX, numberY]);

  // Mode 2 Results
  const proportionResult = useMemo(() => {
    if (totalY === 0) return 0;
    const val = (obtainedX / totalY) * 100;
    return isNaN(val) ? 0 : val;
  }, [obtainedX, totalY]);

  // Mode 3 Results
  const changeResult = useMemo(() => {
    const diff = finalValue - initialValue;
    const pct = initialValue !== 0 ? (diff / Math.abs(initialValue)) * 100 : 0;
    return {
      difference: diff,
      percentage: isNaN(pct) ? 0 : pct,
      isIncrease: diff >= 0,
    };
  }, [initialValue, finalValue]);

  // Mode 4 Results
  const addSubtractResult = useMemo(() => {
    const delta = (baseValue * modifierPercent) / 100;
    const finalVal = addOrSubtract === 'add' ? baseValue + delta : baseValue - delta;
    return {
      delta,
      finalVal: isNaN(finalVal) ? 0 : finalVal,
    };
  }, [baseValue, modifierPercent, addOrSubtract]);

  // Trigger auto save to history when calculation changes significantly
  React.useEffect(() => {
    if (!onSaveCalculation) return;

    const timer = setTimeout(() => {
      let summaryText = '';
      let resultValue = '';

      if (mode === 'basic') {
        summaryText = `${percentX}% of ₹${formatIndianNumber(numberY)}`;
        resultValue = `₹${formatIndianNumber(basicResult)}`;
      } else if (mode === 'proportion') {
        summaryText = `${formatIndianNumber(obtainedX)} out of ${formatIndianNumber(totalY)}`;
        resultValue = `${proportionResult.toFixed(2)}%`;
      } else if (mode === 'change') {
        summaryText = `₹${formatIndianNumber(initialValue)} to ₹${formatIndianNumber(finalValue)}`;
        resultValue = `${changeResult.isIncrease ? '+' : ''}${changeResult.percentage.toFixed(2)}%`;
      } else if (mode === 'add_subtract') {
        summaryText = `${addOrSubtract === 'add' ? 'Add' : 'Subtract'} ${modifierPercent}% to ₹${formatIndianNumber(baseValue)}`;
        resultValue = `₹${formatIndianNumber(addSubtractResult.finalVal)}`;
      }

      onSaveCalculation({
        calculatorId: 'percentage',
        calculatorTitle: 'Percentage Calculator',
        summaryText,
        resultValue,
      });
    }, 600);

    return () => clearTimeout(timer);
  }, [
    mode, 
    basicResult, 
    proportionResult, 
    changeResult.isIncrease, 
    changeResult.percentage, 
    addSubtractResult.finalVal, 
    percentX, 
    numberY, 
    obtainedX, 
    totalY, 
    initialValue, 
    finalValue, 
    modifierPercent, 
    baseValue, 
    addOrSubtract, 
    onSaveCalculation
  ]);

  const handleCopyResult = () => {
    let textToCopy = '';
    let message = '';

    if (mode === 'basic') {
      textToCopy = `${percentX}% of ₹${formatIndianNumber(numberY)} = ₹${formatIndianNumber(basicResult)}`;
      message = `₹${formatIndianNumber(basicResult)}`;
    } else if (mode === 'proportion') {
      textToCopy = `${formatIndianNumber(obtainedX)} is ${proportionResult.toFixed(2)}% of ${formatIndianNumber(totalY)}`;
      message = `${proportionResult.toFixed(2)}%`;
    } else if (mode === 'change') {
      textToCopy = `Change from ₹${formatIndianNumber(initialValue)} to ₹${formatIndianNumber(finalValue)}: ${changeResult.isIncrease ? '+' : ''}${changeResult.percentage.toFixed(2)}% (Diff: ₹${formatIndianNumber(changeResult.difference)})`;
      message = `${changeResult.isIncrease ? '+' : ''}${changeResult.percentage.toFixed(2)}%`;
    } else {
      textToCopy = `${addOrSubtract === 'add' ? 'Add' : 'Subtract'} ${modifierPercent}% to ₹${formatIndianNumber(baseValue)} = ₹${formatIndianNumber(addSubtractResult.finalVal)}`;
      message = `₹${formatIndianNumber(addSubtractResult.finalVal)}`;
    }

    navigator.clipboard.writeText(textToCopy);
    setCopiedResult(true);
    setToastMessage(message);
    setTimeout(() => setCopiedResult(false), 2000);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDownloadPdf = () => {
    let title = 'Percentage Calculation Report';
    let subtitle = '';
    let inputs: Array<{ label: string; value: string }> = [];
    let keyResults: Array<{ label: string; value: string; highlight?: boolean }> = [];

    if (mode === 'basic') {
      title = 'Percentage of Amount Calculation';
      subtitle = `${percentX}% of ${formatINR(numberY)}`;
      inputs = [
        { label: 'Percentage Rate', value: `${percentX}%` },
        { label: 'Base Number / Amount', value: formatINR(numberY) },
      ];
      keyResults = [
        { label: `Calculated ${percentX}% Value`, value: formatINR(basicResult), highlight: true },
      ];
    } else if (mode === 'proportion') {
      title = 'Exam Score / Proportion Percentage';
      subtitle = `${formatIndianNumber(obtainedX)} / ${formatIndianNumber(totalY)} Total`;
      inputs = [
        { label: 'Obtained Marks / Value', value: formatIndianNumber(obtainedX) },
        { label: 'Total Maximum Marks / Value', value: formatIndianNumber(totalY) },
      ];
      keyResults = [
        { label: 'Calculated Percentage', value: `${proportionResult.toFixed(2)}%`, highlight: true },
      ];
    } else if (mode === 'change') {
      title = 'Percentage Increase / Decrease Report';
      subtitle = `From ${formatINR(initialValue)} to ${formatINR(finalValue)}`;
      inputs = [
        { label: 'Initial Starting Value', value: formatINR(initialValue) },
        { label: 'Final Result Value', value: formatINR(finalValue) },
      ];
      keyResults = [
        { label: 'Percentage Growth / Variance', value: `${changeResult.isIncrease ? '+' : ''}${changeResult.percentage.toFixed(2)}%`, highlight: true },
        { label: 'Absolute Difference Amount', value: formatINR(changeResult.difference) },
      ];
    } else {
      title = 'Percentage Addition / Deduction Statement';
      subtitle = `${addOrSubtract === 'add' ? 'Add' : 'Subtract'} ${modifierPercent}% to ${formatINR(baseValue)}`;
      inputs = [
        { label: 'Base Original Amount', value: formatINR(baseValue) },
        { label: 'Modification Percentage', value: `${modifierPercent}%` },
        { label: 'Operation', value: addOrSubtract === 'add' ? 'Add Percentage (+)' : 'Deduct Percentage (-)' },
      ];
      keyResults = [
        { label: 'Final Calculated Amount', value: formatINR(addSubtractResult.finalVal), highlight: true },
        { label: 'Percentage Delta Amount', value: formatINR(addSubtractResult.delta) },
      ];
    }

    generatePdfReport({
      title,
      subtitle,
      inputs,
      keyResults,
      footerNote: 'Generated by Indian Calculator Hub.',
    });

    setToastMessage('Percentage PDF report downloaded!');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleReset = () => {
    setPercentX(15);
    setNumberY(100000);
    setObtainedX(420);
    setTotalY(500);
    setInitialValue(50000);
    setFinalValue(65000);
    setModifierPercent(18);
    setBaseValue(25000);
    setAddOrSubtract('add');
  };

  return (
    <div className="space-y-6">
      {/* Mode Selector Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700/80">
        <button
          type="button"
          onClick={() => setMode('basic')}
          className={`flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            mode === 'basic'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm border border-slate-200/80 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Percent className="w-3.5 h-3.5 text-orange-500" />
          <span>What is X% of Y?</span>
        </button>

        <button
          type="button"
          onClick={() => setMode('proportion')}
          className={`flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            mode === 'proportion'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm border border-slate-200/80 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Calculator className="w-3.5 h-3.5 text-blue-500" />
          <span>X is what % of Y?</span>
        </button>

        <button
          type="button"
          onClick={() => setMode('change')}
          className={`flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            mode === 'change'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm border border-slate-200/80 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
          <span>% Increase/Decrease</span>
        </button>

        <button
          type="button"
          onClick={() => setMode('add_subtract')}
          className={`flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            mode === 'add_subtract'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm border border-slate-200/80 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
          <span>Increase/Decrease X by Y%</span>
        </button>
      </div>

      {/* Main Grid: Inputs vs Results */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Inputs Section */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {mode === 'basic' && 'Calculate X% of Total Value'}
                {mode === 'proportion' && 'Calculate Proportion / Exam Marks %'}
                {mode === 'change' && 'Calculate Percentage Growth or Decline'}
                {mode === 'add_subtract' && 'Increase or Decrease Amount by Y%'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Enter values in Rupees or standard numerical figures.
              </p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Reset fields to defaults"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* MODE 1: Basic % */}
          {mode === 'basic' && (
            <div className="space-y-5">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Percentage Rate (X%)
                  </label>
                  <span className="text-xs font-extrabold text-orange-600 dark:text-orange-400 font-mono">
                    {percentX}%
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={percentX}
                    onChange={(e) => setPercentX(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/40 font-mono font-bold"
                  />
                  <span className="absolute right-4 top-3 text-xs font-bold text-slate-400">%</span>
                </div>
                {/* Preset Chips */}
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {[5, 10, 12, 15, 18, 20, 25, 50].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPercentX(p)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        percentX === p
                          ? 'bg-orange-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {p}%
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Base Total Amount / Number (Y)
                  </label>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-slate-200 font-mono">
                    ₹{formatIndianNumber(numberY)}
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    value={numberY}
                    onChange={(e) => setNumberY(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/40 font-mono font-bold"
                  />
                  <span className="absolute right-4 top-3 text-xs font-bold text-slate-400">₹</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 font-mono">
                  {formatINR(numberY)}
                </p>
              </div>
            </div>
          )}

          {/* MODE 2: Proportion % */}
          {mode === 'proportion' && (
            <div className="space-y-5">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Obtained Score / Portion Amount (X)
                  </label>
                  <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 font-mono">
                    {formatIndianNumber(obtainedX)}
                  </span>
                </div>
                <input
                  type="number"
                  value={obtainedX}
                  onChange={(e) => setObtainedX(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 font-mono font-bold"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Total Maximum Score / Base Amount (Y)
                  </label>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-slate-200 font-mono">
                    {formatIndianNumber(totalY)}
                  </span>
                </div>
                <input
                  type="number"
                  value={totalY}
                  onChange={(e) => setTotalY(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 font-mono font-bold"
                />
                {/* Preset Chips for Exams */}
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {[100, 200, 500, 600, 1000].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTotalY(t)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        totalY === t
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      Max {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MODE 3: % Increase/Decrease */}
          {mode === 'change' && (
            <div className="space-y-5">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Initial / Starting Amount (X)
                  </label>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-slate-200 font-mono">
                    ₹{formatIndianNumber(initialValue)}
                  </span>
                </div>
                <input
                  type="number"
                  value={initialValue}
                  onChange={(e) => setInitialValue(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 font-mono font-bold"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Final / Ending Amount (Y)
                  </label>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-slate-200 font-mono">
                    ₹{formatIndianNumber(finalValue)}
                  </span>
                </div>
                <input
                  type="number"
                  value={finalValue}
                  onChange={(e) => setFinalValue(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 font-mono font-bold"
                />
              </div>
            </div>
          )}

          {/* MODE 4: Add / Subtract % */}
          {mode === 'add_subtract' && (
            <div className="space-y-5">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setAddOrSubtract('add')}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all border ${
                    addOrSubtract === 'add'
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  + Add Percentage
                </button>
                <button
                  type="button"
                  onClick={() => setAddOrSubtract('subtract')}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all border ${
                    addOrSubtract === 'subtract'
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  - Deduct Percentage
                </button>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Base Original Amount (₹)
                  </label>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-slate-200 font-mono">
                    ₹{formatIndianNumber(baseValue)}
                  </span>
                </div>
                <input
                  type="number"
                  value={baseValue}
                  onChange={(e) => setBaseValue(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500/40 font-mono font-bold"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Percentage to {addOrSubtract === 'add' ? 'Add' : 'Deduct'}
                  </label>
                  <span className="text-xs font-extrabold text-purple-600 dark:text-purple-400 font-mono">
                    {modifierPercent}%
                  </span>
                </div>
                <input
                  type="number"
                  step="0.5"
                  value={modifierPercent}
                  onChange={(e) => setModifierPercent(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500/40 font-mono font-bold"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Output Display Card */}
        <div className="space-y-4">
          <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 space-y-5">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-orange-400">
                  Calculated Output
                </span>

                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={handleCopyResult}
                    className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-xs transition-all shadow-md active:scale-95"
                    title="Copy output to clipboard"
                  >
                    {copiedResult ? <Check className="w-3.5 h-3.5 text-slate-950" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedResult ? 'Copied!' : 'Copy Result'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs transition-all border border-slate-700 active:scale-95"
                    title="Download result as PDF"
                  >
                    <Download className="w-3.5 h-3.5 text-orange-400" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>

              {/* Main Primary Result Box */}
              <div>
                {mode === 'basic' && (
                  <>
                    <span className="text-3xl sm:text-4xl font-black text-white tracking-tight font-mono block">
                      ₹{formatIndianNumber(basicResult)}
                    </span>
                    <p className="text-xs text-slate-400 mt-1 font-medium">
                      Exact {percentX}% of ₹{formatIndianNumber(numberY)}
                    </p>
                  </>
                )}

                {mode === 'proportion' && (
                  <>
                    <span className="text-3xl sm:text-4xl font-black text-blue-400 tracking-tight font-mono block">
                      {proportionResult.toFixed(2)}%
                    </span>
                    <p className="text-xs text-slate-400 mt-1 font-medium">
                      Score of {formatIndianNumber(obtainedX)} out of {formatIndianNumber(totalY)}
                    </p>
                  </>
                )}

                {mode === 'change' && (
                  <>
                    <div className="flex items-center space-x-2">
                      {changeResult.isIncrease ? (
                        <TrendingUp className="w-7 h-7 text-emerald-400" />
                      ) : (
                        <TrendingDown className="w-7 h-7 text-rose-400" />
                      )}
                      <span className={`text-3xl sm:text-4xl font-black tracking-tight font-mono ${
                        changeResult.isIncrease ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {changeResult.isIncrease ? '+' : ''}{changeResult.percentage.toFixed(2)}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 font-medium">
                      {changeResult.isIncrease ? 'Increase' : 'Decrease'} of ₹{formatIndianNumber(Math.abs(changeResult.difference))}
                    </p>
                  </>
                )}

                {mode === 'add_subtract' && (
                  <>
                    <span className="text-3xl sm:text-4xl font-black text-purple-400 tracking-tight font-mono block">
                      ₹{formatIndianNumber(addSubtractResult.finalVal)}
                    </span>
                    <p className="text-xs text-slate-400 mt-1 font-medium">
                      {addOrSubtract === 'add' ? 'Added' : 'Deducted'} {modifierPercent}% (₹{formatIndianNumber(addSubtractResult.delta)})
                    </p>
                  </>
                )}
              </div>

              {/* Formula & Breakdown Summary */}
              <div className="pt-4 border-t border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Calculation Formula:</span>
                  <span className="font-mono text-slate-200 font-bold">
                    {mode === 'basic' && `(${percentX} × ${numberY}) / 100`}
                    {mode === 'proportion' && `(${obtainedX} / ${totalY}) × 100`}
                    {mode === 'change' && `((${finalValue} - ${initialValue}) / ${initialValue}) × 100`}
                    {mode === 'add_subtract' && `${baseValue} ${addOrSubtract === 'add' ? '+' : '-'} (${baseValue} × ${modifierPercent}%)`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Informational Tip Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 text-xs space-y-2 text-slate-600 dark:text-slate-300">
            <div className="flex items-center space-x-1.5 font-bold text-slate-900 dark:text-slate-100">
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span>Quick Tip</span>
            </div>
            <p className="leading-relaxed">
              {mode === 'basic' && 'Use this mode for calculating GST, commissions, discounts, or loan interest portions.'}
              {mode === 'proportion' && 'Perfect for checking board exam results, college marks, attendance rates, or polling ratios.'}
              {mode === 'change' && 'Great for computing salary increments, inflation rates, stock market gains, or price hikes.'}
              {mode === 'add_subtract' && 'Ideal for computing final billing prices after markup additions or festive discounts.'}
            </p>
          </div>
        </div>
      </div>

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
    </div>
  );
};
