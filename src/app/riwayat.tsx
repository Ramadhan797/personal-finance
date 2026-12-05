import { useLocalSearchParams } from 'expo-router';
import { History } from '../screens/History';
export default function Screen() {
  const p = useLocalSearchParams<{
    from?: string;
    to?: string;
    category?: string;
    kind?: string;
    wallet?: string;
  }>();
  return <History initial={p} />;
}
