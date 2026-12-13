import { ThemedInput } from '../design/ThemeProvider';
import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ActivityIndicator, Keyboard, StyleSheet, Text,  View } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { Button, Feedback, Field, Page, Pick, ui, useAction } from '../components/controls';
import { ScreenSection } from '../components/ScreenSection';
import { colors, fonts } from '../design/theme';
import { availableCategory, movementLabels, orderedCategories } from '../domain/catalog';
import { useHome } from '../hooks/useHome';
import { useLocalAssistant } from '../services/ai/AssistantSession';
import type { TransactionSuggestion } from '../services/ai/provider';
import { parseJakarta } from '../utils/jakarta';
import { formatRupiah, parseRupiah } from '../utils/rupiah';
import { AssistantPlanning } from '../screens/AssistantPlanning';
import { AssistantInsights } from '../screens/AssistantInsights';

type Kind = NonNullable<TransactionSuggestion['kind']>;
type Draft = {
  id: string;
  revision: number;
  source: TransactionSuggestion['source'];
  title: string;
  kind: Kind | '';
  amount: string;
  walletId: string;
  targetWalletId: string;
  categoryId: string;
  date: string;
};

const examples = [
  'Beli kopi 25rb kemarin',
  'Terima gaji 1,5 juta hari ini',
  'TF 100k dari BCA ke Tunai hari ini',
];
const kinds = (['expense', 'income', 'transfer'] as const).map((value) => ({
  value,
  label: movementLabels[value],
}));

export default function Assistant() {
  const { book, summary } = useHome();
  const provider = useLocalAssistant();
  const [mode, setMode] = useState<'transaction' | 'insights' | 'planning'>('transaction');
  if (mode === 'planning' && provider)
    return (
      <AssistantPlanning
        key={book.revision}
        book={book}
        summary={summary}
        session={provider.sessionSignal}
        close={() => setMode('transaction')}
      />
    );
  if (mode === 'insights' && provider)
    return (
      <AssistantInsights
        key={book.revision}
        book={book}
        summary={summary}
        session={provider.sessionSignal}
        switchMode={() => setMode('transaction')}
      />
    );
  return (
    <AssistantTransaction
      openInsights={() => setMode('insights')}
      openPlanning={() => setMode('planning')}
    />
  );
}

function AssistantTransaction({
  openInsights,
  openPlanning,
}: {
  openInsights: () => void;
  openPlanning: () => void;
}) {
  const { book, save } = useHome();
  const provider = useLocalAssistant();
  const request = useRef<AbortController | null>(null);
  const generate = useAction();
  const confirm = useAction();
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);

  useFocusEffect(useCallback(() => () => request.current?.abort(), []));

  const wallets = book.wallets
    .filter((w) => !w.archived)
    .map((w) => ({ value: w.id, label: w.name }));
  const targets = wallets.filter((w) => w.value !== draft?.walletId);
  const categories = orderedCategories(
    book.categories.filter((c) => c.kind === draft?.kind && availableCategory(c, book.categories)),
  ).map((c) => ({
    value: c.id,
    color: c.color,
    label: [book.categories.find((p) => p.id === c.parent_id)?.name, c.name]
      .filter(Boolean)
      .join(' / '),
  }));
  const amount = draft ? parseRupiah(draft.amount) : null;
  const timestamp = draft ? parseJakarta(draft.date + ' 00:00') : null;
  const unresolved = draft
    ? [
        !draft.title.trim() || draft.title.trim().length > 120 ? 'judul' : '',
        !draft.kind ? 'jenis' : '',
        !amount ? 'nominal' : '',
        !wallets.some((w) => w.value === draft.walletId) ? 'dompet' : '',
        draft.kind === 'transfer' && !targets.some((w) => w.value === draft.targetWalletId)
          ? 'dompet tujuan'
          : '',
        (draft.kind === 'income' || draft.kind === 'expense') &&
        !categories.some((c) => c.value === draft.categoryId)
          ? 'kategori'
          : '',
        timestamp === null ? 'tanggal WIB' : '',
      ].filter(Boolean)
    : [];
  const stale = draft !== null && draft.revision !== book.revision;

  function edit(fields: Partial<Draft>) {
    setDraft((previous) => (previous ? { ...previous, ...fields } : null));
  }

  async function ask() {
    if (!provider || !input.trim()) return;
    const job = new AbortController();
    request.current = job;
    Keyboard.dismiss();
    setNotice('');
    setDraft(null);
    setMessage(input.trim());
    try {
      const result = await provider.suggestTransaction(input, job.signal, {
        wallets: book.wallets,
        categories: book.categories,
        now: Date.now(),
      });
      if (job.signal.aborted || provider.sessionSignal.aborted) return;
      setDraft({
        id: randomUUID(),
        revision: book.revision,
        source: result.source,
        title: result.title,
        kind: result.kind ?? '',
        amount: result.amount === null ? '' : String(result.amount),
        walletId: result.walletId ?? '',
        targetWalletId: result.targetWalletId ?? '',
        categoryId: result.categoryId ?? '',
        date: result.date ?? '',
      });
    } catch (error) {
      if (!job.signal.aborted && !provider.sessionSignal.aborted) throw error;
    } finally {
      request.current = null;
    }
  }

  async function submit() {
    if (
      !draft ||
      !provider ||
      provider.sessionSignal.aborted ||
      !draft.kind ||
      !amount ||
      timestamp === null ||
      unresolved.length ||
      stale
    )
      return;
    setNotice('');
    await save(
      {
        type: 'transaction',
        edit: false,
        value: {
          id: draft.id,
          title: draft.title,
          kind: draft.kind,
          amount,
          occurred_at: timestamp,
          notes: '',
          wallet_id: draft.walletId,
          target_id: draft.kind === 'transfer' ? draft.targetWalletId : null,
          category_id: draft.kind === 'transfer' ? null : draft.categoryId,
        },
      },
      { revision: draft.revision, signal: provider.sessionSignal },
    );
    if (provider.sessionSignal.aborted) return;
    setDraft(null);
    setInput('');
    setMessage('');
    setNotice('Transaksi tersimpan.');
  }

  return (
    <Page
      title="Asisten lokal"
      subtitle="Ceritakan transaksi dalam satu kalimat. Tinjau drafnya sebelum menyimpan."
    >
      <View style={ui.wrap}>
        <Button
          label="Mode tanya keuangan"
          disabled={!provider || confirm.busy}
          onPress={openInsights}
        />
        <Button
          label="Simulasi keuangan"
          disabled={!provider || confirm.busy}
          onPress={openPlanning}
        />
      </View>
      {message && (
        <View style={ui.card}>
          <Text style={ui.label}>Anda</Text>
          <Text style={ui.text} selectable>
            {message}
          </Text>
        </View>
      )}
      <ScreenSection style={styles.composer}>
        <View style={ui.field}>
          <Text style={ui.label}>Ceritakan transaksi</Text>
          <ThemedInput
            accessibilityLabel="Ceritakan transaksi"
            value={input}
            onChangeText={setInput}
            maxLength={256}
            autoComplete="off"
            autoCorrect={false}
            editable={!confirm.busy}
            placeholder="Misalnya Beli kopi 25rb kemarin"
            placeholderTextColor={colors.muted}
            submitBehavior="submit"
            returnKeyType="send"
            onSubmitEditing={() => {
              if (!generate.busy && !confirm.busy) void generate.run(ask);
            }}
            style={ui.input}
          />
        </View>
        {generate.busy ? (
          <>
            <View style={styles.status}>
              <ActivityIndicator color={colors.gold} />
              <Text accessibilityLiveRegion="polite" style={ui.muted}>
                Menyiapkan draf…
              </Text>
            </View>
            <Button
              label="Batalkan permintaan"
              onPress={() => {
                request.current?.abort();
                setNotice('Permintaan dibatalkan.');
              }}
            />
          </>
        ) : (
          <Button
            label="Buat draf"
            primary
            disabled={!provider || !input.trim() || confirm.busy}
            onPress={() => generate.run(ask)}
          />
        )}
      </ScreenSection>
      <Feedback message={generate.error || (draft ? confirm.error : '')} />
      {!message && (
        <ScreenSection title="Contoh percakapan">
          {examples.map((example) => (
            <Button key={example} label={example} onPress={() => setInput(example)} />
          ))}
        </ScreenSection>
      )}
      {!!notice && (
        <Text accessibilityLiveRegion="polite" style={ui.text}>
          {notice}
        </Text>
      )}
      {draft && (
        <ScreenSection>
          <Text accessibilityRole="header" style={ui.heading}>
            Tinjau draf
          </Text>
          <Text style={ui.label}>
            {draft.source === 'apple-foundation-models'
              ? 'Sumber · Apple AI di perangkat'
              : 'Sumber · Aturan luring'}
          </Text>
          {!!amount && <Text style={styles.amount}>{formatRupiah(amount)}</Text>}
          {unresolved.length > 0 && (
            <Text accessibilityLiveRegion="polite" style={{ ...ui.muted, color: colors.gold }}>
              Perlu ditinjau · {unresolved.join(', ')}
            </Text>
          )}
          {stale && (
            <Feedback message="Buku berubah sejak draf dibuat. Buat draf baru untuk melanjutkan." />
          )}
          <Field
            label="Judul transaksi"
            value={draft.title}
            onChange={(title) => edit({ title })}
          />
          <Pick
            label="Jenis transaksi"
            value={draft.kind}
            options={kinds}
            onChange={(kind) => edit({ kind: kind as Kind, categoryId: '', targetWalletId: '' })}
          />
          <Field
            label="Nominal (Rp)"
            value={draft.amount}
            numeric
            inputMode="numeric"
            onChange={(amount) => edit({ amount })}
          />
          <Pick
            label={draft.kind === 'transfer' ? 'Dompet asal' : 'Dompet'}
            value={draft.walletId}
            options={wallets}
            onChange={(walletId) =>
              edit({
                walletId,
                targetWalletId: walletId === draft.targetWalletId ? '' : draft.targetWalletId,
              })
            }
          />
          {draft.kind === 'transfer' && (
            <Pick
              label="Dompet tujuan"
              value={draft.targetWalletId}
              options={targets}
              onChange={(targetWalletId) => edit({ targetWalletId })}
            />
          )}
          {(draft.kind === 'expense' || draft.kind === 'income') && (
            <Pick
              label="Kategori"
              value={draft.categoryId}
              options={categories}
              onChange={(categoryId) => edit({ categoryId })}
            />
          )}
          <Field
            label="Tanggal WIB (YYYY-MM-DD)"
            value={draft.date}
            onChange={(date) => edit({ date })}
            placeholder="2026-12-08"
          />
          <Button
            primary
            label={confirm.busy ? 'Menyimpan…' : 'Konfirmasi dan simpan'}
            disabled={confirm.busy || stale || unresolved.length > 0}
            onPress={() => confirm.run(submit)}
          />
          <Button label="Buang draf" disabled={confirm.busy} onPress={() => setDraft(null)} />
        </ScreenSection>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  composer: { backgroundColor: colors.panel },
  amount: { color: colors.gold, ...fonts.heading, fontSize: 25 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
