import { useState } from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { Page, Field, Feedback, Button, back, ui, useAction } from '../components/controls';
import { parseRupiah } from '../utils/rupiah';
import { dateKey } from '../utils/jakarta';
export default function Review() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    { book, today, save } = useHome(),
    e = book.occurrences.find((e) => e.id === id),
    r = book.schedule_rules.find((r) => r.id === e?.rule_id);
  const [expected] = useState(e?.updated_at),
    [day, setDay] = useState(dateKey(today)),
    [n, setN] = useState(String(r?.amount ?? '')),
    [i, setI] = useState(String(r?.interest ?? 0)),
    [f, setF] = useState(String(r?.fee ?? 0));
  const a = useAction();
  if (!r || !e || expected === undefined || ['recorded', 'cancelled'].includes(e.status))
    return (
      <Page title="Tinjau kejadian">
        <Text style={ui.text}>Kejadian sudah diproses atau tidak tersedia.</Text>
      </Page>
    );
  const submit = (action: 'skip' | 'confirm') =>
    a.run(async () => {
      const amount = parseRupiah(n),
        interest = parseRupiah(i),
        fee = parseRupiah(f);
      if (action === 'confirm' && (amount === null || interest === null || fee === null))
        throw new Error('Periksa nominal aktual.');
      await save({
        type: 'occurrence',
        id,
        expected,
        action,
        amount: amount ?? 0,
        interest: interest ?? 0,
        fee: fee ?? 0,
        actual: day,
      });
      back();
    });
  return (
    <Page title="Tinjau kejadian" subtitle={r.title + ' · Jatuh tempo ' + e.due}>
      <Text style={ui.muted}>
        {book.wallets.find((w) => w.id === r.wallet_id)?.name} ·{' '}
        {e.reason || 'Periksa realisasi sebelum mencatat.'}
      </Text>
      <Field label="Tanggal aktual" value={day} onChange={setDay} />
      <Field
        label={r.kind === 'installment' ? 'Pokok aktual (Rp)' : 'Nominal aktual (Rp)'}
        numeric
        value={n}
        onChange={setN}
      />
      {r.kind === 'installment' && (
        <>
          <Field label="Bunga aktual (Rp)" numeric value={i} onChange={setI} />
          <Field label="Biaya aktual (Rp)" numeric value={f} onChange={setF} />
        </>
      )}
      <Feedback message={a.error} />
      <Button
        primary
        label="Konfirmasi pencatatan"
        disabled={a.busy}
        onPress={() => submit('confirm')}
      />
      {e.status !== 'skipped' && (
        <Button label="Lewati kejadian ini" disabled={a.busy} onPress={() => submit('skip')} />
      )}
    </Page>
  );
}
