import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { AppState, Text } from 'react-native';
import { Button, Feedback, Pick, Field, Page, ui, useAction } from '../components/controls';
import { PinInput } from '../components/PinInput';
import { useHome } from '../hooks/useHome';
import { PinError } from '../security/pin';
import { pinService } from '../security/pinPlatform';
import { shield } from '../security/privacy';
import { loadBook } from '../repositories/ledger';
import { reportCsv, reports, type Report } from '../reports/csv';
import { dateKey, periods, periodRange, type Period } from '../domain/analytics';
import { deliverCsv, deliverPdf } from '../backup/platform';

import { pdfModel } from '../reports/pdfModel';

export function ReportExport({ format }: { format: 'CSV' | 'PDF' }) {
  const pdf = format === 'PDF';
  const [detail, setDetail] = useState(false);
  const { demo, book, today } = useHome();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [pin, setPin] = useState('');
  const [kind, setKind] = useState<Report>('transactions');
  const [period, setPeriod] = useState<Period>('month');
  const [from, setFrom] = useState(dateKey(today)),
    [to, setTo] = useState(from);
  const [wallet, setWallet] = useState(''),
    [category, setCategory] = useState('');
  const categoryFilter = pdf || ['transactions', 'budgets', 'schedules'].includes(kind);
  const options = (v: Record<string, string>) =>
    Object.entries(v).map(([value, label]) => ({ value, label }));
  const all = { value: '', label: 'Semua' };
  const [notice, setNotice] = useState('');
  const job = useRef<AbortController | null>(null);
  const action = useAction();
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setEnabled(null);
      pinService
        .status()
        .then((s) => {
          if (active) setEnabled(s.enabled);
        })
        .catch(() => {
          if (active) setNotice('Status keamanan tidak dapat dibaca. Buka kembali halaman ini.');
        });
      const cancel = () => {
        job.current?.abort();
        setPin('');
      };
      const sub = AppState.addEventListener('change', (s) => {
        if (s !== 'active') cancel();
      });
      return () => {
        active = false;
        sub.remove();
        cancel();
      };
    }, []),
  );
  const run = () =>
    action.run(async () => {
      if (demo || enabled === null) return;
      const controller = new AbortController();
      job.current = controller;
      const { signal } = controller;
      setNotice('');
      setPin('');
      try {
        const initial = await shield();
        const done = await pinService.withBackupAccess(pin, async () => {
          if (signal.aborted) return false;
          const book = await loadBook();
          if (signal.aborted) return false;
          const now = Date.now();
          const range = periodRange(period, now, from, to);
          let data: string;
          if (pdf) {
            if (!range) throw new Error('Rentang tanggal tidak valid.');
            const [{ renderPdf }, { reportFont }] = await Promise.all([
              import('../reports/pdf'),
              import('../reports/font'),
            ]);
            const font = await reportFont();
            if (signal.aborted) return false;
            data = await renderPdf(
              pdfModel(book, range, now, wallet, category, detail),
              font,
              signal,
            );
          } else {
            data = reportCsv(book, kind, now, range, wallet, categoryFilter ? category : '');
          }
          const current = await shield();
          if (
            signal.aborted ||
            current.epoch !== initial.epoch ||
            AppState.currentState !== 'active'
          )
            return false;
          return (pdf ? deliverPdf : deliverCsv)(data, initial.epoch, signal);
        });
        if (!signal.aborted)
          setNotice(
            done ? 'Laporan ' + format + ' telah diserahkan untuk disimpan.' : 'Ekspor dibatalkan.',
          );
      } catch (error) {
        if (!signal.aborted)
          throw new Error(
            error instanceof PinError
              ? error.message
              : 'Ekspor gagal. Coba lagi dari halaman laporan.',
          );
      } finally {
        job.current = null;
      }
    });
  return (
    <Page
      title={'Ekspor laporan ' + format}
      subtitle={format + ' tidak terenkripsi. Siapa pun yang memiliki berkas dapat membaca isinya.'}
    >
      {demo ? (
        <Text style={ui.muted}>Ekspor tersedia dalam mode lokal.</Text>
      ) : (
        <>
          {!pdf && (
            <Pick
              label="Laporan"
              value={kind}
              options={options(reports)}
              onChange={(v) => setKind(v as Report)}
            />
          )}
          {pdf || kind === 'transactions' ? (
            <>
              <Pick
                label="Periode aktivitas (WIB)"
                value={period}
                options={options(periods)}
                onChange={(v) => setPeriod(v as Period)}
              />
              {period === 'custom' && (
                <>
                  <Field label="Mulai (YYYY-MM-DD)" value={from} onChange={setFrom} />
                  <Field label="Sampai (YYYY-MM-DD)" value={to} onChange={setTo} />
                </>
              )}
            </>
          ) : (
            <Text style={ui.muted}>
              {kind === 'budgets'
                ? 'Kinerja anggaran untuk periode berjalan.'
                : kind === 'schedules'
                  ? 'Konfigurasi jadwal saat ekspor. Nominal merupakan rencana.'
                  : 'Posisi saat ekspor mencakup seluruh aktivitas tercatat.'}
            </Text>
          )}
          <Pick
            label="Dompet terkait"
            value={wallet}
            options={[all, ...book.wallets.map((w) => ({ value: w.id, label: w.name }))]}
            onChange={setWallet}
          />
          {categoryFilter && (
            <Pick
              label="Kategori"
              value={category}
              options={[all, ...book.categories.map((c) => ({ value: c.id, label: c.name }))]}
              onChange={setCategory}
            />
          )}
          {pdf && (
            <Pick
              label="Rincian transaksi"
              value={detail ? 'ya' : 'tidak'}
              options={[
                { value: 'tidak', label: 'Ringkasan saja' },
                { value: 'ya', label: 'Sertakan rincian' },
              ]}
              onChange={(v) => setDetail(v === 'ya')}
            />
          )}
          {enabled && <PinInput label="PIN saat ini" value={pin} onChange={setPin} />}
          <Button
            primary
            label={'Unduh atau bagikan ' + format}
            disabled={
              action.busy ||
              enabled === null ||
              ((pdf || kind === 'transactions') && !periodRange(period, today, from, to))
            }
            onPress={run}
          />
          {action.busy && (
            <Button
              label="Batalkan ekspor"
              onPress={() => {
                job.current?.abort();
                setNotice('Ekspor dibatalkan.');
              }}
            />
          )}
          <Feedback message={action.error} />
        </>
      )}
      {!!notice && <Text style={ui.muted}>{notice}</Text>}
    </Page>
  );
}
