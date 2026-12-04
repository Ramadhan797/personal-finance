import { useLocalSearchParams } from 'expo-router';
import { TransactionDetail } from '../screens/TransactionDetail';
export default function Screen() {
  const p = useLocalSearchParams<{ id?: string; kind?: string; wallet?: string }>();
  return <TransactionDetail id={p.id ?? ''} />;
}
