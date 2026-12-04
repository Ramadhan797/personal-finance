import { useLocalSearchParams } from 'expo-router';
import { TransactionForm } from '../screens/TransactionForm';
export default function Screen() {
  const p = useLocalSearchParams<{ id?: string; kind?: string; wallet?: string }>();
  return <TransactionForm id={p.id} transfer={p.kind === 'transfer'} />;
}
