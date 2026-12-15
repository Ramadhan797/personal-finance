import { useState } from 'react';
import { Text } from 'react-native';
import { Page, Button, Feedback, ui, useAction } from '../components/controls';
import { ScreenSection } from '../components/ScreenSection';
import { OccurrenceRow } from '../components/OccurrenceRow';
import { useHome } from '../hooks/useHome';
import { upcoming } from '../domain/scheduleView';
import { backlogSize } from '../domain/recurrence';
import { dateKey } from '../utils/jakarta';
export default function Bills() {
  const { book, today, save } = useHome(),
    day = dateKey(today),
    a = useAction(),
    [limit, setLimit] = useState(20);
  const items = upcoming(book, day, true),
    backlog = backlogSize(book, day);
  return (
    <Page
      title="Tagihan mendatang"
      subtitle="Pengeluaran, pemasukan dan cicilan yang perlu dipantau."
    >
      {backlog > 0 && (
        <ScreenSection title="Antrean jatuh tempo">
          <Text style={ui.muted}>
            {backlog} jatuh tempo menunggu pemrosesan. Buka kelompok berikutnya untuk memeriksa
            tunggakan.
          </Text>
          <Button
            primary
            label="Proses hingga 16 jatuh tempo"
            disabled={a.busy}
            onPress={() => a.run(() => save({ type: 'schedule-run' }))}
          />
        </ScreenSection>
      )}
      <Feedback message={a.error} />
      {!items.length && (
        <ScreenSection>
          <Text style={ui.muted}>Belum ada tagihan atau pemasukan terjadwal.</Text>
        </ScreenSection>
      )}
      {items.slice(0, limit).map((item) => (
        <OccurrenceRow item={item} key={item.id} link />
      ))}
      {items.length > limit && (
        <Button label="Tampilkan lebih banyak" onPress={() => setLimit(limit + 20)} />
      )}
    </Page>
  );
}
