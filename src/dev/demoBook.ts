import { freshBook, palette } from '../domain/catalog';
import { homeFixture } from './homeFixture';
import type { Wallet } from '../types/finance';
// Pembukaan eksplisit hanya melalui EXPO_PUBLIC_MODE_DEMO pada build pengembangan.
export function demoBook() {
  const book = freshBook(),
    now = Date.now();
  const wallet: Wallet = {
    id: 'contoh',
    name: 'Dompet contoh',
    opening: 0,
    type: 'cash',
    color: palette[0],
    icon: '◈',
    created_at: now,
    updated_at: now,
    archived: 0,
  };
  book.wallets = [wallet];
  book.onboarded = true;
  book.entries = homeFixture.map((e) => {
    const name = e.category === 'Kuliner' ? 'Makanan' : e.category;
    const category = book.categories.find((c) => c.name === name)!;
    return {
      id: e.id,
      kind: e.kind,
      amount: e.amount,
      title: e.title,
      category_id: category.id,
      wallet_id: wallet.id,
      target_id: null,
      notes: '',
      occurred_at: e.occurredAt,
      created_at: now,
      updated_at: now,
      archived: 0,
    };
  });
  return book;
}
