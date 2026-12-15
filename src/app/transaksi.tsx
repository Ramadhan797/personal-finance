import { useLocalSearchParams } from 'expo-router';
import { TransactionForm } from '../screens/TransactionForm';
export default function Screen() {
  const p = useLocalSearchParams<{ id?: string; kind?: string; wallet?: string }>();
  const initialKind = p.kind === 'income' || p.kind === 'transfer' ? p.kind : 'expense';
  return <TransactionForm id={p.id} initialKind={initialKind} />;
}
