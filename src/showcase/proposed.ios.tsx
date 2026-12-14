import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import {
  BottomSheet,
  Button,
  Chart,
  Group,
  Host,
  HStack,
  Image,
  List,
  Menu,
  Picker,
  Section,
  Text as SwiftText,
  TextField,
  useNativeState,
  type TextFieldRef,
  VStack,
} from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
  frame,
  listStyle,
  monospacedDigit,
  padding,
  pickerStyle,
  presentationDetents,
  presentationDragIndicator,
  tag,
  textFieldStyle,
} from '@expo/ui/swift-ui/modifiers';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { dark, glass, light, space } from '../design/theme';
import { formatRupiah as rp } from '../utils/rupiah';
import { useShowcaseTheme } from './appearance';
import type { ButtonsProps, DraftProps, SelectionProps, SheetProps } from './experiments';
import { balance, income, expenses, periods, transactions, trend, wallets } from './fixtures';
import { common } from './primitives';

function useGlassAppearance() {
  const { scheme } = useShowcaseTheme();
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    if (!isLiquidGlassAvailable() || !isGlassEffectAPIAvailable()) return;
    let motion: boolean | undefined;
    let transparency: boolean | undefined;
    let mounted = true;
    const update = () => {
      if (mounted) setAllowed(motion === false && transparency === false);
    };
    const motionSub = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      motion = value;
      update();
    });
    const transparencySub = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      (value) => {
        transparency = value;
        update();
      },
    );
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        motion ??= value;
        update();
      })
      .catch(() => {});
    void AccessibilityInfo.isReduceTransparencyEnabled()
      .then((value) => {
        transparency ??= value;
        update();
      })
      .catch(() => {});
    return () => {
      mounted = false;
      motionSub.remove();
      transparencySub.remove();
    };
  }, []);
  return { allowed, scheme, palette: scheme === 'dark' ? dark : light };
}

export function NativeButtons({ onAction }: ButtonsProps) {
  const { scheme } = useShowcaseTheme();
  return (
    <Host matchContents={{ vertical: true }} colorScheme={scheme}>
      <HStack spacing={8}>
        <Button
          label="Tinjau"
          onPress={() => onAction('Tinjau')}
          modifiers={[controlSize('large'), buttonStyle('bordered')]}
        />
        <Button
          label="Lanjutkan"
          onPress={() => onAction('Lanjutkan')}
          modifiers={[controlSize('large'), buttonStyle('borderedProminent')]}
        />
      </HStack>
    </Host>
  );
}

export function NativeGlassButtons({ onAction }: ButtonsProps) {
  const { scheme, allowed } = useGlassAppearance();
  return (
    <>
      <Host matchContents={{ vertical: true }} colorScheme={scheme}>
        <HStack spacing={8}>
          <Button
            label="Regular"
            systemImage="wallet.bifold"
            onPress={() => onAction('Regular')}
            modifiers={[controlSize('large'), buttonStyle(allowed ? 'glass' : 'bordered')]}
          />
          <Button
            label="Prominen"
            systemImage="plus"
            onPress={() => onAction('Prominen')}
            modifiers={[
              controlSize('large'),
              buttonStyle(allowed ? 'glassProminent' : 'borderedProminent'),
            ]}
          />
        </HStack>
      </Host>
      <Text style={common.detail}>
        {allowed ? 'Liquid Glass terdeteksi' : 'Material SwiftUI solid sedang dipakai'}
      </Text>
    </>
  );
}

export function NativePicker({ value, onSelect }: SelectionProps) {
  const { scheme } = useShowcaseTheme();
  return (
    <Host colorScheme={scheme} matchContents={{ vertical: true }}>
      <Picker
        label="Interval"
        selection={value}
        onSelectionChange={onSelect}
        modifiers={[controlSize('large'), pickerStyle('segmented')]}
      >
        {periods.map((period, i) => (
          <SwiftText key={period} modifiers={[tag(i)]}>
            {period}
          </SwiftText>
        ))}
      </Picker>
    </Host>
  );
}

export function NativeList({ value, onSelect }: SelectionProps) {
  const { scheme } = useShowcaseTheme();
  return (
    <Host colorScheme={scheme} style={s.list}>
      <List modifiers={[listStyle('insetGrouped')]}>
        <Section title="Transaksi contoh">
          {transactions.map((tx, index) => (
            <Button
              key={tx.name}
              onPress={() => onSelect(index)}
              modifiers={[buttonStyle('plain')]}
            >
              <HStack spacing={8}>
                <Image systemName={tx.sf} size={17} />
                <VStack alignment="leading">
                  <SwiftText>{tx.name}</SwiftText>
                  <SwiftText
                    modifiers={[
                      font({ textStyle: 'caption' }),
                      foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
                    ]}
                  >
                    {tx.category + (value === index ? ' · Dipilih' : '')}
                  </SwiftText>
                </VStack>
                <SwiftText modifiers={[monospacedDigit()]}>{rp(-tx.amount)}</SwiftText>
              </HStack>
            </Button>
          ))}
        </Section>
      </List>
    </Host>
  );
}

export function NativeField({ note, setNote }: Pick<DraftProps, 'note' | 'setNote'>) {
  const { scheme } = useShowcaseTheme();
  const text = useNativeState(note);
  const field = useRef<TextFieldRef>(null);
  const latest = useRef(note);
  useEffect(() => {
    if (latest.current === note) return;
    latest.current = note;
    void field.current?.setText(note);
  }, [note]);
  return (
    <Host colorScheme={scheme} matchContents={{ vertical: true }}>
      <VStack alignment="leading">
        <SwiftText modifiers={[font({ textStyle: 'footnote' })]}>Catatan</SwiftText>
        <TextField
          ref={field}
          text={text}
          placeholder="Contoh: makan siang"
          maxLength={48}
          onTextChange={(value) => {
            latest.current = value;
            setNote(value);
          }}
          modifiers={[textFieldStyle('roundedBorder'), accessibilityLabel('Catatan')]}
        />
      </VStack>
    </Host>
  );
}

export function NativeMenu({ wallet, setWallet }: Pick<DraftProps, 'wallet' | 'setWallet'>) {
  const { scheme } = useShowcaseTheme();
  return (
    <Host colorScheme={scheme} matchContents={{ vertical: true }}>
      <Menu label={wallet + ' · Pilih dompet'} systemImage="wallet.bifold">
        {wallets.map((item) => (
          <Button
            key={item}
            label={item}
            systemImage={wallet === item ? 'checkmark' : undefined}
            onPress={() => setWallet(item)}
          />
        ))}
      </Menu>
    </Host>
  );
}

export function NativeSheet({ open, setOpen }: SheetProps) {
  const { scheme } = useShowcaseTheme();
  return (
    <Host colorScheme={scheme} matchContents={{ vertical: true }}>
      <BottomSheet
        isPresented={open}
        onIsPresentedChange={setOpen}
        anchor={
          <Button
            label="Buka lembar"
            onPress={() => setOpen(true)}
            modifiers={[buttonStyle('bordered')]}
          />
        }
      >
        <Group
          modifiers={[
            presentationDetents(['medium', 'large']),
            presentationDragIndicator('visible'),
          ]}
        >
          <VStack alignment="leading" spacing={12} modifiers={[padding({ all: 24 })]}>
            <SwiftText modifiers={[font({ textStyle: 'title2' })]}>Rincian contoh</SwiftText>
            <SwiftText modifiers={[font({ textStyle: 'headline' }), monospacedDigit()]}>
              {rp(transactions[2].amount)}
            </SwiftText>
            <SwiftText>Makan siang · BCA Harian</SwiftText>
            <Button label="Tutup lembar" role="cancel" onPress={() => setOpen(false)} />
          </VStack>
        </Group>
      </BottomSheet>
    </Host>
  );
}

export function NativeBalance() {
  const { scheme, palette, allowed } = useGlassAppearance();
  return (
    <View style={[s.balance, { backgroundColor: allowed ? palette.selected : palette.frost }]}>
      {allowed && (
        <GlassView
          style={s.glass}
          colorScheme={scheme}
          glassEffectStyle="regular"
          pointerEvents="none"
        />
      )}
      <Host colorScheme={scheme} matchContents={{ vertical: true }}>
        <VStack alignment="leading" spacing={6} modifiers={[padding({ all: 13 })]}>
          <SwiftText modifiers={[font({ textStyle: 'footnote' })]}>Saldo tersedia</SwiftText>
          <SwiftText
            modifiers={[font({ textStyle: 'largeTitle', weight: 'semibold' }), monospacedDigit()]}
          >
            {rp(balance)}
          </SwiftText>
          <SwiftText modifiers={[font({ textStyle: 'footnote' }), monospacedDigit()]}>
            {'Pemasukan ' + rp(income)}
          </SwiftText>
          <SwiftText modifiers={[font({ textStyle: 'footnote' }), monospacedDigit()]}>
            {'Pengeluaran ' + rp(expenses)}
          </SwiftText>
        </VStack>
      </Host>
    </View>
  );
}

export function NativeChart({ value, onSelect }: SelectionProps) {
  const { scheme } = useShowcaseTheme();
  const palette = scheme === 'dark' ? dark : light;
  const data = trend.map((day, index) => ({
    x: day.label,
    y: day.amount,
    color: index === value ? palette.link : palette.chartIncome,
  }));
  return (
    <Host colorScheme={scheme} matchContents={{ vertical: true }}>
      <VStack spacing={space.sm}>
        <Chart
          type="bar"
          data={data}
          showGrid
          animate={false}
          barStyle={{ cornerRadius: 6 }}
          modifiers={[frame({ height: 136 }), accessibilityLabel('Tren pengeluaran sintetis')]}
        />
        <Picker
          label="Hari"
          selection={value}
          onSelectionChange={onSelect}
          modifiers={[pickerStyle('menu')]}
        >
          {trend.map((day, i) => (
            <SwiftText key={day.label} modifiers={[tag(i)]}>
              {day.label + ' · ' + rp(day.amount)}
            </SwiftText>
          ))}
        </Picker>
      </VStack>
    </Host>
  );
}

const s = StyleSheet.create({
  list: { height: 257 },
  balance: { borderRadius: glass.radius.card, overflow: 'hidden' },
  glass: { ...StyleSheet.absoluteFill, borderRadius: glass.radius.card },
});
