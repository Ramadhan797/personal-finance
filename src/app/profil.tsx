import { router } from 'expo-router';
import { Text } from 'react-native';
import { Page, Button, ui } from '../components/controls';
import { useHome } from '../hooks/useHome';
export default function Profile() {
  const { demo, beginRestore } = useHome();
  return (
    <Page title="Profil">
      <Text style={ui.muted}>
        {demo ? 'Mode demo · sementara' : 'Mode lokal · tersimpan di perangkat'} · Bahasa Indonesia
        · Rupiah · WIB
      </Text>
      <Button label="Keamanan PIN" onPress={() => router.push('/pin')} />
      <Button label="Cadangan terenkripsi" onPress={() => router.push('/cadangan')} />
      {!demo && <Button label="Ekspor laporan CSV" onPress={() => router.push('/csv')} />}
      {!demo && <Button label="Ekspor laporan PDF" onPress={() => router.push('/pdf')} />}
      {!demo && <Button label="Pulihkan cadangan" onPress={beginRestore} />}
      <Button label="Kelola kategori" onPress={() => router.push('/kategori')} />
      <Button label="Kelola dompet" onPress={() => router.push('/dompet')} />
      <Button label="Riwayat transaksi" onPress={() => router.push('/riwayat')} />
      <Button
        label="Transfer antar-dompet"
        onPress={() => router.push({ pathname: '/transaksi', params: { kind: 'transfer' } })}
      />
    </Page>
  );
}
