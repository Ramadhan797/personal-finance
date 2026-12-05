import { useState } from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { Page, Button, Field, Pick, Feedback, back, ui, useAction } from '../components/controls';
import { useHome } from '../hooks/useHome';
import { intervals, latest } from '../domain/recurrence';
import { availableCategory } from '../domain/catalog';
import { dateKey } from '../utils/jakarta';
import { parseRupiah } from '../utils/rupiah';
import type { Terms, Frequency } from '../types/recurring';
import { outstanding } from '../domain/obligations';
export default function Form() {
  const { id, subscription } = useLocalSearchParams<{ id?: string; subscription?: string }>(),
    { book, save, today } = useHome(),
    s = book.schedules.find((s) => s.id === id),
    r = id ? latest(book, id) : undefined;
  const [key] = useState(() => id ?? randomUUID()),
    [expected] = useState(s?.updated_at),
    [title, setTitle] = useState(r?.title ?? ''),
    [type, setType] = useState<string>(
      r?.subscription || subscription ? 'subscription' : (r?.kind ?? 'expense'),
    ),
    [wallet, setWallet] = useState(r?.wallet_id ?? ''),
    [cat, setCat] = useState(r?.category_id ?? ''),
    [ob, setOb] = useState(r?.obligation_id ?? ''),
    [n, setN] = useState(String(r?.amount ?? '')),
    [interest, setInterest] = useState(String(r?.interest || '')),
    [fee, setFee] = useState(String(r?.fee || '')),
    [anchor, setAnchor] = useState(r?.anchor ?? dateKey(today)),
    [ends, setEnds] = useState(r?.ends ?? ''),
    [freq, setFreq] = useState<Frequency>(r?.frequency ?? 'month'),
    [step, setStep] = useState(String(r?.step ?? 1)),
    [lead, setLead] = useState(String(r?.lead ?? 0)),
    [auto, setAuto] = useState(!!r?.automatic),
    [notes, setNotes] = useState(r?.notes ?? '');
  const a = useAction(),
    install = type === 'installment',
    o = book.obligations.find((o) => o.id === ob);
  const kind: Terms['kind'] = install ? 'installment' : type === 'income' ? 'income' : 'expense';
  const catKind = kind === 'income' || (install && o?.kind === 'receivable') ? 'income' : 'expense';
  if (id && (!s || s.status !== 'active'))
    return (
      <Page title="Edit jadwal">
        <Text style={ui.text}>Aktifkan jadwal sebelum mengedit.</Text>
      </Page>
    );
  return (
    <Page
      title={id ? 'Edit jadwal' : 'Tambah jadwal'}
      subtitle={
        id
          ? 'Perubahan mulai berlaku besok (WIB). Kejadian lama mempertahankan rincian semula.'
          : undefined
      }
    >
      <Field label="Nama jadwal" value={title} onChange={setTitle} />
      <Pick
        label="Jenis jadwal"
        value={type}
        onChange={(v) => {
          setType(v);
          setCat('');
        }}
        options={[
          { value: 'expense', label: 'Pengeluaran' },
          { value: 'income', label: 'Pemasukan' },
          { value: 'subscription', label: 'Langganan' },
          { value: 'installment', label: 'Cicilan utang/piutang' },
        ]}
      />
      {install && (
        <Pick
          label="Kewajiban"
          value={ob}
          onChange={(v) => {
            setOb(v);
            setCat('');
          }}
          options={book.obligations
            .filter((o) => !o.archived && outstanding(book, o) > 0)
            .map((o) => ({ value: o.id, label: o.title }))}
        />
      )}
      <Field numeric label={install ? 'Pokok (Rp)' : 'Nominal (Rp)'} value={n} onChange={setN} />
      {install && (
        <>
          <Field numeric label="Bunga (Rp)" value={interest} onChange={setInterest} />
          <Field numeric label="Biaya (Rp)" value={fee} onChange={setFee} />
        </>
      )}
      <Pick
        label="Dompet"
        value={wallet}
        onChange={setWallet}
        options={book.wallets
          .filter((w) => !w.archived)
          .map((w) => ({ value: w.id, label: w.name }))}
      />
      {!install || parseRupiah(interest) || parseRupiah(fee) ? (
        <Pick
          label={install ? 'Kategori bunga dan biaya' : 'Kategori'}
          value={cat}
          onChange={setCat}
          options={book.categories
            .filter((c) => c.kind === catKind && availableCategory(c, book.categories))
            .map((c) => ({ value: c.id, label: c.name }))}
        />
      ) : null}
      <Field label="Mulai (YYYY-MM-DD)" value={anchor} onChange={setAnchor} />
      <Field label="Berakhir (opsional)" placeholder="YYYY-MM-DD" value={ends} onChange={setEnds} />
      <Pick
        label="Satuan pengulangan"
        value={freq}
        options={Object.entries(intervals).map(([value, label]) => ({ value, label }))}
        onChange={(v) => setFreq(v as Frequency)}
      />
      <Field numeric label="Ulangi setiap" value={step} onChange={setStep} />
      <Field
        numeric
        label="Ingatkan berapa hari sebelumnya"
        value={lead}
        onChange={setLead}
        placeholder="0, 1, 3, 7 atau lainnya"
      />
      <Pick
        label="Mode pencatatan"
        value={auto ? '1' : '0'}
        onChange={(v) => setAuto(v === '1')}
        options={[
          { value: '0', label: 'Konfirmasi manual' },
          { value: '1', label: 'Catat otomatis' },
        ]}
      />
      {auto && (
        <Text style={ui.muted}>
          Saat aplikasi dibuka, jatuh tempo hingga tujuh hari terakhir dicatat ke buku lokal.
          Pembayaran bank tetap Anda lakukan sendiri.
        </Text>
      )}
      <Field label="Catatan" value={notes} onChange={setNotes} />
      <Feedback message={a.error} />
      <Button
        primary
        label="Simpan jadwal"
        disabled={a.busy}
        onPress={() =>
          a.run(async () => {
            const amount = parseRupiah(n || (install ? '0' : '')),
              i = install ? parseRupiah(interest || '0') : 0,
              f = install ? parseRupiah(fee || '0') : 0;
            if (
              amount === null ||
              i === null ||
              f === null ||
              !/^\d+$/.test(step) ||
              !/^\d+$/.test(lead)
            )
              throw new Error('Periksa nominal, interval dan waktu pengingat.');
            await save({
              type: 'schedule',
              id: key,
              expected,
              terms: {
                title,
                kind,
                subscription: Number(type === 'subscription'),
                amount,
                interest: i,
                fee: f,
                wallet_id: wallet,
                category_id: !install || i || f ? cat : null,
                obligation_id: install ? ob : null,
                anchor,
                ends: ends || null,
                frequency: freq,
                step: Number(step),
                automatic: Number(auto),
                lead: Number(lead),
                notes,
              },
            });
            back();
          })
        }
      />
    </Page>
  );
}
