const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** ₹ with Indian digit grouping: 120000 -> "₹1,20,000". */
export const formatInr = (n: number) => `₹${inr.format(n)}`;

/** 0.05 -> "5.0%". */
export const formatPercent = (rate: number) => `${(rate * 100).toFixed(1)}%`;
