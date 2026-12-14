import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { funds } from '../domain/savings';
import { formatRupiah as rp } from '../utils/rupiah';
import { colors, space, type } from '../design/theme';
import { HomeRow, HomeSection } from './HomeRows';

export function PlanningSummary() {
  const { book, summary } = useHome();
  const totals = funds(book, summary.balance);
  return (
    <HomeSection title="Perencanaan">
      <Text style={s.caption}>
        Saldo dompet <Text style={s.money}>{rp(summary.balance)}</Text>
      </Text>
      <View style={s.figures}>
        <Text style={s.figure}>
          Dialokasikan{'\n'}
          <Text style={s.money}>{rp(totals.allocated)}</Text>
        </Text>
        <Text style={s.figure}>
          Bebas{'\n'}
          <Text style={s.money}>{rp(totals.free)}</Text>
        </Text>
      </View>
      {book.wallets.map((w) => {
        const gap = funds(book, summary.balances.get(w.id)!, w.id).shortfall;
        return gap > 0 ? (
          <Text key={w.id} style={s.notice}>
            {w.name} kekurangan {rp(gap)} untuk menutup alokasi.
          </Text>
        ) : null;
      })}
      <HomeRow
        icon="transfer"
        title="Utang & piutang"
        caption={'Utang ' + rp(summary.debts) + ' · Piutang ' + rp(summary.receivables)}
        onPress={() => router.push('/kewajiban')}
      />
      <HomeRow icon="spark" title="Target tabungan" onPress={() => router.push('/target')} />
    </HomeSection>
  );
}

const s = StyleSheet.create({
  caption: { ...type.secondary, color: colors.muted },
  figures: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingVertical: space.xs },
  figure: { ...type.secondary, color: colors.muted, flexGrow: 1, flexBasis: 124 },
  money: { ...type.hero, fontSize: 15, letterSpacing: 0, color: colors.text },
  notice: { ...type.secondary, color: colors.destructive, paddingBottom: space.xs },
});
