import { useLocalSearchParams } from 'expo-router';
import { History } from '../screens/History';
export default function Screen() {
  const p = useLocalSearchParams<{ id?: string; kind?: string; wallet?: string }>();
  return <History wallet={p.wallet} />;
}
