export type Kind = 'income' | 'expense';
export interface Entry {
  id: string;
  kind: Kind;
  amount: number;
  title: string;
  occurredAt: number;
  categoryId: string;
  category: string;
  wallet: string;
}
