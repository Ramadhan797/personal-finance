import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { categoryScope } from '../domain/budgets';
import { movementLabels } from '../domain/catalog';
import { parseJakarta } from '../utils/jakarta';
import { Page, Field, Pick, Button, ui } from '../components/controls';
import { TransactionRow } from '../components/TransactionRow';
import { formatRupiah } from '../utils/rupiah';
import { colors } from '../design/theme';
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
  const records = new Map(book.entries.map((t) => [t.id, t]));
  const descendants = initial.tree && category ? categoryScope(book, category) : null;
  const entries = summary.entries.filter((e) => {
    const row = records.get(e.id)!;
    return (
      valid &&
      (!kind || row.kind === kind) &&
      (!wallet || [row.wallet_id, row.target_id].includes(wallet)) &&
      (!category ||
        row.category_id === category ||
        (row.category_id && descendants?.has(row.category_id))) &&
      (!from || row.occurred_at >= start) &&
      (!to || row.occurred_at < end + 86400000) &&
      [row.title, row.notes, e.category, e.wallet]
        .join(' ')
        .toLocaleLowerCase('id')
        .includes(query.trim().toLocaleLowerCase('id'))
    );
  });
  const principal =
    valid && !kind && !category
      ? summary.movements
          .filter(
            (m) =>
              (!wallet || m.walletId === wallet) &&
              (!from || m.day >= from) &&
              (!to || m.day <= to) &&
              m.title.toLocaleLowerCase('id').includes(query.trim().toLocaleLowerCase('id')),
          )
          .sort((a, b) => b.day.localeCompare(a.day) || a.id.localeCompare(b.id))
      : [];
  const active = [
    kind && movementLabels[kind as keyof typeof movementLabels],
    book.wallets.find((w) => w.id === wallet)?.name,
    book.categories.find((c) => c.id === category)?.name,
    (from || to) && [from || 'Awal', to || 'Kini'].join(' – ') + ' WIB',
  ].filter(Boolean);
  return (
    <Page title="Riwayat transaksi">
      <View style={ui.card}>
        <Field
          label="Cari transaksi"
          value={query}
          onChange={setQuery}
          placeholder="Judul, kategori, atau catatan"
          inputMode="search"
        />
        <View style={styles.toolbar}>
          <Text style={ui.label}>{entries.length} transaksi</Text>
          <Button
            label={filters ? 'Tutup filter' : 'Filter transaksi'}
            onPress={() => setFilters(!filters)}
          />
        </View>
        {!!active.length && (
          <View style={ui.wrap} accessibilityLabel="Filter aktif">
            {active.map((label, index) => (
              <Text key={index} style={[ui.label, styles.badge]}>
                {label}
              </Text>
            ))}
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
          <Button
            label="Hapus filter"
            onPress={() => {
              setWallet('');
              setCategory('');
              setKind('');
              setFrom('');
              setTo('');
            }}
          />
        </View>
      )}
      {!valid && (
        <Text accessibilityRole="alert" style={ui.error}>
          Periksa rentang tanggal.
        </Text>
      )}
      {entries.map((entry) => (
        <TransactionRow
          compact
          key={entry.id}
          entry={entry}
          accent={book.categories.find((c) => c.id === entry.categoryId)?.color ?? colors.teal}
          onPress={() => router.push({ pathname: '/detail', params: { id: entry.id } })}
        />
      ))}
      {!!principal.length && <Text style={ui.title}>Mutasi pokok pinjaman</Text>}
      {principal.map((m) => (
        <View key={m.id} style={ui.card}>
          <Text style={ui.label}>
            {m.day} · {book.wallets.find((w) => w.id === m.walletId)?.name}
          </Text>
          <Text style={ui.text}>{m.title}</Text>
          <Text style={ui.title}>{formatRupiah(m.amount)}</Text>
          <Button
            label="Lihat kewajiban"
            onPress={() =>
              router.push({ pathname: '/kewajiban-detail', params: { id: m.obligationId } })
            }
          />
        </View>
      ))}
      {valid && !entries.length && !principal.length && (
        <View style={ui.card}>
          <Text style={ui.title}>Tidak ada transaksi yang sesuai.</Text>
          <Text style={ui.muted}>
            {query || active.length
              ? 'Coba ubah kata kunci atau filter.'
              : 'Transaksi yang dicatat akan muncul di sini.'}
          </Text>
        </View>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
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
