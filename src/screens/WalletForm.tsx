import { useState } from 'react';
import { Text } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { useHome } from '../hooks/useHome';
import type { WalletType } from '../types/finance';
import { walletTypes, icons, palette } from '../domain/catalog';
import { formatRupiah, parseRupiah } from '../utils/rupiah';
import { Page, Field, Pick, Button, Feedback, useAction, back, ui } from '../components/controls';
import { FrostedCard } from '../components/HomeCards';
import { FinanceForm, FormGroup } from './FinanceForm';
import { colors, type as typography } from '../design/theme';
import { Appearance } from '../components/Appearance';
export function WalletForm({ id, first = false }: { id?: string; first?: boolean }) {
  const { book, save, demo, beginRestore } = useHome(),
    old = book.wallets.find((w) => w.id === id);
  const [expectedUpdatedAt] = useState(old?.updated_at);
  const [key] = useState(() => id ?? randomUUID()),
    [name, setName] = useState(old?.name ?? ''),
    [type, setType] = useState<WalletType>(old?.type ?? 'cash');
  const [opening, setOpening] = useState(String(old?.opening ?? 0)),
    [icon, setIcon] = useState(old?.icon ?? icons[0]),
    [color, setColor] = useState<string>(old?.color ?? palette[0]);
  const { run, busy, error } = useAction();
  async function submit() {
    const amount = parseRupiah(opening);
    if (amount === null) throw new Error('Isi saldo awal dengan rupiah bulat atau nol.');
    await save({
      type: 'wallet',
      edit: !!id,
      expectedUpdatedAt,
      onboard: first,
      value: { id: key, name, type, opening: amount, icon, color },
    });
    if (!first) back();
  }
  const fields = (
    <>
      <FrostedCard>
        <Text style={ui.label}>
          {icon}　{name.trim() || 'Dompet Anda'}
        </Text>
        <Text style={[typography.money, { color: colors.text, fontSize: 28 }]}>
          {formatRupiah(parseRupiah(opening) ?? 0)}
        </Text>
        <Text style={ui.muted}>{first ? (demo ? 'Mode demo' : 'Mode lokal') : 'Saldo awal'}</Text>
      </FrostedCard>
      <FormGroup title="Rincian dompet">
        <Field label="Nama dompet" value={name} onChange={setName} placeholder="Misalnya BCA" />
        <Pick
          label="Jenis dompet"
          value={type}
          options={Object.entries(walletTypes).map(([value, label]) => ({ value, label }))}
          onChange={(v) => setType(v as WalletType)}
        />
        <Field label="Saldo awal (Rp)" numeric value={opening} onChange={setOpening} />
      </FormGroup>
      <FormGroup title="Tampilan dompet">
        <Appearance {...{ icon, color, setColor, setIcon }} />
      </FormGroup>
    </>
  );
  if (first) {
    return (
      <Page
        first
        title="Dompet pertama"
        subtitle="Mulai dengan saldo yang Anda miliki hari ini. Semua catatan disimpan di perangkat ini."
      >
        {fields}
        {!demo && <Button label="Pulihkan cadangan" onPress={beginRestore} />}
        <Feedback message={error} />
        <Button primary disabled={busy} label="Mulai mencatat" onPress={() => run(submit)} />
      </Page>
    );
  }
  return (
    <FinanceForm
      title={old ? 'Ubah dompet' : 'Tambah dompet'}
      label="Simpan dompet"
      busy={busy}
      error={error}
      onSave={() => run(submit)}
    >
      {fields}
    </FinanceForm>
  );
}
