export const balance = 27349500;
export const income = 22700000;
export const expenses = 9115500;
export const periods = ['Harian', 'Mingguan', 'Bulanan'] as const;
export const wallets = ['BCA Harian', 'Tunai'] as const;
export type WalletChoice = (typeof wallets)[number];

export const transactions = [
  { name: 'Kopi susu', category: 'Minuman', amount: 28000, icon: 'cup', sf: 'cup.and.saucer' },
  { name: 'Perjalanan kerja', category: 'Transportasi', amount: 19000, icon: 'car', sf: 'car' },
  { name: 'Makan siang', category: 'Makanan', amount: 35500, icon: 'meal', sf: 'fork.knife' },
] as const;

export const trend = [
  { label: 'Sen', amount: 0 },
  { label: 'Sel', amount: 19000 },
  { label: 'Rab', amount: 28000 },
  { label: 'Kam', amount: 35500 },
  { label: 'Jum', amount: 89500 },
  { label: 'Sab', amount: 41800 },
  { label: 'Min', amount: 0 },
] as const;
