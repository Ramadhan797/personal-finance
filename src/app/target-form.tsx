import { useState } from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { useHome } from '../hooks/useHome';
import { Page, Button, Field, Feedback, Pick, back, ui, useAction } from '../components/controls';
import { Appearance } from '../components/Appearance';
import { priorities } from '../components/GoalCard';
import { parseRupiah } from '../utils/rupiah';
export default function GoalForm() {
  const { book, save } = useHome(),
    { id } = useLocalSearchParams<{ id?: string }>(),
    g = book.goals.find((g) => g.id === id);
  const [key] = useState(() => id ?? randomUUID()),
    [version] = useState(g?.updated_at),
    [name, setName] = useState(g?.name ?? ''),
    [amount, setAmount] = useState(String(g?.target ?? '')),
    [due, setDue] = useState(g?.due ?? ''),
    [description, setDescription] = useState(g?.description ?? ''),
    [priority, setPriority] = useState(g?.priority ?? 'normal'),
    [wallet, setWallet] = useState(g?.wallet_id ?? ''),
    [icon, setIcon] = useState(g?.icon ?? '◆'),
    [color, setColor] = useState(g?.color ?? '#E3B53C');
  const a = useAction();
  if (id && (!g || g.archived))
    return (
      <Page title="Edit target">
        <Text style={ui.text}>Target tidak tersedia.</Text>
      </Page>
    );
  return (
    <Page title={id ? 'Edit target' : 'Tambah target'}>
      <Field label="Nama target" value={name} onChange={setName} />
      <Field numeric label="Target (Rp)" value={amount} onChange={setAmount} />
      <Field
        label="Tanggal target (opsional)"
        placeholder="YYYY-MM-DD"
        value={due}
        onChange={setDue}
      />
      <Pick
        label="Prioritas"
        value={priority}
        options={Object.entries(priorities).map(([value, label]) => ({ value, label }))}
        onChange={(v) => setPriority(v as keyof typeof priorities)}
      />
      <Pick
        label="Dompet pilihan"
        value={wallet}
        options={[
          { value: '', label: 'Tanpa pilihan' },
          ...book.wallets
            .filter((w) => !w.archived || w.id === wallet)
            .map((w) => ({ value: w.id, label: w.name })),
        ]}
        onChange={setWallet}
      />
      <Field label="Deskripsi" value={description} onChange={setDescription} />
      <Appearance {...{ icon, setIcon, color, setColor }} />
      <Feedback message={a.error} />
      <Button
        primary
        label="Simpan target"
        disabled={a.busy}
        onPress={() =>
          a.run(async () => {
            const target = parseRupiah(amount);
            if (!target) throw new Error('Isi nominal target yang valid.');
            await save({
              type: 'goal',
              expectedUpdatedAt: version,
              value: {
                id: key,
                name,
                target,
                due: due.trim() || null,
                description,
                priority,
                wallet_id: wallet || null,
                icon,
                color,
              },
            });
            back();
          })
        }
      />
    </Page>
  );
}
