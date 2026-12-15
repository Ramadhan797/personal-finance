export const cashFlow = [
  { month: 'Jul', income: 12_300_000, expense: 7_000_000 },
  { month: 'Agu', income: 17_300_000, expense: 8_100_000 },
  { month: 'Sep', income: 15_650_000, expense: 8_100_000 },
  { month: 'Okt', income: 20_000_000, expense: 8_600_000 },
  { month: 'Nov', income: 16_000_000, expense: 9_550_000 },
  { month: 'Des', income: 22_700_000, expense: 9_115_500 },
] as const;

export const currentMonth = cashFlow[cashFlow.length - 1];
export const activities = [
  { name: 'Makan siang', time: 'Hari ini, 12:30', amount: -45_000 },
  { name: 'Gaji', time: 'Kemarin, 08:00', amount: 7_500_000 },
] as const;

export const spending = [
  { label: 'Makanan', value: 3_828_510 },
  { label: 'Transportasi', value: 1_640_790 },
  { label: 'Belanja', value: 1_458_480 },
  { label: 'Lainnya', value: 2_187_720 },
] as const;
