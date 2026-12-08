import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Button, Feedback, Page, ui, useAction } from '../components/controls';
import { colors } from '../design/theme';
import { requestInsight, type Insight } from '../services/ai/insights';
import type { overview } from '../domain/summary';
import type { Book } from '../types/finance';

const examples = [
  'Berapa pengeluaran bulan ini?',
  'Bandingkan pengeluaran bulan ini dengan bulan lalu',
  'Apa tagihan 7 hari ke depan?',
];

export function AssistantInsights({
  book,
  summary,
  session,
  switchMode,
}: {
  book: Readonly<Book>;
  summary: ReturnType<typeof overview>;
  session: AbortSignal;
  switchMode: () => void;
}) {
  const [input, setInput] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<Insight | null>(null);
  const [notice, setNotice] = useState('');
  const pending = useRef<AbortController | null>(null);
  const action = useAction();
  useFocusEffect(useCallback(() => () => pending.current?.abort(), []));

  async function ask() {
    const job = new AbortController();
    pending.current = job;
    setQuestion(input.trim());
    setAnswer(null);
    setNotice('');
    Keyboard.dismiss();
    try {
      const result = await requestInsight(input, book, summary, Date.now(), session, job.signal);
      if (!session.aborted && !job.signal.aborted) setAnswer(result);
    } catch (error) {
      if (!session.aborted && !job.signal.aborted) throw error;
    } finally {
      pending.current = null;
    }
  }

  return (
    <Page title="Asisten lokal" subtitle="Tanya tentang catatan keuangan dan jadwal di buku ini.">
      <Button label="Mode catat transaksi" onPress={switchMode} />
      {!question && (
        <View style={ui.card}>
          <Text style={ui.label}>Contoh pertanyaan</Text>
          {examples.map((example) => (
            <Button key={example} label={example} onPress={() => setInput(example)} />
          ))}
        </View>
      )}
      <View style={ui.field}>
        <Text style={ui.label}>Pertanyaan keuangan</Text>
        <TextInput
          accessibilityLabel="Pertanyaan keuangan"
          value={input}
          onChangeText={setInput}
          autoComplete="off"
          autoCorrect={false}
          maxLength={256}
          style={ui.input}
          placeholder="Misalnya Saldo dompet BCA"
          placeholderTextColor={colors.muted}
        />
      </View>
      {action.busy ? (
        <View style={ui.card}>
          <ActivityIndicator color={colors.gold} />
          <Text accessibilityLiveRegion="polite" style={ui.muted}>
            Menghitung jawaban…
          </Text>
          <Button
            label="Batalkan pertanyaan"
            onPress={() => {
              pending.current?.abort();
              setNotice('Pertanyaan dibatalkan.');
            }}
          />
        </View>
      ) : (
        <Button
          primary
          label="Tanya buku"
          disabled={!input.trim()}
          onPress={() => action.run(ask)}
        />
      )}
      <Feedback message={action.error} />
      {!!notice && (
        <Text accessibilityLiveRegion="polite" style={ui.muted}>
          {notice}
        </Text>
      )}
      {answer && (
        <View style={ui.card} accessibilityLiveRegion="polite">
          <Text style={ui.muted}>{question}</Text>
          <Text accessibilityRole="header" style={ui.heading}>
            {answer.title}
          </Text>
          {!!answer.context && <Text style={ui.label}>{answer.context}</Text>}
          {!!answer.source && <Text style={ui.muted}>Sumber · {answer.source}</Text>}
          {answer.rows.length === 0 && !!answer.source && (
            <Text style={ui.text}>Belum ada data yang cocok.</Text>
          )}
          {answer.rows.slice(0, 10).map(({ label, value }, index) => (
            <View key={index} style={ui.field}>
              <Text style={ui.label}>{label}</Text>
              <Text style={ui.text}>{value}</Text>
            </View>
          ))}
          {answer.rows.length > 10 && (
            <Text style={ui.muted}>
              Menampilkan 10 dari {answer.rows.length} hasil. Persempit pertanyaan untuk melihat
              hasil lain.
            </Text>
          )}
        </View>
      )}
    </Page>
  );
}
