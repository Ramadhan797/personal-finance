import { useState } from 'react';
import { periods } from '../../fixtures';
import { InlineStatus, Pair, Screen } from '../../primitives';
import { SampleButtons, SampleGlassButtons, SamplePicker } from '../../samples';
import { NativeButtons, NativeGlassButtons, NativePicker } from '../../proposed';

export default function Controls() {
  const [period, setPeriod] = useState(0);
  const [action, setAction] = useState('');
  return (
    <Screen
      title="Kontrol"
      subtitle="Bandingkan hierarki tombol dan pilihan interval. Setiap percobaan hanya memperbarui contoh ini."
    >
      <Pair
        title="Tombol rutin"
        current={<SampleButtons onAction={setAction} />}
        proposed={<NativeButtons onAction={setAction} />}
        native="SwiftUI Button"
      />
      <Pair
        title="Liquid Glass"
        current={<SampleGlassButtons onAction={setAction} />}
        proposed={<NativeGlassButtons onAction={setAction} />}
        native="SwiftUI Glass dan Glass Prominent"
      />
      {!!action && <InlineStatus>Tindakan · {action}</InlineStatus>}
      <Pair
        title="Interval grafik"
        current={<SamplePicker value={period} onSelect={setPeriod} />}
        proposed={<NativePicker value={period} onSelect={setPeriod} />}
        native="SwiftUI Segmented Picker"
      />
      <InlineStatus>Terpilih · {periods[period]}</InlineStatus>
    </Screen>
  );
}
