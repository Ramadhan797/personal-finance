export type Cadence = 'day' | 'week' | 'month' | 'year' | 'custom';
export interface Budget {
  id: string;
  name: string;
  archived: number;
  updated_at: number;
}
export interface BudgetRule {
  id: string;
  budget_id: string;
  start: number;
  until: number | null;
  cadence: Cadence;
  days: number;
  amount: number;
  category_id: string | null;
  wallet_id: string | null;
  renew: number;
  warnings: number;
}
export interface BudgetAlert {
  id: string;
  budget_id: string;
  start: number;
  threshold: number;
}
export interface BudgetInput {
  id: string;
  name: string;
  cadence: Cadence;
  from: string;
  to: string;
  amount: number;
  category_id: string | null;
  wallet_id: string | null;
  renew: boolean;
  warnings: number;
}
export type BudgetCommand =
  | { type: 'budget'; value: BudgetInput; expectedUpdatedAt?: number }
  | { type: 'budget-archive'; id: string; archived: boolean; expectedUpdatedAt: number }
  | { type: 'budget-alerts' };
