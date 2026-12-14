import { useState } from 'react';
import { transactions } from '../../fixtures';
import { InlineStatus, Pair, Screen } from '../../primitives';
import { SampleList } from '../../samples';
import { NativeList } from '../../proposed';
import { formatRupiah as rp } from '../../../utils/rupiah';

export default function Lists() {
  const [selected, select] = useState(0);
  return (
    <Screen
      title="Daftar transaksi"
      subtitle="Baris pengeluaran berkelompok dengan simbol kategori. Pilihan diselaraskan pada kedua contoh."
    >
      <Pair
        title="Transaksi terbaru"
        current={<SampleList value={selected} onSelect={select} />}
        proposed={<NativeList value={selected} onSelect={select} />}
        native="SwiftUI List + SF Symbols"
      />
      <InlineStatus>
        {transactions[selected].name + ' · ' + rp(-transactions[selected].amount)}
      </InlineStatus>
    </Screen>
  );
}
