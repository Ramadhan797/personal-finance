import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Keyboard, Text } from 'react-native';
import { Button, Feedback, Field, Page, Pick, ui } from '../components/controls';
import { MetricRows, ScreenSection } from '../components/ScreenSection';
import type { overview } from '../domain/summary';
import { planNames, requestPlan, type Plan, type Scenario } from '../services/ai/planning';
import type { Book } from '../types/finance';
import { parseRupiah } from '../utils/rupiah';

const options = Object.entries(planNames).map(([value, label]) => ({ value, label }));
type Kind = keyof typeof planNames;

export function AssistantPlanning({
  book,
  summary,
  session,
  close,
}: {
  book: Readonly<Book>;
  summary: ReturnType<typeof overview>;
  session: AbortSignal;
  close: () => void;
}) {
  const [kind, setKind] = useState<Kind>('daily');
  const [days, setDays] = useState('7');
  const [months, setMonths] = useState('3');
  const [amount, setAmount] = useState('');
  const [id, setId] = useState('');
  const [until, setUntil] = useState('');
  const [plan, setPlan] = useState<Plan | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const job = useRef<AbortController | null>(null);
  useFocusEffect(useCallback(() => () => job.current?.abort(), []));

  function clear() {
    job.current?.abort();
    job.current = null;
    setBusy(false);
    setPlan(null);
    setMessage('');
  }
  function edit(set: (v: string) => void, value: string) {
    clear();
    set(value);
  }
  function scenario(): Scenario {
    const price = parseRupiah(amount) ?? NaN;
    const count = /^\d{1,2}$/.test(days) ? Number(days) : NaN;
    switch (kind) {
      case 'debt':
        return { kind, debtId: id, monthly: price };
      case 'savings':
        return { kind, goalId: id, until: until.trim() };
      case 'emergency':
        return {
          kind,
          months: /^\d{1,2}$/.test(months) ? Number(months) : NaN,
          monthlyCost: amount.trim() ? price : null,
        };
      case 'purchase':
        return { kind, days: count, price };
      default:
        return { kind, days: count };
    }
  }
  async function simulate() {
    if (job.current || session.aborted) return;
    const request = new AbortController();
    job.current = request;
    setBusy(true);
    setPlan(null);
    setMessage('');
    Keyboard.dismiss();
    try {
      const result = await requestPlan(
        book,
        summary,
        scenario(),
        Date.now(),
        session,
        request.signal,
      );
      if (!request.signal.aborted && !session.aborted) setPlan(result);
    } catch (error) {
      if (!request.signal.aborted && !session.aborted)
        setMessage(error instanceof Error ? error.message : 'Simulasi belum dapat dihitung.');
    } finally {
      if (job.current === request) {
        job.current = null;
        if (!session.aborted) setBusy(false);
      }
    }
  }
  const goals = book.goals.filter((g) => !g.archived).map((g) => ({ value: g.id, label: g.name }));
  const debts = book.obligations
    .filter((o) => o.kind === 'debt' && !o.archived)
    .map((o) => ({ value: o.id, label: o.title + ' · ' + o.party }));
  return (
    <Page
      title="Simulasi keuangan"
      onBack={close}
      subtitle="Ubah asumsi untuk melihat dampaknya pada keuangan Anda. Skenario hanya berlaku selama sesi ini."
    >
      <ScreenSection title="Atur skenario">
        <Pick
          label="Jenis simulasi"
          options={options}
          value={kind}
          onChange={(value) => {
            clear();
            setKind(value as Kind);
            setAmount('');
            setId('');
            setUntil('');
          }}
        />
        {['daily', 'cash', 'purchase', 'bills'].includes(kind) && (
          <Field
            numeric
            label="Jumlah hari termasuk hari ini (1–92)"
            value={days}
            onChange={(value) => edit(setDays, value)}
          />
        )}
        {kind === 'savings' && (
          <>
            <Pick
              label="Target aktif"
              options={goals}
              value={id}
              onChange={(value) => {
                clear();
                setId(value);
                setUntil(book.goals.find((g) => g.id === value)?.due ?? '');
              }}
            />
            {!goals.length && (
              <Text style={ui.muted}>Belum ada target tabungan aktif di buku ini.</Text>
            )}
            <Field
              label="Tanggal target simulasi (WIB)"
              placeholder="YYYY-MM-DD"
              value={until}
              onChange={(value) => edit(setUntil, value)}
            />
          </>
        )}
        {kind === 'debt' && (
          <>
            <Pick
              label="Utang yang disimulasikan"
              options={debts}
              value={id}
              onChange={(value) => edit(setId, value)}
            />
            {!debts.length && <Text style={ui.muted}>Belum ada utang aktif di buku ini.</Text>}
            <Field
              numeric
              inputMode="numeric"
              label="Pembayaran pokok per bulan (Rp)"
              value={amount}
              onChange={(value) => edit(setAmount, value)}
            />
          </>
        )}
        {kind === 'purchase' && (
          <Field
            numeric
            inputMode="numeric"
            label="Harga pembelian (Rp)"
            value={amount}
            onChange={(value) => edit(setAmount, value)}
          />
        )}
        {kind === 'emergency' && (
          <>
            <Field
              numeric
              inputMode="numeric"
              label="Lama perlindungan (1–60 bulan)"
              value={months}
              onChange={(value) => edit(setMonths, value)}
            />
            <Field
              numeric
              inputMode="numeric"
              label="Biaya hidup per bulan (Rp)"
              value={amount}
              onChange={(value) => edit(setAmount, value)}
            />
            <Text style={ui.muted}>
              Kosongkan untuk memakai pengeluaran tercatat bulan kalender sebelumnya.
            </Text>
          </>
        )}
        <Button
          primary
          disabled={busy}
          label={busy ? 'Menghitung…' : 'Hitung simulasi'}
          onPress={simulate}
        />
        {busy && <Button label="Batalkan simulasi" onPress={clear} />}
        <Feedback message={message} />
      </ScreenSection>
      {plan && (
        <ScreenSection title="Hasil simulasi" accessibilityLiveRegion="polite">
          <Text style={ui.label}>{plan.horizon}</Text>
          <MetricRows rows={plan.rows} />
          <Text style={ui.label}>Asumsi perhitungan</Text>
          <Text style={ui.text}>{plan.assumptions}</Text>
        </ScreenSection>
      )}
    </Page>
  );
}
