import { useState } from 'react';
import { InlineStatus, Pair, Screen } from '../../primitives';
import { SampleField, SampleMenu, SampleSheet } from '../../samples';
import { NativeField, NativeMenu, NativeSheet } from '../../proposed';
import type { WalletChoice } from '../../fixtures';

export default function Form() {
  const [note, setNote] = useState('');
  const [wallet, setWallet] = useState<WalletChoice>('BCA Harian');
  const [currentSheet, setCurrentSheet] = useState(false);
  const [proposedSheet, setProposedSheet] = useState(false);
  const field = { note, setNote };
  const menu = { wallet, setWallet };
  return (
    <Screen
      title="Formulir"
      subtitle="Coba isi catatan, ganti dompet, dan buka rincian. Data hanya hidup selama contoh terbuka."
    >
      <Pair
        title="Catatan"
        current={<SampleField {...field} />}
        proposed={<NativeField {...field} />}
        native="SwiftUI TextField"
      />
      <Pair
        title="Pilih dompet"
        current={<SampleMenu {...menu} />}
        proposed={<NativeMenu {...menu} />}
        native="SwiftUI Menu"
      />
      <InlineStatus>{wallet + (note ? ' · ' + note : '')}</InlineStatus>
      <Pair
        title="Lembar rincian"
        current={<SampleSheet open={currentSheet} setOpen={setCurrentSheet} />}
        proposed={<NativeSheet open={proposedSheet} setOpen={setProposedSheet} />}
        native="SwiftUI BottomSheet"
      />
    </Screen>
  );
}
