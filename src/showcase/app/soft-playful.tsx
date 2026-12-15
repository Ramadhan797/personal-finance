import { Stack } from 'expo-router';
import { SoftPlayfulHome } from '../soft-playful/home';

export default function SoftPlayfulRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'Financuy — Soft Playful Fintech' }} />
      <SoftPlayfulHome />
    </>
  );
}
