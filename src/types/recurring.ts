export type Frequency = 'day' | 'week' | 'month' | 'year';
export interface Schedule {
  id: string;
  status: 'active' | 'paused' | 'archived';
  created_at: number;
  updated_at: number;
}
export interface Terms {
  title: string;
  kind: 'income' | 'expense' | 'installment';
  subscription: number;
  amount: number;
  interest: number;
  fee: number;
  wallet_id: string;
  category_id: string | null;
  obligation_id: string | null;
  anchor: string;
  ends: string | null;
  frequency: Frequency;
  step: number;
  automatic: number;
  lead: number;
  notes: string;
}
export interface ScheduleRule extends Terms {
  id: string;
  schedule_id: string;
  issued: number;
  effective: string;
  until: string | null;
  cursor: number;
}
export interface Occurrence {
  id: string;
  schedule_id: string;
  rule_id: string;
  due: string;
  status: 'pending' | 'review' | 'recorded' | 'skipped' | 'cancelled';
  recording: 'auto' | 'manual' | null;
  entry_id: string | null;
  payment_id: string | null;
  reason: string;
  updated_at: number;
}
export type RecurringCommand =
  | { type: 'schedule'; id: string; terms: Terms; expected?: number }
  | { type: 'schedule-status'; id: string; status: Schedule['status']; expected: number }
  | { type: 'schedule-run' }
  | {
      type: 'occurrence';
      id: string;
      expected: number;
      action: 'confirm' | 'skip';
      actual: string;
      amount: number;
      interest: number;
      fee: number;
    };
