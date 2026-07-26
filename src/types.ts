export type CalculatorCategory = 'all' | 'financial' | 'tax' | 'investment' | 'utility';

export interface CalculatorInfo {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  category: 'financial' | 'tax' | 'investment' | 'utility';
  iconName: string;
  badge: string;
  tags: string[];
  color: {
    bg: string;
    text: string;
    border: string;
    bottomBorder: string;
    badgeBg: string;
    badgeText: string;
    actionText: string;
    gradient: string;
  };
  formulaPreview: string;
  sampleInputs: { label: string; placeholder: string; unit: string }[];
}

export type ViewState = 'home' | 'calculator-detail' | 'about';

export interface CalculationHistoryItem {
  id: string;
  calculatorId: string;
  calculatorTitle: string;
  summaryText: string;
  resultValue: string;
  timestamp: string;
}
