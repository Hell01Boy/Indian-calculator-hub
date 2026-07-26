// Indian Numbering and Currency Formatters

/**
 * Formats a number according to the Indian Numbering System (e.g., 25,00,000)
 */
export const formatIndianNumber = (num: number): string => {
  if (isNaN(num) || !isFinite(num)) return '0';
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(num));
};

/**
 * Formats a number with Indian Rupee symbol (₹ 25,00,000)
 */
export const formatINR = (amount: number): string => {
  if (isNaN(amount) || !isFinite(amount)) return '₹ 0';
  const formatted = formatIndianNumber(amount);
  return `₹ ${formatted}`;
};

/**
 * Converts a large INR amount into human-readable Indian terms (e.g. 25 Lakhs, 1.5 Crores)
 */
export const formatIndianWords = (amount: number): string => {
  if (isNaN(amount) || amount <= 0) return '₹ 0';
  if (amount >= 10000000) {
    const crores = (amount / 10000000).toFixed(2);
    return `₹ ${crores.replace(/\.00$/, '')} Cr`;
  }
  if (amount >= 100000) {
    const lakhs = (amount / 100000).toFixed(2);
    return `₹ ${lakhs.replace(/\.00$/, '')} Lakhs`;
  }
  if (amount >= 1000) {
    const thousands = (amount / 1000).toFixed(1);
    return `₹ ${thousands.replace(/\.0$/, '')} K`;
  }
  return formatINR(amount);
};
