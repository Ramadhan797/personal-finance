import { useLocalSearchParams } from 'expo-router';
import { CategoryForm } from '../screens/CategoryForm';
export default function Screen() {
  const p = useLocalSearchParams<{ id?: string; kind?: string; wallet?: string }>();
  return <CategoryForm id={p.id} kind={p.kind === 'income' ? 'income' : 'expense'} />;
}
