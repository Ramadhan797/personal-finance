export interface LocalFinancialAssistant {
  readonly execution: 'on-device';
  isAvailable(): Promise<boolean>;
  suggestTransaction(text: string): Promise<{
    title: string;
    amount: number | null;
    kind: 'income' | 'expense' | null;
    categoryId: string | null;
  }>;
}
