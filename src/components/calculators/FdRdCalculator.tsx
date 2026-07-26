import React, { useState, useMemo } from 'react';
import { 
  Landmark, 
  RotateCcw, 
  Copy, 
  Check, 
  Download, 
  Sparkles, 
  ShieldCheck, 
  Calendar, 
  PieChart, 
  Info, 
  Percent,
  Clock,
  Coins
} from 'lucide-react';
import { formatINR, formatIndianNumber, formatIndianWords } from '../../utils/formatters';
import { generatePdfReport } from '../../utils/pdfGenerator';

interface FdRdCalculatorProps {
  onSaveCalculation?: (item: {
    calculatorId: string;
    calculatorTitle: string;
    summaryText: string;
    resultValue: string;
  }) => void;
}

type DepositType = 'fd' | 'rd';
type CompoundingFreq = 'quarterly' | 'monthly' | 'half_yearly' | 'yearly' | 'simple';

export const FdRdCalculator: React.FC<FdRdCalculatorProps> = ({ onSaveCalculation }) => {
  const [depositType, setDepositType] = useState<DepositType>('fd');

  // Common Inputs
  const [interestRate, setInterestRate] = useState<number>(7.25); // 7.25% default
  const [isSeniorCitizen, setIsSeniorCitizen] = useState<boolean>(false);
  const [tenureValue, setTenureValue] = useState<number>(3); // 3
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years');

  // FD Inputs
  const [fdPrincipal, setFdPrincipal] = useState<number>(100000); // ₹ 1,00,000
  const [compoundingFreq, setCompoundingFreq] = useState<CompoundingFreq>('quarterly');

  // RD Inputs
  const [rdMonthlyDeposit, setRdMonthlyDeposit] = useState<number>(5000); // ₹ 5,000 / month

  const [copiedResult, setCopiedResult] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Effective interest rate after senior citizen bonus (+0.50%)
  const effectiveRate = useMemo(() => {
    return isSeniorCitizen ? interestRate + 0.50 : interestRate;
  }, [interestRate, isSeniorCitizen]);

  // Convert tenure into total years and total months
  const totalMonths = useMemo(() => {
    return tenureUnit === 'years' ? tenureValue * 12 : tenureValue;
  }, [tenureValue, tenureUnit]);

  const totalYears = useMemo(() => {
    return totalMonths / 12;
  }, [totalMonths]);

  // Calculations
  const results = useMemo(() => {
    const rateDecimal = effectiveRate / 100;

    if (depositType === 'fd') {
      const P = Math.max(0, fdPrincipal);
      const t = totalYears;
      let maturityValue = 0;

      if (compoundingFreq === 'simple') {
        // Simple interest: A = P + (P * r * t)
        maturityValue = P + P * rateDecimal * t;
      } else {
        // Compound interest: A = P * (1 + r/n)^(n*t)
        let n = 4; // Quarterly default
        if (compoundingFreq === 'monthly') n = 12;
        if (compoundingFreq === 'half_yearly') n = 2;
        if (compoundingFreq === 'yearly') n = 1;

        maturityValue = P * Math.pow(1 + rateDecimal / n, n * t);
      }

      const totalInterest = Math.max(0, maturityValue - P);

      // Year-by-year progression
      const yearlyBreakdown: Array<{ year: number; principal: number; interest: number; balance: number }> = [];
      const numYears = Math.max(1, Math.ceil(totalYears));

      for (let y = 1; y <= numYears; y++) {
        const curYears = Math.min(y, totalYears);
        let curVal = P;
        if (compoundingFreq === 'simple') {
          curVal = P + P * rateDecimal * curYears;
        } else {
          let n = 4;
          if (compoundingFreq === 'monthly') n = 12;
          if (compoundingFreq === 'half_yearly') n = 2;
          if (compoundingFreq === 'yearly') n = 1;
          curVal = P * Math.pow(1 + rateDecimal / n, n * curYears);
        }
        yearlyBreakdown.push({
          year: y,
          principal: P,
          interest: Math.max(0, curVal - P),
          balance: curVal,
        });
      }

      return {
        totalInvested: P,
        maturityValue,
        totalInterest,
        yearlyBreakdown,
      };
    } else {
      // RD Calculation
      // Indian Bank RD compounding standard: compounded quarterly
      // Formula for each monthly deposit k: A = P * (1 + r/4)^(4 * (N - k + 1) / 12)
      const P = Math.max(0, rdMonthlyDeposit);
      const N = totalMonths;
      let maturityValue = 0;

      for (let k = 1; k <= N; k++) {
        const monthsRemaining = N - k + 1;
        // quarterly compounding
        const compoundingPeriods = monthsRemaining / 3;
        maturityValue += P * Math.pow(1 + rateDecimal / 4, compoundingPeriods);
      }

      const totalInvested = P * N;
      const totalInterest = Math.max(0, maturityValue - totalInvested);

      // Year-by-year progression
      const yearlyBreakdown: Array<{ year: number; principal: number; interest: number; balance: number }> = [];
      const numYears = Math.max(1, Math.ceil(totalYears));

      for (let y = 1; y <= numYears; y++) {
        const monthsInYear = Math.min(y * 12, N);
        let curVal = 0;
        for (let k = 1; k <= monthsInYear; k++) {
          const mRem = monthsInYear - k + 1;
          curVal += P * Math.pow(1 + rateDecimal / 4, mRem / 3);
        }
        const curInvested = P * monthsInYear;
        yearlyBreakdown.push({
          year: y,
          principal: curInvested,
          interest: Math.max(0, curVal - curInvested),
          balance: curVal,
        });
      }

      return {
        totalInvested,
        maturityValue,
        totalInterest,
        yearlyBreakdown,
      };
    }
  }, [depositType, fdPrincipal, rdMonthlyDeposit, effectiveRate, totalYears, totalMonths, compoundingFreq]);

  // Debounced auto-save calculation to history
  React.useEffect(() => {
    if (!onSaveCalculation) return;

    const timer = setTimeout(() => {
      let summaryText = '';
      if (depositType === 'fd') {
        summaryText = `FD ₹${formatIndianNumber(fdPrincipal)} @ ${effectiveRate}% for ${tenureValue} ${tenureUnit}`;
      } else {
        summaryText = `RD ₹${formatIndianNumber(rdMonthlyDeposit)}/mo @ ${effectiveRate}% for ${tenureValue} ${tenureUnit}`;
      }

      onSaveCalculation({
        calculatorId: 'fdrd',
        calculatorTitle: depositType === 'fd' ? 'Fixed Deposit (FD) Calculator' : 'Recurring Deposit (RD) Calculator',
        summaryText,
        resultValue: `Maturity: ₹${formatIndianNumber(results.maturityValue)}`,
      });
    }, 600);

    return () => clearTimeout(timer);
  }, [depositType, fdPrincipal, rdMonthlyDeposit, effectiveRate, tenureValue, tenureUnit, results.maturityValue, onSaveCalculation]);

  const handleCopyResult = () => {
    const title = depositType === 'fd' ? 'Fixed Deposit (FD)' : 'Recurring Deposit (RD)';
    const textToCopy = `${title} Statement: Maturity Value: ${formatINR(results.maturityValue)} | Total Deposit: ${formatINR(results.totalInvested)} | Interest Earned: ${formatINR(results.totalInterest)} | Rate: ${effectiveRate}% p.a. | Tenure: ${tenureValue} ${tenureUnit}`;
    
    navigator.clipboard.writeText(textToCopy);
    setCopiedResult(true);
    setToastMessage(`₹${formatIndianNumber(results.maturityValue)} Maturity`);
    setTimeout(() => setCopiedResult(false), 2000);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDownloadPdf = () => {
    const isFd = depositType === 'fd';
    generatePdfReport({
      title: isFd ? 'Fixed Deposit (FD) Maturity Statement' : 'Recurring Deposit (RD) Maturity Statement',
      subtitle: isFd 
        ? `${formatINR(fdPrincipal)} Deposit @ ${effectiveRate}% p.a. for ${tenureValue} ${tenureUnit}`
        : `${formatINR(rdMonthlyDeposit)}/month @ ${effectiveRate}% p.a. for ${tenureValue} ${tenureUnit}`,
      inputs: [
        { label: 'Deposit Scheme Type', value: isFd ? 'Fixed Deposit (FD)' : 'Recurring Deposit (RD)' },
        { label: isFd ? 'Lumpsum Deposit Amount' : 'Monthly Recurring Deposit', value: isFd ? formatINR(fdPrincipal) : `${formatINR(rdMonthlyDeposit)} / month` },
        { label: 'Interest Rate Applicable', value: `${effectiveRate}% p.a. ${isSeniorCitizen ? '(Senior Citizen Rate)' : ''}` },
        { label: 'Deposit Tenure', value: `${tenureValue} ${tenureUnit} (${totalMonths} Months)` },
        ...(isFd ? [{ label: 'Compounding Frequency', value: compoundingFreq.toUpperCase().replace('_', ' ') }] : []),
      ],
      keyResults: [
        { label: 'Expected Guaranteed Maturity Value', value: formatINR(results.maturityValue), highlight: true },
        { label: 'Total Invested Principal', value: formatINR(results.totalInvested) },
        { label: 'Total Guaranteed Interest Earned', value: formatINR(results.totalInterest) },
      ],
      tableData: {
        headers: ['Year', 'Total Principal Invested', 'Interest Earned', 'Maturity Balance'],
        rows: results.yearlyBreakdown.map((r) => [
          `Year ${r.year}`,
          formatINR(r.principal),
          formatINR(r.interest),
          formatINR(r.balance),
        ]),
      },
      footerNote: 'Generated by Indian Calculator Hub. Calculated using standard Indian Bank FD/RD interest compounding rules.',
    });

    setToastMessage('Deposit statement PDF downloaded!');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleReset = () => {
    setDepositType('fd');
    setFdPrincipal(100000);
    setRdMonthlyDeposit(5000);
    setInterestRate(7.25);
    setIsSeniorCitizen(false);
    setTenureValue(3);
    setTenureUnit('years');
    setCompoundingFreq('quarterly');
  };

  // Percentage proportion for progress visual bar
  const principalPct = useMemo(() => {
    if (results.maturityValue <= 0) return 100;
    return Math.min(100, Math.max(0, (results.totalInvested / results.maturityValue) * 100));
  }, [results]);

  return (
    <div className="space-y-6">
      {/* Deposit Type Mode Switcher */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700/80">
        <button
          type="button"
          onClick={() => setDepositType('fd')}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
            depositType === 'fd'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/80 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Landmark className="w-4 h-4 text-blue-500" />
          <span>Fixed Deposit (FD)</span>
        </button>

        <button
          type="button"
          onClick={() => setDepositType('rd')}
          className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
            depositType === 'rd'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/80 dark:border-slate-700'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Coins className="w-4 h-4 text-emerald-500" />
          <span>Recurring Deposit (RD)</span>
        </button>
      </div>

      {/* Main Grid: Inputs vs Results */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Inputs Card */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {depositType === 'fd' ? 'Fixed Deposit Parameters' : 'Recurring Deposit Parameters'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {depositType === 'fd' 
                  ? 'One-time lumpsum investment earning guaranteed returns' 
                  : 'Systematic monthly deposits built over time'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Reset fields"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-5">
            {/* Amount Field */}
            {depositType === 'fd' ? (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Total FD Principal Amount (₹)
                  </label>
                  <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 font-mono">
                    ₹{formatIndianNumber(fdPrincipal)}
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="5000"
                    value={fdPrincipal}
                    onChange={(e) => setFdPrincipal(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 font-mono font-bold"
                  />
                  <span className="absolute right-4 top-3 text-xs font-bold text-slate-400">₹</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-[11px] text-slate-400 font-mono">
                    {formatIndianWords(fdPrincipal)}
                  </span>
                </div>

                {/* Preset Chips */}
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {[25000, 50000, 100000, 250000, 500000, 1000000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setFdPrincipal(amt)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        fdPrincipal === amt
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {formatINR(amt)}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Monthly RD Installment Amount (₹/month)
                  </label>
                  <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                    ₹{formatIndianNumber(rdMonthlyDeposit)} / mo
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="500"
                    value={rdMonthlyDeposit}
                    onChange={(e) => setRdMonthlyDeposit(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 font-mono font-bold"
                  />
                  <span className="absolute right-4 top-3 text-xs font-bold text-slate-400">₹/mo</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-[11px] text-slate-400 font-mono">
                    {formatIndianWords(rdMonthlyDeposit)} per month
                  </span>
                </div>

                {/* Preset Chips */}
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {[1000, 2500, 5000, 10000, 25000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setRdMonthlyDeposit(amt)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        rdMonthlyDeposit === amt
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {formatINR(amt)}/mo
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Interest Rate & Senior Citizen Checkbox */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Annual Interest Rate (% p.a.)
                </label>
                <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 font-mono">
                  {effectiveRate}% p.a. {isSeniorCitizen && '(+0.50% Senior Citizen)'}
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="0.05"
                  value={interestRate}
                  onChange={(e) => setInterestRate(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 font-mono font-bold"
                />
                <span className="absolute right-4 top-3 text-xs font-bold text-slate-400">% p.a.</span>
              </div>

              {/* Senior Citizen Toggle Button */}
              <div className="mt-2.5 flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Senior Citizen (60+ Years)</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Adds +0.50% extra annual interest rate</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsSeniorCitizen(!isSeniorCitizen)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all border ${
                    isSeniorCitizen
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {isSeniorCitizen ? 'Applied (+0.50%)' : 'Apply +0.50%'}
                </button>
              </div>
            </div>

            {/* Tenure Field */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Deposit Tenure
                </label>
                <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setTenureUnit('years')}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all ${
                      tenureUnit === 'years'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Years
                  </button>
                  <button
                    type="button"
                    onClick={() => setTenureUnit('months')}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold transition-all ${
                      tenureUnit === 'months'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Months
                  </button>
                </div>
              </div>

              <div className="relative">
                <input
                  type="number"
                  value={tenureValue}
                  onChange={(e) => setTenureValue(parseInt(e.target.value) || 1)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 font-mono font-bold"
                />
                <span className="absolute right-4 top-3 text-xs font-bold text-slate-400 capitalize">
                  {tenureUnit}
                </span>
              </div>

              {/* Tenure Preset Chips */}
              <div className="flex flex-wrap gap-2 mt-2.5">
                {tenureUnit === 'years' ? (
                  [1, 2, 3, 5, 7, 10].map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setTenureValue(yr)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        tenureValue === yr
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {yr} {yr === 1 ? 'Yr' : 'Yrs'}
                    </button>
                  ))
                ) : (
                  [6, 12, 24, 36, 60, 120].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTenureValue(m)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        tenureValue === m
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {m} Months
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Compounding Frequency Options (FD Only) */}
            {depositType === 'fd' && (
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                  Compounding Frequency
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'quarterly', label: 'Quarterly (Std)' },
                    { id: 'monthly', label: 'Monthly' },
                    { id: 'half_yearly', label: 'Half-Yearly' },
                    { id: 'simple', label: 'Simple Interest' },
                  ].map((freq) => (
                    <button
                      key={freq.id}
                      type="button"
                      onClick={() => setCompoundingFreq(freq.id as CompoundingFreq)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border text-center ${
                        compoundingFreq === freq.id
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-300'
                      }`}
                    >
                      {freq.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Output Display Card */}
        <div className="space-y-4">
          <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 space-y-5">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-blue-400">
                  Guaranteed Maturity Value
                </span>

                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={handleCopyResult}
                    className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs transition-all shadow-md active:scale-95"
                    title="Copy result details"
                  >
                    {copiedResult ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedResult ? 'Copied!' : 'Copy Result'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-xs transition-all border border-slate-700 active:scale-95"
                    title="Download statement as PDF"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-400" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>

              {/* Main Maturity Value Box */}
              <div>
                <span className="text-3xl sm:text-4xl font-black text-white tracking-tight font-mono block">
                  ₹{formatIndianNumber(results.maturityValue)}
                </span>
                <p className="text-xs text-blue-300 mt-1 font-medium font-mono">
                  {formatINR(results.maturityValue)}
                </p>
              </div>

              {/* Breakdown Grid */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-800">
                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Invested Principal
                  </span>
                  <p className="text-base font-extrabold text-slate-200 font-mono mt-0.5">
                    ₹{formatIndianNumber(results.totalInvested)}
                  </p>
                </div>

                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                    Interest Earned
                  </span>
                  <p className="text-base font-extrabold text-emerald-400 font-mono mt-0.5">
                    +₹{formatIndianNumber(results.totalInterest)}
                  </p>
                </div>
              </div>

              {/* Progress Proportion Bar */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-[11px] font-bold text-slate-400">
                  <span>Principal ({principalPct.toFixed(1)}%)</span>
                  <span>Interest ({(100 - principalPct).toFixed(1)}%)</span>
                </div>
                <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-blue-500 transition-all duration-500"
                    style={{ width: `${principalPct}%` }}
                  />
                  <div
                    className="h-full bg-emerald-400 transition-all duration-500"
                    style={{ width: `${100 - principalPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Tax / TDS Notice Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 text-xs space-y-2 text-slate-600 dark:text-slate-300">
            <div className="flex items-center space-x-1.5 font-bold text-slate-900 dark:text-slate-100">
              <Info className="w-4 h-4 text-blue-500" />
              <span>Tax Deducted at Source (TDS) Rules</span>
            </div>
            <p className="leading-relaxed">
              Under Section 194A, TDS at 10% applies if total bank FD/RD interest exceeds{' '}
              <strong className="text-slate-900 dark:text-white">₹40,000/year</strong> (or{' '}
              <strong className="text-slate-900 dark:text-white">₹50,000/year for Senior Citizens</strong>).
              Submit Form 15G or Form 15H if your annual income falls below the taxable limit.
            </p>
          </div>
        </div>
      </div>

      {/* Milestone Progression Breakdown Table */}
      {results.yearlyBreakdown.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-blue-500" />
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Yearly Growth & Interest Accumulation Schedule
              </h4>
            </div>
            <span className="text-xs font-mono font-bold text-slate-500">
              {results.yearlyBreakdown.length} {results.yearlyBreakdown.length === 1 ? 'Year' : 'Years'} Total
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                  <th className="py-2 px-3">Timeline</th>
                  <th className="py-2 px-3 text-right">Cumulative Principal</th>
                  <th className="py-2 px-3 text-right">Interest Earned</th>
                  <th className="py-2 px-3 text-right">Maturity Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
                {results.yearlyBreakdown.map((row) => (
                  <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3 font-sans font-bold text-slate-800 dark:text-slate-200">
                      End of Year {row.year}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300">
                      ₹{formatIndianNumber(row.principal)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-emerald-600 dark:text-emerald-400 font-bold">
                      +₹{formatIndianNumber(row.interest)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-900 dark:text-white font-bold">
                      ₹{formatIndianNumber(row.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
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
    </div>
  );
};
