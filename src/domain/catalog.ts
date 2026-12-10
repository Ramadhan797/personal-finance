import type { Book, Category, Kind, Movement, WalletType } from '../types/finance.ts';

export const movementLabels: Record<Movement, string> = {
  expense: 'Pengeluaran',
  income: 'Pemasukan',
  transfer: 'Transfer',
  increase: 'Koreksi tambah',
  decrease: 'Koreksi kurang',
};
export const walletTypes: Record<WalletType, string> = {
  cash: 'Tunai',
  bank: 'Rekening bank',
  digital: 'Uang elektronik',
  savings: 'Tabungan',
  other: 'Lainnya',
};
export const palette = ['#E3B53C', '#00C2CB', '#A858EE', '#E3823C', '#85DBBC', '#E885A3'];
export const icons = ['◈', '●', '★', '♥', '✦', '▣', '◆', '☕'];
const defaults: Record<Kind, string[]> = {
  expense: [
    'Makanan',
    'Minuman',
    'Bensin',
    'Parkir',
    'Transportasi',
    'Nongkrong',
    'Belanja',
    'Kebutuhan Harian',
    'Pendidikan',
    'Kesehatan',
    'Hiburan',
    'Internet dan Pulsa',
    'Tagihan',
    'Langganan',
    'Perawatan Kendaraan',
    'Perawatan Pribadi',
    'Keluarga',
    'Donasi',
    'Lainnya',
  ],
  income: ['Gaji', 'Freelance', 'Bisnis', 'Bonus', 'Hadiah', 'Pendapatan Lainnya'],
};
export const nameKey = (value: string) =>
  value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('id-ID');
export function seedCategories(existing: Category[], now: number): Category[] {
  const result: Category[] = [];
  for (const kind of ['income', 'expense'] as const) {
    defaults[kind].forEach((name, position) => {
      if (
        existing.some(
          (c) => c.kind === kind && c.parent_id === null && nameKey(c.name) === nameKey(name),
        )
      )
        return;
      let id = 'awal-' + kind + '-' + position;
      while (existing.some((c) => c.id === id)) id += '-';
      result.push({
        id,
        name,
        kind,
        parent_id: null,
        position,
        icon: icons[position % icons.length],
        color: palette[position % palette.length],
        archived: 0,
        created_at: now,
        updated_at: now,
      });
    });
  }
  return result;
}
export function freshBook(): Book {
  return {
    schedules: [],
    schedule_rules: [],
    occurrences: [],
    goals: [],
    allocations: [],
    obligations: [],
    payments: [],
    budgets: [],
    budget_rules: [],
    budget_alerts: [],
    wallets: [],
    entries: [],
    categories: seedCategories([], Date.now()),
    revision: 0,
    onboarded: false,
  };
}
type CategoryAvailability = Pick<Category, 'id' | 'parent_id' | 'archived'>;
export function availableCategory(
  category: CategoryAvailability,
  categories: readonly CategoryAvailability[],
): boolean {
  let cursor: CategoryAvailability | undefined = category;
  const visited = new Set<string>();
  while (cursor) {
    if (cursor.archived || visited.has(cursor.id)) return false;
    visited.add(cursor.id);
    if (!cursor.parent_id) return true;
    cursor = categories.find((c) => c.id === cursor?.parent_id);
  }
  return false;
}
export function orderedCategories(categories: Category[]) {
  return [...categories].sort(
    (a, b) =>
      a.position - b.position || a.name.localeCompare(b.name, 'id') || a.id.localeCompare(b.id),
  );
}
