import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { walletTypes, availableCategory, orderedCategories } from '../domain/catalog';
import { formatRupiah } from '../utils/rupiah';
import { Page, Field, Pick, Button, Feedback, useAction, ui } from '../components/controls';
import { colors, fonts } from '../design/theme';
import { PrimaryNavigation } from '../components/PrimaryNavigation';
import type { Kind } from '../types/finance';

export function Management({ wallets = false }: { wallets?: boolean }) {
  const { book, summary, save } = useHome();
  const [archived, setArchived] = useState(false),
    [kind, setKind] = useState<Kind>('expense'),
    [search, setSearch] = useState('');
  const action = useAction(),
    label = wallets ? 'dompet' : 'kategori';
  const match = (x: { archived: number; name: string }) =>
    !!x.archived === archived &&
    x.name.toLocaleLowerCase('id').includes(search.trim().toLocaleLowerCase('id'));
  const list = wallets
    ? book.wallets.filter(match)
    : orderedCategories(book.categories.filter((c) => match(c) && c.kind === kind));
  const edit = (id?: string) =>
    router.push({
      pathname: wallets ? '/dompet-form' : '/kategori-form',
      params: { ...(id ? { id } : {}), kind },
    });
  const archive = (id: string) =>
    action.run(() =>
      save({ type: 'archive', table: wallets ? 'wallets' : 'categories', id, archived: !archived }),
    );
  return (
    <Page
      title={wallets ? 'Dompet saya' : 'Kategori'}
      footer={wallets ? <PrimaryNavigation selected="wallet" /> : undefined}
      action={<Button label={'Tambah ' + label} onPress={() => edit()} />}
    >
      {wallets && (
        <View style={[ui.card, styles.total]}>
          <Text style={ui.label}>Total semua dompet</Text>
          <Text style={ui.accent}>{formatRupiah(summary.balance)}</Text>
        </View>
      )}
      {!wallets && (
        <Pick
          label="Jenis kategori"
          value={kind}
          options={[
            { value: 'expense', label: 'Pengeluaran' },
            { value: 'income', label: 'Pemasukan' },
          ]}
          onChange={(v) => setKind(v as Kind)}
        />
      )}
      <View style={ui.card}>
        <View style={ui.wrap}>
          <Button label="Aktif" primary={!archived} onPress={() => setArchived(false)} />
          <Button label="Diarsipkan" primary={archived} onPress={() => setArchived(true)} />
        </View>
        <Field label={'Cari ' + label} value={search} onChange={setSearch} inputMode="search" />
      </View>
      <Feedback message={action.error} />
      {!list.length && (
        <View style={ui.card}>
          <Text style={ui.title}>Belum ada {label} yang sesuai.</Text>
          <Text style={ui.muted}>
            {search
              ? 'Coba kata kunci lain.'
              : archived
                ? 'Arsip akan muncul di sini.'
                : 'Gunakan tombol tambah untuk membuat ' + label + '.'}
          </Text>
        </View>
      )}
      {list.map((x) => {
        const cat = 'kind' in x ? x : null,
          wallet = 'opening' in x ? x : null;
        const parent = book.categories.find((c) => c.id === cat?.parent_id);
        const siblings = cat
          ? orderedCategories(
              book.categories.filter(
                (c) => !c.archived && c.kind === cat.kind && c.parent_id === cat.parent_id,
              ),
            )
          : [];
        const pos = siblings.findIndex((c) => c.id === x.id);
        return (
          <View key={x.id} style={ui.card}>
            <View style={styles.identity}>
              <View style={[styles.icon, { borderColor: x.color ?? colors.line }]}>
                <Text style={[ui.title, { color: x.color ?? colors.gold }]}>{x.icon ?? '◈'}</Text>
              </View>
              <View style={styles.names}>
                <Text style={ui.title}>{x.name}</Text>
                <Text style={ui.muted}>
                  {[
                    wallet ? walletTypes[wallet.type] : (parent?.name ?? 'Kategori utama'),
                    archived
                      ? 'Diarsipkan'
                      : cat && !availableCategory(cat, book.categories)
                        ? 'Induk diarsipkan'
                        : 'Aktif',
                  ].join(' · ')}
                </Text>
              </View>
            </View>
            {wallet && (
              <Text style={styles.balance}>{formatRupiah(summary.balances.get(x.id) ?? 0)}</Text>
            )}
            <View style={ui.wrap}>
              {!archived && <Button label="Ubah" onPress={() => edit(x.id)} />}
              {wallet && (
                <Button
                  label="Riwayat"
                  onPress={() => router.push({ pathname: '/riwayat', params: { wallet: x.id } })}
                />
              )}
              <Button
                label={archived ? 'Pulihkan' : 'Arsipkan'}
                disabled={action.busy}
                onPress={() => archive(x.id)}
              />
              {cat &&
                !archived &&
                (
                  [
                    [-1, 'Naik'],
                    [1, 'Turun'],
                  ] as const
                ).map(([step, title]) => (
                  <Button
                    key={step}
                    label={title}
                    disabled={action.busy || pos + step < 0 || pos + step >= siblings.length}
                    onPress={() => action.run(() => save({ type: 'move', id: x.id, step }))}
                  />
                ))}
            </View>
          </View>
        );
      })}
    </Page>
  );
}

const styles = StyleSheet.create({
  total: { backgroundColor: colors.panel },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: {
    width: 44,
    height: 44,
    borderWidth: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  names: { flex: 1, gap: 3 },
  balance: { fontFamily: fonts.heading, color: colors.gold, fontSize: 23 },
});
