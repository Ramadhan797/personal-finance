import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';

export async function reportFont() {
  const { localUri } = await Asset.fromModule(DMSans_400Regular).downloadAsync();
  if (!localUri) throw new Error('Font laporan tidak tersedia.');
  return new File(localUri).bytes();
}
