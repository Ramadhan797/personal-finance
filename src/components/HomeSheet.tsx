import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glyph } from './Glyph';
import { colors, fonts } from '@/design/theme';
import { copy, formatDate } from '@/localization/id';
import { formatRupiah, parseRupiah } from '@/utils/rupiah';
import type { Entry, Kind } from '@/types/finance';
import type { summarize } from '@/domain/summary';

export type Sheet = 'wallet' | 'insight' | 'profile' | 'add' | Entry;

export function HomeSheet({
  sheet,
  close,
  demo,
  summary,
  entries,
  add,
}: {
  sheet: Sheet;
  close(): void;
  demo: boolean;
  summary: ReturnType<typeof summarize>;
  entries: Entry[];
  add(entry: Entry): void;
}) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [kind, setKind] = useState<Kind>('expense');
  const [invalid, setInvalid] = useState(false);
  const insets = useSafeAreaInsets();
  function submit() {
    const value = parseRupiah(amount);
    if (!value || !title.trim() || !Number.isSafeInteger(summary[kind] + value)) {
      setInvalid(true);
      return;
    }
    const now = Date.now();
    add({
      id: 'preview-' + now,
      title: title.trim(),
      amount: value,
      kind,
      occurredAt: now,
      categoryId: 'preview-general',
      category: copy.general,
      wallet: copy.wallet,
    });
    close();
  }
  const heading = typeof sheet === 'object' ? sheet.title : copy[sheet];
  return (
    <Modal transparent animationType="fade" onRequestClose={close} visible>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={s.overlay}
      >
        <Pressable
          accessibilityLabel={copy.close}
          onPress={close}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[s.sheet, { paddingBottom: Math.max(insets.bottom, 24) }]}
          accessibilityViewIsModal
        >
          <View style={s.handle} />
          <View style={s.heading}>
            <Text style={s.title}>{heading}</Text>
            <Pressable
              style={s.close}
              accessibilityRole="button"
              accessibilityLabel={copy.close}
              onPress={close}
            >
              <Glyph name="close" color={colors.text} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
            {typeof sheet === 'object' && (
              <>
                <Text style={s.value}>
                  {sheet.kind === 'expense' ? '−' : '+'}
                  {formatRupiah(sheet.amount)}
                </Text>
                <Text style={s.text}>
                  {[sheet.category, sheet.wallet, formatDate(sheet.occurredAt)].join(' · ')}
                </Text>
              </>
            )}
            {sheet === 'wallet' && (
              <>
                <Text style={s.text}>{[...new Set(entries.map((e) => e.wallet))].join(', ')}</Text>
                <Text style={s.text}>{copy.walletNote}</Text>
              </>
            )}
            {sheet === 'insight' && (
              <>
                {summary.categories.length === 0 && <Text style={s.text}>{copy.noExpenses}</Text>}
                {summary.categories.map((c) => (
                  <View key={c.id} style={s.line}>
                    <Text style={s.text}>{c.name}</Text>
                    <Text style={s.text}>{formatRupiah(c.amount)}</Text>
                  </View>
                ))}
              </>
            )}
            {sheet === 'profile' && <Text style={s.text}>{copy.profileNote}</Text>}
            {sheet === 'add' &&
              (demo ? (
                <>
                  <Text style={s.text}>{copy.previewNote}</Text>
                  <View style={s.line}>
                    {(['expense', 'income'] as const).map((k) => (
                      <Pressable
                        key={k}
                        accessibilityRole="button"
                        accessibilityState={{ selected: kind === k }}
                        onPress={() => setKind(k)}
                        style={[s.choice, kind === k && s.selected]}
                      >
                        <Text style={s.text}>{copy[k]}</Text>
                      </Pressable>
                    ))}
                  </View>
                  <TextInput
                    accessibilityLabel={copy.description}
                    placeholder={copy.description}
                    placeholderTextColor={colors.muted}
                    style={s.input}
                    value={title}
                    onChangeText={setTitle}
                    maxLength={100}
                  />
                  <TextInput
                    accessibilityLabel={copy.amount}
                    placeholder={copy.amount}
                    placeholderTextColor={colors.muted}
                    style={s.input}
                    keyboardType="number-pad"
                    value={amount}
                    onChangeText={setAmount}
                  />
                  {invalid && (
                    <Text accessibilityRole="alert" style={s.text}>
                      {copy.invalid}
                    </Text>
                  )}
                  <Pressable accessibilityRole="button" onPress={submit} style={s.submit}>
                    <Text style={s.submitText}>{copy.previewSave}</Text>
                  </Pressable>
                </>
              ) : (
                <Text style={s.text}>{copy.prodNote}</Text>
              ))}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const s = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    backgroundColor: '#070614B8',
  },
  sheet: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '90%',
    paddingHorizontal: 22,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.dock,
  },
  handle: {
    width: 42,
    height: 4,
    backgroundColor: colors.line,
    borderRadius: 8,
    marginVertical: 12,
    alignSelf: 'center',
  },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { flex: 1, color: colors.text, fontFamily: fonts.heading, fontSize: 24 },
  close: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  content: { gap: 14, paddingVertical: 12 },
  value: { color: colors.gold, fontSize: 28, fontFamily: fonts.bold },
  text: { color: colors.text, fontSize: 15, fontFamily: fonts.body },
  line: { flexDirection: 'row', gap: 10, justifyContent: 'space-between' },
  choice: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.canvas,
  },
  selected: { backgroundColor: colors.panel, borderColor: colors.gold, borderWidth: 1 },
  input: {
    backgroundColor: colors.canvas,
    color: colors.text,
    borderRadius: 12,
    padding: 14,
    fontFamily: fonts.body,
  },
  submit: { backgroundColor: colors.gold, padding: 14, borderRadius: 14, alignItems: 'center' },
  submitText: { fontFamily: fonts.bold, color: colors.canvas },
});
