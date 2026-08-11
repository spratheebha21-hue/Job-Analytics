export const formatCurrency = (value: number): string => {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(1)}Cr`;
  }
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }
  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(0)}K`;
  }
  return `₹${value.toFixed(0)}`;
};

export const formatNumber = (value: number): string => {
  return value.toLocaleString('en-IN');
};

export const COLORS = [
  '#1976d2', '#388e3c', '#f57c00', '#d32f2f', '#7b1fa2',
  '#0097a7', '#689f38', '#fbc02d', '#e64a19', '#5d4037',
  '#455a64', '#c2185b', '#00796b', '#512da8', '#1565c0',
];
