import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeIcon } from '../components/HomeIcon';
import { HomeRow } from '../components/HomeRows';
import { colors, glass, space, type } from '../design/theme';
import { formatRupiah as rp } from '../utils/rupiah';
import { balance, income, expenses, periods, transactions, trend, wallets } from './fixtures';
import { Action, InlineStatus, Material, common } from './primitives';
import { tabs } from './tabs';
import type { ButtonsProps, DraftProps, SelectionProps, SheetProps } from './experiments';

export function CurrentDock() {
  const [selected, setSelected] = useState<string>(tabs[0].title);
  return (
    <>
      <View style={s.dock}>
        <Material style={s.dockTabs}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.route}
              accessibilityLabel={'Dock contoh ' + tab.title}
              accessibilityRole="button"
              accessibilityState={{ selected: selected === tab.title }}
              aria-pressed={selected === tab.title}
              onPress={() => setSelected(tab.title)}
              style={[s.dockTab, selected === tab.title && s.selected]}
            >
              <HomeIcon
                name={tab.icon}
                color={selected === tab.title ? colors.link : colors.muted}
                size={17}
              />
              <Text style={s.dockLabel}>{tab.title}</Text>
            </Pressable>
          ))}
        </Material>
        <Material kind="tinted">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tambah contoh"
            onPress={() => setSelected('Tambah catatan')}
            style={s.fab}
          >
            <HomeIcon name="plus" size={22} color={colors.link} />
          </Pressable>
        </Material>
      </View>
      <InlineStatus>{selected}</InlineStatus>
    </>
  );
}

export function BalanceText({ proposed = false }: { proposed?: boolean }) {
  return (
    <View style={s.balance}>
      <Text style={common.detail}>Saldo tersedia</Text>
      <Text style={[type.hero, { color: colors.text, fontSize: proposed ? 32 : 35 }]}>
        {rp(balance)}
      </Text>
      <View style={s.balanceTotals}>
        <View style={s.metric}>
          <Text style={common.detail}>Pemasukan</Text>
          <Text style={[s.amount, { color: colors.incomeText }]}>{rp(income)}</Text>
        </View>
        <View style={s.metric}>
          <Text style={common.detail}>Pengeluaran</Text>
          <Text style={s.amount}>{rp(expenses)}</Text>
        </View>
      </View>
    </View>
  );
}

export function SampleBalance({ proposed = false }: { proposed?: boolean }) {
  return (
    <View style={s.backdrop}>
      <View style={[s.glow, proposed && s.glowProposed]} />
      <Material kind="frosted" style={s.card}>
        <BalanceText proposed={proposed} />
      </Material>
    </View>
  );
}

export function SampleBars({
  value,
  onSelect,
  proposed = false,
}: SelectionProps & { proposed?: boolean }) {
  return (
    <View style={s.chart}>
      <View style={s.chartRule} />
      <View style={[s.chartRule, { top: 44 }]} />
      <View style={s.columns}>
        {trend.map((day, index) => (
          <Pressable
            key={day.label}
            accessibilityRole="button"
            accessibilityLabel={day.label + ', ' + rp(day.amount)}
            accessibilityState={{ selected: index === value }}
            aria-pressed={index === value}
            onPress={() => onSelect(index)}
            style={[s.day, value === index && s.selected]}
          >
            <View style={s.chartBar}>
              <View
                style={[
                  s.bar,
                  {
                    height: Math.max(2, (day.amount / 89500) * 76),
                    width: proposed ? '53%' : '39%',
                    backgroundColor: index === value ? colors.link : colors.chartIncome,
                  },
                ]}
              />
            </View>
            <Text style={s.tick}>{day.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function SampleButtons({
  onAction,
  proposed = false,
}: ButtonsProps & { proposed?: boolean }) {
  return (
    <View style={common.row}>
      <Action title="Tinjau" rounded={proposed} onPress={() => onAction('Tinjau')} />
      <Action title="Lanjutkan" rounded={proposed} primary onPress={() => onAction('Lanjutkan')} />
    </View>
  );
}

export function SampleGlassButtons({ onAction }: ButtonsProps) {
  return (
    <View style={common.row}>
      {(['Regular', 'Prominen'] as const).map((label) => (
        <Material key={label} kind={label === 'Regular' ? 'control' : 'tinted'}>
          <Pressable
            accessibilityRole="button"
            onPress={() => onAction(label)}
            style={s.glassButton}
          >
            <HomeIcon
              name={label === 'Regular' ? 'wallet' : 'plus'}
              color={colors.link}
              size={16}
            />
            <Text style={[common.detail, { color: colors.link }]}>{label}</Text>
          </Pressable>
        </Material>
      ))}
    </View>
  );
}

export function SamplePicker({
  value,
  onSelect,
  proposed = false,
}: SelectionProps & { proposed?: boolean }) {
  return (
    <View style={s.segments}>
      {periods.map((period, index) => (
        <Pressable
          key={period}
          accessibilityRole="button"
          accessibilityState={{ selected: value === index }}
          aria-pressed={value === index}
          onPress={() => onSelect(index)}
          style={[s.segment, value === index && (proposed ? s.segmentPill : s.selected)]}
        >
          <Text style={s.tick}>{period}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function SampleList({
  value,
  onSelect,
  proposed = false,
}: SelectionProps & { proposed?: boolean }) {
  return (
    <View style={proposed && s.insetList}>
      {transactions.map((tx, index) => (
        <HomeRow
          key={tx.name}
          icon={tx.icon}
          title={tx.name}
          value={rp(-tx.amount)}
          caption={tx.category + (value === index ? ' · Dipilih' : '')}
          onPress={() => onSelect(index)}
        />
      ))}
    </View>
  );
}

export function SampleField({
  note,
  setNote,
  proposed = false,
}: Pick<DraftProps, 'note' | 'setNote'> & { proposed?: boolean }) {
  return (
    <View style={s.field}>
      <Text style={common.detail}>Catatan</Text>
      <TextInput
        accessibilityLabel="Catatan"
        value={note}
        onChangeText={setNote}
        maxLength={48}
        placeholder="Contoh: makan siang"
        placeholderTextColor={colors.muted}
        style={[s.textInput, proposed && s.insetInput]}
      />
    </View>
  );
}

export function SampleMenu({
  wallet,
  setWallet,
  proposed = false,
}: Pick<DraftProps, 'wallet' | 'setWallet'> & { proposed?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={s.field}>
      <Action title={wallet + ' · Pilih dompet'} onPress={() => setOpen(!open)} />
      {open && (
        <View style={proposed ? s.menu : s.field}>
          {wallets.map((item) => (
            <Action
              key={item}
              title={item}
              selected={item === wallet}
              onPress={() => {
                setWallet(item);
                setOpen(false);
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
}

export function SampleSheet({
  open,
  setOpen,
  proposed = false,
}: SheetProps & { proposed?: boolean }) {
  const { bottom } = useSafeAreaInsets();
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <Action
        title="Buka lembar"
        onPress={() => {
          setExpanded(false);
          setOpen(true);
        }}
      />
      <Modal visible={open} transparent animationType="none" onRequestClose={() => setOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={s.overlay}
        >
          <View
            accessibilityViewIsModal
            accessibilityRole="dialog"
            accessibilityLabel="Rincian contoh"
            style={[
              s.sheet,
              proposed && { minHeight: expanded ? '85%' : '44%' },
              { paddingBottom: Math.max(space.lg, bottom) },
            ]}
          >
            {proposed && <View style={s.grabber} />}
            <Text style={[type.section, { color: colors.text }]}>Rincian contoh</Text>
            <Text style={common.money}>{rp(transactions[2].amount)}</Text>
            <Text style={common.detail}>Makan siang · BCA Harian</Text>
            {proposed && (
              <Action
                title={expanded ? 'Perkecil lembar' : 'Perluas lembar'}
                onPress={() => setExpanded(!expanded)}
              />
            )}
            <Action title="Tutup lembar" onPress={() => setOpen(false)} />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  dock: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  dockTabs: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', padding: 4 },
  dockTab: {
    flex: 1,
    minWidth: glass.target,
    minHeight: glass.target,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: glass.radius.button,
  },
  dockLabel: { ...type.nav, fontSize: 9, color: colors.muted, textAlign: 'center' },
  fab: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: colors.selected },
  backdrop: { backgroundColor: colors.panel, borderRadius: glass.radius.card, overflow: 'hidden' },
  glow: {
    position: 'absolute',
    width: 210,
    height: 105,
    top: 0,
    right: 0,
    backgroundColor: colors.selected,
    borderBottomLeftRadius: 90,
  },
  glowProposed: { width: 165, height: 65, backgroundColor: colors.tintSolid },
  card: { borderRadius: glass.radius.card },
  balance: { padding: space.md, gap: space.xs },
  balanceTotals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
    paddingTop: space.sm,
    gap: space.sm,
  },
  metric: { flex: 1, minWidth: 88 },
  amount: { ...type.money, fontSize: 13, color: colors.text },
  chart: { position: 'relative' },
  chartRule: {
    position: 'absolute',
    top: 10,
    width: '100%',
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
  },
  columns: { flexDirection: 'row', flexWrap: 'wrap' },
  day: {
    flex: 1,
    minWidth: glass.target,
    minHeight: 112,
    padding: 3,
    gap: 5,
    borderRadius: 10,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  chartBar: { width: '100%', height: 84, justifyContent: 'flex-end', alignItems: 'center' },
  bar: { borderRadius: 6 },
  tick: { ...type.secondary, color: colors.text, fontSize: 12, textAlign: 'center' },
  segmentPill: {
    backgroundColor: colors.dock,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
  },
  glassButton: {
    flexDirection: 'row',
    gap: space.xs,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    minHeight: glass.target,
    alignItems: 'center',
  },
  segments: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 3,
    backgroundColor: colors.panel,
    borderRadius: 14,
  },
  segment: {
    flex: 1,
    minHeight: glass.target,
    minWidth: 73,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
  },
  insetList: { backgroundColor: colors.panel, paddingHorizontal: space.sm, borderRadius: 14 },
  field: { gap: space.xs },
  textInput: {
    ...type.body,
    fontSize: 16,
    color: colors.text,
    padding: space.sm,
    minHeight: 46,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 14,
  },
  insetInput: { backgroundColor: colors.panel, borderWidth: StyleSheet.hairlineWidth },
  menu: {
    backgroundColor: colors.canvas,
    borderColor: colors.line,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space.sm,
    gap: space.xs,
    borderRadius: 14,
  },
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: colors.dock,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: space.lg,
    gap: space.md,
  },
  grabber: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    backgroundColor: colors.muted,
    borderRadius: 2,
  },
});
