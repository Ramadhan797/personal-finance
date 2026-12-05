import type { Draft } from './finance.ts';
export interface PlanRecord {
  id: string;
  created_at: number;
  updated_at: number;
  archived: number;
}
export interface Goal extends PlanRecord {
  name: string;
  target: number;
  due: string | null;
  description: string;
  icon: string;
  color: string;
  priority: 'low' | 'normal' | 'high';
  wallet_id: string | null;
}
export interface Allocation {
  id: string;
  goal_id: string;
  wallet_id: string;
  delta: number;
  created_at: number;
}
export interface Obligation extends PlanRecord {
  kind: 'debt' | 'receivable';
  title: string;
  party: string;
  principal: number;
  opened: string;
  due: string | null;
  notes: string;
  installment: number;
  wallet_id: string | null;
}
export interface Payment extends PlanRecord {
  obligation_id: string;
  wallet_id: string;
  paid: string;
  principal: number;
  interest: number;
  fee: number;
  entry_id: string | null;
}
export type SavingsCommand =
  | { type: 'goal'; value: Draft<Goal>; expectedUpdatedAt?: number }
  | { type: 'allocation'; value: Omit<Allocation, 'created_at'> }
  | { type: 'goal-status'; id: string; archived: boolean; expectedUpdatedAt: number };

export type PaymentDraft = Omit<Draft<Payment>, 'entry_id'> & { category_id: string | null };
export type DebtCommand =
  | {
      type: 'obligation';
      value: Draft<Obligation>;
      confirmWallet: boolean;
      expectedUpdatedAt?: number;
    }
  | { type: 'obligation-status'; id: string; archived: boolean; expectedUpdatedAt: number }
  | { type: 'payment'; value: PaymentDraft; expectedUpdatedAt?: number }
  | { type: 'payment-void'; id: string; expectedUpdatedAt: number };
