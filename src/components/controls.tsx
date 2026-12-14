import { ThemedInput } from '../design/ThemeProvider';
import { useId, useRef, useState, type ReactNode } from 'react';
import {
  View,
  Keyboard,
  type TextInputProps,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  type ColorValue,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors as c, fonts, type } from '../design/theme';
import { Glyph } from './Glyph';
export function back() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
export function Page({
  title,
  subtitle,
  children,
  first = false,
  action,
  onBack,
  footer,
  scroll = true,
  largeTitle = false,
  canvas,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  first?: boolean;
  action?: ReactNode;
  onBack?: () => void;
  footer?: ReactNode;
  scroll?: boolean;
  largeTitle?: boolean;
  canvas?: ColorValue;
}) {
  const safe = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={ui.outer}>
      <View style={[ui.phone, { paddingTop: safe.top }, canvas === undefined ? undefined : { backgroundColor: canvas }]}>
        <View style={[ui.bar, { paddingLeft: 18 + safe.left, paddingRight: 18 + safe.right }]}>
          {!first && (
            <Pressable
              accessibilityLabel="Kembali"
              accessibilityRole="button"
              onPress={onBack ?? back}
              style={ui.back}
            >
              <View style={{ transform: [{ rotate: '180deg' }] }}>
                <Glyph name="chevron" color={c.text} />
              </View>
            </Pressable>
          )}
          <Text
            accessibilityRole="header"
            style={[ui.heading, largeTitle && { ...type.page, fontSize: 28, paddingVertical: 8 }]}
          >
            {title}
          </Text>
          {action}
        </View>
        {scroll ? (
          <ScrollView
            showsVerticalScrollIndicator={!canvas}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              ui.body,
              {
                paddingLeft: 20 + safe.left,
                paddingRight: 20 + safe.right,
                paddingBottom: footer ? 18 : 32 + safe.bottom,
              },
            ]}
          >
            {subtitle && <Text style={ui.muted}>{subtitle}</Text>}
            {children}
          </ScrollView>
        ) : (
          children
        )}
        {footer}
      </View>
    </KeyboardAvoidingView>
  );
}
export function Button({
  label,
  onPress,
  primary = false,
  disabled = false,
  danger = false,
  selected,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
  danger?: boolean;
  selected?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled, selected }}
      aria-pressed={Platform.OS === 'web' ? selected : undefined}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        primary && ui.primary,
        { opacity: disabled ? 0.45 : pressed ? 0.75 : 1 },
      ]}
    >
      <Text
        style={[ui.buttonText, primary && { color: c.dock }, danger && { color: c.destructive }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Field({
  label,
  value,
  onChange,
  numeric = false,
  placeholder,
  multiline = false,
  inputMode,
  onBlur,
  inputStyle,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  numeric?: boolean;
  placeholder?: string;
  multiline?: boolean;
  inputMode?: TextInputProps['inputMode'];
  onBlur?: TextInputProps['onBlur'];
  inputStyle?: TextInputProps['style'];
}) {
  return (
    <View style={ui.field}>
      <Text style={ui.label}>{label}</Text>
      <ThemedInput
        accessibilityLabel={label}
        keyboardType={numeric ? 'number-pad' : 'default'}
        placeholderTextColor={c.muted}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        multiline={multiline}
        inputMode={inputMode}
        onBlur={onBlur}
        style={[ui.input, inputStyle]}
      />
    </View>
  );
}
export interface Option {
  value: string;
  label: string;
  color?: string | null;
}
export function Pick({
  label,
  value,
  options,
  onChange,
  emptyMessage,
  searchable = false,
}: {
  label: string;
  value: string;
  options: Option[];
  emptyMessage?: string;
  searchable?: boolean;
  onChange: (s: string) => void;
}) {
  const [open, setOpen] = useState(false),
    [search, setSearch] = useState('');
  const safe = useSafeAreaInsets();
  const valueId = useId();
  const selected = options.find((option) => option.value === value);
  const matching = options.filter((option) =>
    option.label.toLocaleLowerCase('id').includes(search.trim().toLocaleLowerCase('id')),
  );
  return (
    <View style={ui.field}>
      <Text style={ui.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
        aria-describedby={Platform.OS === 'web' ? valueId : undefined}
        accessibilityHint={selected?.label ?? 'Belum dipilih'}
        onPress={() => {
          if (Platform.OS !== 'web') Keyboard.dismiss();
          setSearch('');
          setOpen(true);
        }}
        style={[ui.input, ui.row]}
      >
        <Text nativeID={valueId} style={[ui.text, ui.choiceLabel]}>
          {selected?.label ?? 'Pilih…'}
        </Text>
        <Glyph name="chevron" size={16} color={c.muted} />
      </Pressable>
      {open && (
        <Modal
          transparent
          animationType="none"
          accessibilityLabel={label}
          onRequestClose={() => setOpen(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={ui.overlay}
          >
            <View
              style={[
                ui.sheet,
                {
                  paddingBottom: Math.max(safe.bottom, 20),
                  paddingLeft: 20 + safe.left,
                  paddingRight: 20 + safe.right,
                },
              ]}
            >
              <View style={ui.row}>
                <Text style={ui.heading}>{label}</Text>
                <Button label="Tutup" onPress={() => setOpen(false)} />
              </View>
              {(searchable || options.length > 8) && (
                <Field label="Cari pilihan" value={search} onChange={setSearch} />
              )}
              <ScrollView keyboardShouldPersistTaps="handled">
                {matching.length === 0 && (
                  <Text style={ui.muted}>
                    {(!options.length && emptyMessage) || 'Tidak ada pilihan yang sesuai.'}
                  </Text>
                )}
                {matching.map((o) => (
                  <Pressable
                    key={o.value}
                    accessibilityRole="button"
                    onPress={() => {
                      onChange(o.value);
                      setOpen(false);
                    }}
                    accessibilityState={{ selected: value === o.value }}
                    aria-pressed={Platform.OS === 'web' ? value === o.value : undefined}
                    style={[ui.choice, o.color && ui.colorChoice]}
                  >
                    {!!o.color && <View style={[ui.choiceDot, { backgroundColor: o.color }]} />}
                    <Text style={[ui.text, ui.choiceLabel, value === o.value && { color: c.gold }]}>
                      {o.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}
    </View>
  );
}
export function useAction() {
  const lock = useRef(false);
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Perubahan gagal disimpan.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { run, error, busy, clearError: () => setError('') };
}
export function Feedback({ message }: { message: string }) {
  return message ? (
    <Text accessibilityRole="alert" style={ui.error}>
      {message}
    </Text>
  ) : null;
}
export const ui = StyleSheet.create({
  outer: { flex: 1, backgroundColor: c.backdrop, alignItems: 'center' },
  phone: { flex: 1, width: '100%', maxWidth: 460, backgroundColor: c.canvas },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.canvas,
    gap: 16,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 76,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderColor: c.line,
  },
  back: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  heading: {
    ...fonts.heading,
    fontSize: 23,
    color: c.text,
    flexShrink: 1,
    minWidth: 0,
    ...Platform.select({ web: { overflowWrap: 'anywhere' } }),
  },
  body: { padding: 20, gap: 16 },
  field: { gap: 6 },
  label: { ...fonts.bold, color: c.muted, fontSize: 13 },
  text: { ...fonts.body, color: c.text, fontSize: 17 },
  muted: { ...fonts.body, color: c.muted, fontSize: 13, lineHeight: 19 },
  title: { ...fonts.bold, color: c.text, fontSize: 18 },
  input: {
    backgroundColor: c.dock,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 14,
    padding: 13,
    minHeight: 46,
    fontSize: 16,
    color: c.text,
    ...fonts.body,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: {
    borderRadius: 14,
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 14,
    paddingVertical: 11,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: c.panel,
  },
  primary: { backgroundColor: c.gold },
  buttonText: { ...fonts.bold, color: c.text, fontSize: 16, textAlign: 'center' },
  error: { color: c.destructive, ...fonts.body },
  card: { padding: 16, borderRadius: 20, gap: 10, backgroundColor: c.dock },
  overlay: {
    flex: 1,
    backgroundColor: c.overlay,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '85%',
    backgroundColor: c.dock,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
  choiceLabel: { flexShrink: 1 },
  colorChoice: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  choiceDot: { width: 10, height: 10, borderRadius: 5 },
  choice: { padding: 14, minHeight: 44, borderBottomWidth: 1, borderColor: c.line },
  accent: { fontSize: 26, ...fonts.bold, color: c.gold },
});
