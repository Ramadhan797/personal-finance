import { useLocalSearchParams } from 'expo-router';
import { WalletForm } from '../screens/WalletForm';
export default function Screen() {
  const p = useLocalSearchParams<{ id?: string; kind?: string; wallet?: string }>();
  return <WalletForm id={p.id} />;
}
