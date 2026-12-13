import { useState } from 'react';
import { randomUUID } from 'expo-crypto';
import { useHome } from '../hooks/useHome';
import { availableCategory, icons, palette, orderedCategories } from '../domain/catalog';
import type { Kind } from '../types/finance';
import { Field, Pick, useAction, back } from '../components/controls';
import { FinanceForm, FormGroup } from './FinanceForm';
import { Appearance } from '../components/Appearance';
export function CategoryForm({
  id,
  kind: initial = 'expense',
  finish,
  cancel,
}: {
  id?: string;
  kind?: Kind;
  finish?: (id: string) => void;
  cancel?: () => void;
}) {
  const { book, save } = useHome(),
    old = book.categories.find((c) => c.id === id);
  const [expectedUpdatedAt] = useState(old?.updated_at);
  const [key] = useState(() => id ?? randomUUID()),
    [name, setName] = useState(old?.name ?? ''),
    [kind, setKind] = useState<Kind>(old?.kind ?? initial),
    [parent, setParent] = useState(old?.parent_id ?? '');
  const [icon, setIcon] = useState(old?.icon ?? icons[0]),
    [color, setColor] = useState(old?.color ?? palette[0]);
  const action = useAction();
  const parents = orderedCategories(
    book.categories.filter(
      (c) => c.kind === kind && c.id !== id && availableCategory(c, book.categories),
    ),
  );
  async function submit() {
    await save({
      type: 'category',
      edit: !!id,
      expectedUpdatedAt,
      value: { id: key, name, kind, parent_id: parent || null, icon, color, position: 0 },
    });
    if (finish) finish(key);
    else back();
  }
  return (
    <FinanceForm
      title={old ? 'Ubah kategori' : 'Tambah kategori'}
      onBack={cancel}
      label="Simpan kategori"
      busy={action.busy}
      error={action.error}
      onSave={() => action.run(submit)}
    >
      <FormGroup title="Rincian kategori">
        <Field label="Nama kategori" value={name} onChange={setName} />
        {!old && !finish && (
          <Pick
            label="Jenis kategori"
            value={kind}
            options={[
              { value: 'expense', label: 'Pengeluaran' },
              { value: 'income', label: 'Pemasukan' },
            ]}
            onChange={(v) => {
              setKind(v as Kind);
              setParent('');
            }}
          />
        )}
        <Pick
          label="Kategori induk"
          value={parent}
          options={[
            { value: '', label: 'Kategori utama' },
            ...parents.map((c) => ({ value: c.id, label: c.name })),
          ]}
          onChange={setParent}
        />
      </FormGroup>
      <FormGroup title="Tampilan kategori">
        <Appearance {...{ icon, color, setColor, setIcon }} />
      </FormGroup>
    </FinanceForm>
  );
}
