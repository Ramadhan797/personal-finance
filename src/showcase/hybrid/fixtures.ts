// Buku contoh untuk showcase, tanpa penyimpanan atau koneksi ke buku produksi.
export const monthLabel = 'Desember 2026';
export const monthIncome = 22_700_000;
export const monthExpenses = 9_115_500;

export const wallets = [
  { name: 'BCA Utama', icon: 'bank', amount: 21_850_000 },
  { name: 'GoPay', icon: 'wallet', amount: 5_499_500 },
] as const;

export const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.amount, 0);

export const spending = [
  { short: 'Sen', label: 'Senin, 7 Des', amount: 164_000 },
  { short: 'Sel', label: 'Selasa, 8 Des', amount: 308_500 },
  { short: 'Rab', label: 'Rabu, 9 Des', amount: 221_000 },
  { short: 'Kam', label: 'Kamis, 10 Des', amount: 367_000 },
  { short: 'Jum', label: 'Jumat, 11 Des', amount: 486_500 },
  { short: 'Sab', label: 'Sabtu, 12 Des', amount: 274_000 },
  { short: 'Min', label: 'Minggu, 13 Des', amount: 198_000 },
] as const;

export const weekLabel = '7–13 Des';
export const chartMax = 500_000;

export const transactions = [
  { id: 'kopi', name: 'Toko Kopi Tuku', detail: '13 Des · Makanan & minuman', icon: 'cup', amount: -48_000 },
  { id: 'transport', name: 'Gojek', detail: '13 Des · Transportasi', icon: 'car', amount: -32_000 },
  { id: 'gaji', name: 'Gaji bulanan', detail: '12 Des · Penghasilan', icon: 'income', amount: 18_500_000 },
  { id: 'belanja', name: 'Pasar Santa', detail: '12 Des · Belanja harian', icon: 'bag', amount: -186_000 },
  { id: 'internet', name: 'Internet rumah', detail: '11 Des · Tagihan', icon: 'bill', amount: -415_000 },
  { id: 'makan', name: 'Nasi Kapau', detail: '10 Des · Makanan & minuman', icon: 'meal', amount: -67_000 },
] as const;
