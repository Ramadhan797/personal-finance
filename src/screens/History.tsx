import { useMemo, useState } from 'react';
import { FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { categoryScope } from '../domain/budgets';
import { movementLabels } from '../domain/catalog';
import { dateKey, parseJakarta } from '../utils/jakarta';
import { Page, Field, Pick, Button, ui } from '../components/controls';
import { TransactionRow } from '../components/TransactionRow';
import { formatRupiah } from '../utils/rupiah';
import { colors, space, type } from '../design/theme';
import { formatDate } from '../localization/id';
export function History({
  initial,
}: {
  initial: {
    tree?: string;
    wallet?: string;
    kind?: string;
    category?: string;
    from?: string;
    to?: string;
  };
}) {
  const { book, summary } = useHome();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState(''),
    [wallet, setWallet] = useState(initial.wallet ?? ''),
    [kind, setKind] = useState(initial.kind ?? ''),
    [category, setCategory] = useState(initial.category ?? ''),
    [from, setFrom] = useState(initial.from ?? ''),
    [to, setTo] = useState(initial.to ?? ''),
    [filters, setFilters] = useState(!!initial.wallet && !initial.from);
  const all = { value: '', label: 'Semua' },
    start = from ? parseJakarta(from + ' 00:00') : 0,
    end = to ? parseJakarta(to + ' 00:00') : 0;
  const valid = start !== null && end !== null && (!from || !to || start <= end);
  const records = useMemo(() => new Map(book.entries.map((t) => [t.id, t])), [book.entries]);
  const categories = useMemo(
    () => new Map(book.categories.map((row) => [row.id, row])),
    [book.categories],
  );
  const needle = query.trim().toLocaleLowerCase('id');
  const entries = useMemo(() => {
    if (!valid) return [];
    if (!kind && !wallet && !category && !from && !to && !needle) return summary.entries;
    const descendants = initial.tree && category ? categoryScope(book, category) : null;
    return summary.entries.filter((e) => {
      const row = records.get(e.id)!;
      return (
        (!kind || row.kind === kind) &&
        (!wallet || row.wallet_id === wallet || row.target_id === wallet) &&
        (!category ||
          row.category_id === category ||
          (row.category_id && descendants?.has(row.category_id))) &&
        (!from || row.occurred_at >= start!) &&
        (!to || row.occurred_at < end! + 86400000) &&
        (!needle ||
          [row.title, row.notes, e.category, e.wallet]
            .join(' ')
            .toLocaleLowerCase('id')
            .includes(needle))
      );
    });
  }, [
    book,
    summary.entries,
    records,
    kind,
    wallet,
    category,
    from,
    to,
    start,
    end,
    valid,
    needle,
    initial.tree,
  ]);
  const principal = useMemo(
    () =>
      valid && !kind && !category
        ? summary.movements
            .filter(
              (m) =>
                (!wallet || m.walletId === wallet) &&
                (!from || m.day >= from) &&
                (!to || m.day <= to) &&
                (!needle || m.title.toLocaleLowerCase('id').includes(needle)),
            )
            .sort((a, b) => b.day.localeCompare(a.day) || a.id.localeCompare(b.id))
        : [],
    [summary.movements, valid, kind, category, wallet, from, to, needle],
  );
  type Row = (typeof entries)[number] | (typeof principal)[number] | 'principal';
  const rows = useMemo<readonly Row[]>(
    () => (principal.length ? [...entries, 'principal' as const, ...principal] : entries),
    [entries, principal],
  );
  const active = [
    kind && movementLabels[kind as keyof typeof movementLabels],
    book.wallets.find((w) => w.id === wallet)?.name,
    book.categories.find((c) => c.id === category)?.name,
    (from || to) && [from || 'Awal', to || 'Kini'].join(' – ') + ' WIB',
  ].filter(Boolean);
  const clearFilters = () => {
    setWallet('');
    setCategory('');
    setKind('');
    setFrom('');
    setTo('');
  };
  const header = (
    <View style={styles.sections}>
      <View style={ui.card}>
        <Field
          label="Cari transaksi"
          value={query}
          onChange={setQuery}
          placeholder="Judul, kategori, atau catatan"
          inputMode="search"
        />
        <View style={styles.toolbar}>
          <Text aria-live={Platform.OS === 'web' ? 'polite' : undefined} style={ui.label}>
            {entries.length} transaksi
          </Text>
          <Button
            label={filters ? 'Tutup filter' : 'Filter transaksi'}
            selected={filters}
            onPress={() => setFilters(!filters)}
          />
        </View>
        {!!active.length && (
          <View style={ui.wrap} role="group" accessibilityLabel="Filter aktif">
            {active.map((label, index) => (
              <Text key={index} style={[ui.label, styles.badge]}>
                {label}
              </Text>
            ))}
            {!filters && <Button label="Hapus filter" onPress={clearFilters} />}
          </View>
        )}
      </View>
      {filters && (
        <View style={ui.card}>
          <Pick
            label="Jenis transaksi"
            value={kind}
            options={[
              all,
              ...Object.entries(movementLabels).map(([value, label]) => ({ value, label })),
            ]}
            onChange={setKind}
          />
          <Pick
            label="Dompet"
            value={wallet}
            options={[all, ...book.wallets.map((w) => ({ value: w.id, label: w.name }))]}
            onChange={setWallet}
          />
          <Pick
            label="Kategori"
            value={category}
            options={[
              all,
              ...book.categories.map((c) => ({
                value: c.id,
                label: c.name + ' · ' + movementLabels[c.kind],
              })),
            ]}
            onChange={setCategory}
          />
          <Field
            label="Dari tanggal (WIB)"
            value={from}
            onChange={setFrom}
            placeholder="YYYY-MM-DD"
          />
          <Field
            label="Sampai tanggal (WIB)"
            value={to}
            onChange={setTo}
            placeholder="YYYY-MM-DD"
          />
          <Button label="Hapus filter" onPress={clearFilters} />
        </View>
      )}
      {!valid && (
        <Text accessibilityRole="alert" style={ui.error}>
          Periksa rentang tanggal.
        </Text>
      )}
    </View>
  );
  function renderRow({ item, index }: { item: Row; index: number }) {
    if (item === 'principal')
      return (
        <Text accessibilityRole="header" style={ui.title}>
          Mutasi pokok pinjaman
        </Text>
      );
    if ('obligationId' in item)
      return (
        <View style={ui.card}>
          <Text style={ui.label}>
            {item.day} · {book.wallets.find((w) => w.id === item.walletId)?.name}
          </Text>
          <Text style={ui.text}>{item.title}</Text>
          <Text style={ui.title}>{formatRupiah(item.amount)}</Text>
          <Button
            label="Lihat kewajiban"
            onPress={() =>
              router.push({ pathname: '/kewajiban-detail', params: { id: item.obligationId } })
            }
          />
        </View>
      );
    const category = categories.get(item.categoryId);
    const day = dateKey(item.occurredAt);
    const previous = entries[index - 1];
    const next = entries[index + 1];
    const startsDay = !previous || dateKey(previous.occurredAt) !== day;
    const endsDay = !next || dateKey(next.occurredAt) !== day;
    return (
      <>
        {startsDay && (
          <Text accessibilityRole="header" style={styles.dateHeading}>
            {formatDate(item.occurredAt)}
          </Text>
        )}
        <View style={[styles.groupRow, startsDay && styles.firstRow, endsDay && styles.lastRow]}>
          <TransactionRow
            compact
            dateGrouped
            entry={item}
            category={category}
            accent={category?.color ?? colors.teal}
            onPress={() => router.push({ pathname: '/detail', params: { id: item.id } })}
          />
        </View>
      </>
    );
  }
  return (
    <Page title="Riwayat transaksi" largeTitle scroll={false}>
      <FlatList<Row>
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          ui.body,
          {
            gap: 0,
            paddingLeft: 18 + insets.left,
            paddingRight: 18 + insets.right,
            paddingBottom: 32 + insets.bottom,
          },
        ]}
        data={rows}
        keyExtractor={(item) =>
          item === 'principal'
            ? 'section-principal'
            : ('obligationId' in item ? 'movement-' : 'entry-') + item.id
        }
        initialNumToRender={14}
        windowSize={7}
        renderItem={renderRow}
        ListHeaderComponent={header}
        ListEmptyComponent={
          valid ? (
            <View style={ui.card}>
              <Text style={ui.title}>Tidak ada transaksi yang sesuai.</Text>
              <Text style={ui.muted}>
                {query || active.length
                  ? 'Coba ubah kata kunci atau filter.'
                  : 'Transaksi yang dicatat akan muncul di sini.'}
              </Text>
            </View>
          ) : undefined
        }
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  sections: { gap: space.md, paddingBottom: space.md },
  dateHeading: {
    ...type.secondary,
    fontWeight: '600',
    color: colors.muted,
    marginTop: space.lg,
    marginBottom: space.sm,
    paddingHorizontal: space.xs,
  },
  groupRow: { overflow: 'hidden', backgroundColor: colors.dock },
  firstRow: { borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  lastRow: { borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },

  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  badge: {
    backgroundColor: colors.ring,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
});
