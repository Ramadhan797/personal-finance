import { AppearanceSelector } from '../components/AppearanceSelector';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Page, ui } from '../components/controls';
import { Glyph } from '../components/Glyph';
import { PrimaryNavigation } from '../components/PrimaryNavigation';
import { ScreenSection } from '../components/ScreenSection';
import { colors, glass } from '../design/theme';
import { useHome } from '../hooks/useHome';

function Setting({
  label,
  detail,
  onPress,
}: {
  label: string;
  detail?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={detail}
      onPress={onPress}
      style={({ pressed }) => [styles.setting, pressed && styles.pressed]}
    >
      <View style={styles.copy}>
        <Text style={ui.buttonText}>{label}</Text>
        {detail && <Text style={ui.muted}>{detail}</Text>}
      </View>
      <Glyph name="chevron" size={16} color={colors.gold} />
    </Pressable>
  );
}

export default function Profile() {
  const { demo, beginRestore } = useHome();
  return (
    <Page
      title="Profil"
      subtitle={demo ? 'Mode demo · sementara' : 'Mode lokal · tersimpan di perangkat'}
      footer={<PrimaryNavigation selected="profile" />}
    >
      <AppearanceSelector />
      <ScreenSection title="Keamanan">
        <Setting
          label="Keamanan PIN"
          detail="PIN, Face ID, dan penguncian"
          onPress={() => router.push('/pin')}
        />
      </ScreenSection>
      <ScreenSection title="Cadangan dan pemulihan">
        <Setting
          label="Cadangan terenkripsi"
          detail="Simpan salinan buku dengan frasa sandi"
          onPress={() => router.push('/cadangan')}
        />
        {!demo && (
          <Setting
            label="Pulihkan cadangan"
            detail="Tinjau salinan sebelum mengganti buku"
            onPress={beginRestore}
          />
        )}
      </ScreenSection>
      {!demo && (
        <ScreenSection title="Laporan">
          <Setting label="Ekspor laporan CSV" onPress={() => router.push('/csv')} />
          <Setting label="Ekspor laporan PDF" onPress={() => router.push('/pdf')} />
        </ScreenSection>
      )}
      <ScreenSection title="Pengelolaan buku">
        <Setting label="Kelola kategori" onPress={() => router.push('/kategori')} />
        <Setting label="Kelola dompet" onPress={() => router.push('/dompet')} />
        <Setting label="Riwayat transaksi" onPress={() => router.push('/riwayat')} />
        <Setting
          label="Transfer antar-dompet"
          onPress={() => router.push({ pathname: '/transaksi', params: { kind: 'transfer' } })}
        />
      </ScreenSection>
    </Page>
  );
}

const styles = StyleSheet.create({
  setting: {
    minHeight: glass.target,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: colors.canvas,
  },
  copy: { flex: 1, gap: 3 },
  pressed: { backgroundColor: colors.ring },
});
