import { ThemedInput } from '../design/ThemeProvider';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Text,  View } from 'react-native';
import { Button, Page, Feedback, ui, useAction } from '../components/controls';
import { PinInput } from '../components/PinInput';
import { inspectBackup, maxBytes, requiresSafety } from '../backup/restore';
import { pickBackup, unseal } from '../backup/platform';
import { serializeBook } from '../backup/format';
import { pinService } from '../security/pinPlatform';
import { shield } from '../security/privacy';
import { restoreBook, reserveRestore } from '../repositories/ledger';
import { overview } from '../domain/summary';
import type { Book } from '../types/finance';
import { formatRupiah } from '../utils/rupiah';
import { columns } from '../database/bookColumns';

type Preview = Awaited<ReturnType<typeof inspectBackup>>;
const counts: Record<keyof typeof columns, string> = {
  wallets: 'Dompet',
  categories: 'Kategori',
  entries: 'Transaksi',
  budgets: 'Anggaran',
  budget_rules: 'Aturan anggaran',
  budget_alerts: 'Peringatan anggaran',
  goals: 'Target',
  allocations: 'Alokasi',
  obligations: 'Utang/piutang',
  payments: 'Pembayaran',
  schedules: 'Jadwal',
  schedule_rules: 'Aturan jadwal',
  occurrences: 'Kejadian',
};
export function Restore({
  destination,
  finish,
}: {
  destination: Book;
  finish: (book?: Book) => void;
}) {
  const [preview, setPreview] = useState<Preview | null>(null),
    [file, setFile] = useState<string | null>(null);
  const [safety, setSafety] = useState<Book | null>(null),
    [phrase, setPhrase] = useState(''),
    [pin, setPin] = useState(''),
    [enabled, setEnabled] = useState<boolean | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [loadingError, setLoadingError] = useState('');
  const job = useRef(new AbortController());
  const action = useAction();
  useEffect(() => {
    const controller = new AbortController();
    job.current = controller;
    let release: (() => void) | undefined;
    reserveRestore()
      .then(async (unlock) => {
        if (controller.signal.aborted) {
          unlock();
          throw new Error();
        }
        release = unlock;
        return await pinService.status();
      })
      .then((s) => {
        if (!controller.signal.aborted) setEnabled(s.enabled);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setLoadingError(
            'Buku atau status PIN tidak tersedia. Tutup pemulihan lain lalu coba lagi.',
          );
      });
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') controller.abort();
    });
    return () => {
      sub.remove();
      controller.abort();
      release?.();
    };
  }, []);
  const summary = useMemo(() => (preview ? overview(preview.book) : null), [preview]);
  const needsSafety = requiresSafety(destination);
  const reviewSafety = !!preview && needsSafety && !safety;
  const guard = () => {
    if (job.current.signal.aborted || AppState.currentState !== 'active')
      throw new Error('Pemulihan dibatalkan.');
  };
  async function choose() {
    const data = await pickBackup(maxBytes);
    guard();
    setFile(data);
    setPhrase('');
  }
  async function inspect() {
    if (!file) return;
    let decoded: Preview;
    try {
      decoded = await inspectBackup(file, phrase, unseal);
    } catch (e) {
      throw new Error(
        e instanceof SyntaxError
          ? 'Berkas cadangan tidak valid.'
          : e instanceof Error
            ? e.message
            : 'Cadangan tidak dapat dibaca.',
      );
    } finally {
      setPhrase('');
    }
    guard();
    if (reviewSafety) {
      if (serializeBook(decoded.book) !== serializeBook(destination))
        throw new Error('Salinan pengaman berbeda dari buku tujuan. Ekspor ulang revisi saat ini.');
      setSafety(decoded.book);
    } else setPreview(decoded);
    setFile(null);
  }
  async function replace() {
    if (!confirmed || !preview || enabled === null || (needsSafety && !safety)) return;
    const epoch = (await shield()).epoch;
    const check = async () => {
      guard();
      if ((await shield()).epoch !== epoch) throw new Error('Sesi berubah. Mulai kembali.');
      guard();
    };
    setPin('');
    const restored = await pinService.withBackupAccess(pin, async () => {
      await check();
      return restoreBook(preview.book, destination.revision, safety, job.current.signal, check);
    });
    finish(restored);
  }
  return (
    <Page
      first
      title="Pulihkan cadangan"
      subtitle="Pemulihan mengganti seluruh isi buku pada perangkat ini."
    >
      {(!preview || reviewSafety) && (
        <>
          <Text style={ui.text}>
            {reviewSafety
              ? 'Pilih cadangan pengaman dari buku yang akan diganti. Jika belum memilikinya, batalkan lalu ekspor buku saat ini melalui Profil → Cadangan terenkripsi.'
              : 'Pilih cadangan yang ingin dipulihkan (.kpc, maksimum 16 MiB).'}
          </Text>
          <Button
            label={reviewSafety ? 'Pilih cadangan pengaman' : 'Pilih berkas .kpc'}
            disabled={action.busy || enabled === null}
            onPress={() => action.run(choose)}
          />
          {file && (
            <View style={ui.field}>
              <Text style={ui.label}>Frasa sandi berkas terpilih</Text>
              <ThemedInput
                accessibilityLabel="Frasa sandi berkas terpilih"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect={false}
                maxLength={256}
                style={ui.input}
                value={phrase}
                onChangeText={setPhrase}
              />
              <Button
                label={reviewSafety ? 'Verifikasi cadangan pengaman' : 'Periksa cadangan'}
                disabled={action.busy}
                onPress={() => action.run(inspect)}
              />
            </View>
          )}
        </>
      )}
      {preview && summary && (
        <View style={ui.card}>
          <Text style={ui.heading}>Pratinjau buku</Text>
          <Text style={ui.text}>
            {new Date(preview.date).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB
          </Text>
          <Text style={ui.text}>
            Saldo {formatRupiah(summary.balance)} · Pemasukan {formatRupiah(summary.income)} ·
            Pengeluaran {formatRupiah(summary.expense)}
          </Text>
          {Object.entries(counts).map(([table, label]) => (
            <Text key={table} style={ui.muted}>
              {label}: {preview.book[table as keyof typeof columns].length}
            </Text>
          ))}
        </View>
      )}
      {preview && !reviewSafety && (
        <>
          <Button
            label={confirmed ? 'Batalkan persetujuan' : 'Saya setuju mengganti seluruh buku'}
            disabled={action.busy}
            onPress={() => setConfirmed(!confirmed)}
          />
          {enabled && <PinInput label="PIN saat ini" value={pin} onChange={setPin} />}
          <Button
            primary
            label="Ganti buku dan pulihkan"
            disabled={action.busy || !confirmed || enabled === null}
            onPress={() => action.run(replace)}
          />
        </>
      )}
      <Feedback message={action.error || loadingError} />
      <Button
        label="Batalkan pemulihan"
        onPress={() => {
          job.current.abort();
          finish();
        }}
      />
    </Page>
  );
}
