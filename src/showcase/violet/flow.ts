// Same seven intervals in December for both series. Values are synthetic Rupiah.
const income = [2_100_000, 2_350_000, 3_100_000, 2_425_000, 2_150_000, 5_950_000, 4_625_000];
const expense = [780_000, 1_450_000, 1_050_000, 1_210_000, 1_850_000, 1_465_500, 1_310_000];

export const monthlyFlow = [
  { label: 'Pemasukan', values: income, total: income.reduce((sum, amount) => sum + amount, 0) },
  { label: 'Pengeluaran', values: expense, total: expense.reduce((sum, amount) => sum + amount, 0) },
] as const;

export function sparkline(values: readonly number[]) {
  const low = Math.min(...values);
  const high = Math.max(...values);
  const points = values.map((amount, index) => ({
    x: 2 + index * 66 / (values.length - 1),
    y: high === low ? 16 : 28 - (amount - low) / (high - low) * 25,
  }));
  return points.map(({ x, y }, index) => {
    if (index === 0) return `M${x} ${y}`;
    const previous = points[index - 1];
    const middle = (previous.x + x) / 2;
    return `C${middle} ${previous.y} ${middle} ${y} ${x} ${y}`;
  }).join(' ');
}
