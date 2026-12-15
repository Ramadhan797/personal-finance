import { useState } from 'react';
import { Text } from 'react-native';
import { router } from 'expo-router';
import { useHome } from '../hooks/useHome';
import { Page, Button, Pick, ui } from '../components/controls';
import { ScreenSection } from '../components/ScreenSection';
import { BudgetCard, BudgetSummary } from '../components/BudgetCard';
import { cadences, currentPeriod, latestRule } from '../domain/budgets';
export default function Budgets() {
  const { book, today } = useHome(),
    [archived, setArchived] = useState(false),
    [filter, setFilter] = useState('');
  const rows = book.budgets.filter(
    (b) => !!b.archived === archived && (!filter || latestRule(book, b.id).cadence === filter),
  );
  return (
    <Page title="Anggaran saya">
      <ScreenSection>
        <BudgetSummary />
      </ScreenSection>
      <Button primary label="Tambah anggaran" onPress={() => router.push('/anggaran-form')} />
      <ScreenSection title={archived ? 'Arsip anggaran' : 'Daftar anggaran'}>
        <Pick
          label="Filter periode"
          value={filter}
          options={[
            { value: '', label: 'Semua periode' },
            ...Object.entries(cadences).map(([value, label]) => ({ value, label })),
          ]}
          onChange={setFilter}
        />
        <Button
          label={archived ? 'Tampilkan anggaran berjalan' : 'Lihat arsip'}
          onPress={() => setArchived(!archived)}
        />
      </ScreenSection>
      {!rows.length && (
        <ScreenSection>
          <Text style={ui.muted}>
            {archived ? 'Arsip kosong.' : 'Belum ada anggaran untuk pilihan ini.'}
          </Text>
        </ScreenSection>
      )}
      {rows.map((b) => (
        <BudgetCard key={b.id} budget={b} period={currentPeriod(book, b.id, today)} link />
      ))}
    </Page>
  );
}
