import { Text, View } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { Page, Button, ui } from '../components/controls';
import { ScreenSection } from '../components/ScreenSection';
import { GoalCard } from '../components/GoalCard';
export default function Targets() {
  const { book } = useHome(),
    [arch, setArch] = useState(false),
    rows = book.goals.filter((g) => !!g.archived === arch);
  return (
    <Page title="Target tabungan">
      <View style={ui.wrap}>
        <Button primary label="Tambah target" onPress={() => router.push('/target-form')} />
        <Button
          label={arch ? 'Tampilkan target aktif' : 'Lihat arsip'}
          onPress={() => setArch(!arch)}
        />
      </View>
      {!rows.length && (
        <ScreenSection>
          <Text style={ui.muted}>{arch ? 'Arsip kosong.' : 'Belum ada target tabungan.'}</Text>
          {!arch && <Text style={ui.muted}>Buat target untuk memantau alokasi tabungan.</Text>}
        </ScreenSection>
      )}
      {rows.map((g) => (
        <View key={g.id} style={{ gap: 4 }}>
          <GoalCard goal={g} />
          <Button
            label={'Detail ' + g.name}
            onPress={() => router.push({ pathname: '/target-detail', params: { id: g.id } })}
          />
        </View>
      ))}
    </Page>
  );
}
