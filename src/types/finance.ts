import type { Schedule, ScheduleRule, Occurrence, RecurringCommand } from './recurring.ts';
import type {
  Goal,
  Allocation,
  Obligation,
  Payment,
  DebtCommand,
  SavingsCommand,
} from './planning.ts';
import type { Budget, BudgetAlert, BudgetCommand, BudgetRule } from './budget.ts';
export type Kind = 'income' | 'expense';
export type Movement = Kind | 'transfer' | 'increase' | 'decrease';
export type WalletType = 'cash' | 'bank' | 'digital' | 'savings' | 'other';
interface RecordBase {
  id: string;
  created_at: number;
  updated_at: number;
  archived: number;
}
export interface Wallet extends RecordBase {
  name: string;
  type: WalletType;
  opening: number;
  icon: string;
  color: string;
}
export interface Category extends RecordBase {
  name: string;
  kind: Kind;
  parent_id: string | null;
  position: number;
  icon: string | null;
  color: string | null;
}
export interface Transaction extends RecordBase {
  kind: Movement;
  amount: number;
  title: string;
  occurred_at: number;
  notes: string;
  wallet_id: string;
  target_id: string | null;
  category_id: string | null;
}
export type Draft<T extends RecordBase> = Omit<T, keyof RecordBase> & { id: string };
export interface Book {
  schedules: Schedule[];
  schedule_rules: ScheduleRule[];
  occurrences: Occurrence[];
  goals: Goal[];
  allocations: Allocation[];
  obligations: Obligation[];
  payments: Payment[];
  budgets: Budget[];
  budget_rules: BudgetRule[];
  budget_alerts: BudgetAlert[];
  wallets: Wallet[];
  categories: Category[];
  entries: Transaction[];
  onboarded: boolean;
  revision: number;
}
export type Command =
  | RecurringCommand
  | BudgetCommand
  | DebtCommand
  | SavingsCommand
  | {
      type: 'wallet';
      value: Draft<Wallet>;
      edit: boolean;
      expectedUpdatedAt?: number;
      onboard?: boolean;
    }
  | { type: 'category'; value: Draft<Category>; edit: boolean; expectedUpdatedAt?: number }
  | { type: 'transaction'; value: Draft<Transaction>; edit: boolean; expectedUpdatedAt?: number }
  | { type: 'archive'; table: 'wallets' | 'categories' | 'entries'; id: string; archived: boolean }
  | { type: 'move'; id: string; step: 1 | -1 };
export interface Entry {
  id: string;
  kind: Movement;
  amount: number;
  title: string;
  occurredAt: number;
  categoryId: string;
  category: string;
  wallet: string;
  walletId?: string;
  targetId?: string | null;
}
