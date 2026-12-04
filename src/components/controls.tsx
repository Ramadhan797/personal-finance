import { useRef, useState, type ReactNode } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors as c, fonts } from '../design/theme';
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
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  first?: boolean;
  action?: ReactNode;
  onBack?: () => void;
}) {
  const safe = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={ui.outer}>
      <View style={[ui.phone, { paddingTop: safe.top }]}>
        <View style={ui.bar}>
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
          <Text accessibilityRole="header" style={ui.heading}>
            {title}
          </Text>
          {action}
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[ui.body, { paddingBottom: 32 + safe.bottom }]}
        >
          {subtitle && <Text style={ui.muted}>{subtitle}</Text>}
          {children}
        </ScrollView>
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
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        primary && ui.primary,
        { opacity: disabled ? 0.45 : pressed ? 0.75 : 1 },
      ]}
    >
      <Text style={[ui.buttonText, primary && { color: c.canvas }, danger && { color: '#FFADAA' }]}>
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
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  numeric?: boolean;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <View style={ui.field}>
      <Text style={ui.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        keyboardType={numeric ? 'number-pad' : 'default'}
        placeholderTextColor={c.muted}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        multiline={multiline}
        style={ui.input}
      />
    </View>
  );
}
export interface Option {
  value: string;
  label: string;
}
export function Pick({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (s: string) => void;
}) {
  const [open, setOpen] = useState(false),
    [search, setSearch] = useState('');
  const safe = useSafeAreaInsets();
  return (
    <View style={ui.field}>
      <Text style={ui.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => {
          setSearch('');
          setOpen(true);
        }}
        style={[ui.input, ui.row]}
      >
        <Text style={ui.text}>{options.find((o) => o.value === value)?.label ?? 'Pilih…'}</Text>
        <Glyph name="chevron" size={16} color={c.muted} />
      </Pressable>
      {open && (
        <Modal transparent animationType="fade" onRequestClose={() => setOpen(false)}>
          <View style={ui.overlay}>
            <View style={[ui.sheet, { paddingBottom: Math.max(safe.bottom, 20) }]}>
              <View style={ui.row}>
                <Text style={ui.heading}>{label}</Text>
                <Button label="Tutup" onPress={() => setOpen(false)} />
              </View>
              {options.length > 8 && (
                <Field label="Cari pilihan" value={search} onChange={setSearch} />
              )}
              <ScrollView keyboardShouldPersistTaps="handled">
                {options
                  .filter((o) =>
                    o.label.toLocaleLowerCase('id').includes(search.toLocaleLowerCase('id')),
                  )
                  .map((o) => (
                    <Pressable
                      key={o.value}
                      accessibilityRole="button"
                      onPress={() => {
                        onChange(o.value);
                        setOpen(false);
                      }}
                      style={ui.choice}
                    >
                      <Text style={[ui.text, value === o.value && { color: c.gold }]}>
                        {o.label}
                      </Text>
                    </Pressable>
                  ))}
              </ScrollView>
            </View>
          </View>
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
  return { run, error, busy };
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
  heading: { fontFamily: fonts.heading, fontSize: 23, color: c.text, flexShrink: 1 },
  body: { padding: 20, gap: 16 },
  field: { gap: 6 },
  label: { fontFamily: fonts.bold, color: c.muted, fontSize: 13 },
  text: { fontFamily: fonts.body, color: c.text, fontSize: 15 },
  muted: { fontFamily: fonts.body, color: c.muted, fontSize: 13, lineHeight: 19 },
  title: { fontFamily: fonts.bold, color: c.text, fontSize: 18 },
  input: {
    backgroundColor: c.dock,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 14,
    padding: 13,
    minHeight: 46,
    fontSize: 16,
    color: c.text,
    fontFamily: fonts.body,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: {
    borderRadius: 14,
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 11,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: c.panel,
  },
  primary: { backgroundColor: c.gold },
  buttonText: { fontFamily: fonts.bold, color: c.text, fontSize: 14 },
  error: { color: '#FFB5B2', fontFamily: fonts.body },
  card: { padding: 16, borderRadius: 20, gap: 10, backgroundColor: c.dock },
  overlay: {
    flex: 1,
    backgroundColor: '#090918AA',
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
  choice: { padding: 14, minHeight: 44, borderBottomWidth: 1, borderColor: c.line },
  accent: { fontSize: 26, fontFamily: fonts.bold, color: c.gold },
});
