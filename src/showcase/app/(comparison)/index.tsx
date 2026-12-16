import { Link } from 'expo-router';
import { useState } from 'react';
import { Platform, Text } from 'react-native';
import { trend } from '../../fixtures';
import { common, InlineStatus, Pair, Screen } from '../../primitives';
import { CurrentDock, SampleBalance, SampleBars } from '../../samples';
import { NativeBalance, NativeChart } from '../../proposed';
import { formatRupiah as rp } from '../../../utils/rupiah';

export default function Index() {
  const [day, setDay] = useState(4);
  return (
    <Screen
      title="Showcase komponen"
      subtitle="Perbandingan Apple Glass 3.2 dengan usulan native. Semua nominal memakai buku sintetis yang sama."
    >
      <Link href="/hybrid-premium" style={common.text}>
        Financuy — Hybrid Premium Fintech
      </Link>
      <Link href="/violet-foundation" style={common.text}>Violet Fintech V2.0</Link>
      <Link href="/violet-home" style={common.text}>Beranda Violet Fintech</Link>
      <Link href="/soft-playful" style={common.text}>Financuy — Soft Playful Fintech</Link>
      <Link href="/r3-home" style={common.text}>Financuy R3 · Beranda</Link>
      <Link href="/r3-statistics" style={common.text}>Financuy R3 · Statistik</Link>
      <Link href="/diagnostics">Buka diagnostik visual · 390 × 844</Link>
      <Pair
        title="Saldo dan tipografi"
        current={<SampleBalance />}
        proposed={<NativeBalance />}
        native="GlassView + teks SwiftUI"
      />
      <Pair
        title="Tren pengeluaran"
        current={<SampleBars value={day} onSelect={setDay} />}
        proposed={<NativeChart value={day} onSelect={setDay} />}
        native="Swift Charts"
      />
      <InlineStatus>{trend[day].label + ' · ' + rp(trend[day].amount)}</InlineStatus>
      <Pair
        title="Navigasi"
        current={<CurrentDock />}
        proposed={
          <Text style={common.detail}>
            {Platform.OS === 'ios'
              ? 'Coba empat tab di bawah. NativeTabs memakai material navigasi sistem.'
              : 'Coba empat tab di bawah. Dock web mensimulasikan susunan NativeTabs.'}
          </Text>
        }
        native="Expo Router NativeTabs"
      />
      <Text style={common.detail}>
        {Platform.OS === 'ios'
          ? 'Kontrol native ini masih menunggu verifikasi di iPhone fisik.'
          : 'Efek Glass, picker, dan sheet di sini merupakan simulasi Chromium. Label iOS mengacu pada implementasi yang belum diuji di iPhone fisik.'}
      </Text>
    </Screen>
  );
}
