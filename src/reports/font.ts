import { Asset } from 'expo-asset';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';

export async function reportFont() {
  const { localUri, uri } = await Asset.fromModule(DMSans_400Regular).downloadAsync();
  const response = await fetch(localUri ?? uri);
  if (!response.ok) throw new Error('Font laporan tidak tersedia.');
  return new Uint8Array(await response.arrayBuffer());
}
