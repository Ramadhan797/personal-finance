import { router } from 'expo-router';
import { Button } from './controls';
import { DAY, dateKey } from '../domain/analytics';
import type { BudgetPeriod } from '../domain/budgets';
export function BudgetTransactions({ period }: { period: BudgetPeriod }) {
  return (
    <Button
      label="Transaksi periode ini"
      onPress={() =>
        router.push({
          pathname: '/riwayat',
          params: {
            from: dateKey(period.start),
            to: dateKey(period.end - DAY),
            wallet: period.rule.wallet_id ?? '',
            category: period.rule.category_id ?? '',
            kind: 'expense',
            tree: '1',
          },
        })
      }
    />
  );
}
