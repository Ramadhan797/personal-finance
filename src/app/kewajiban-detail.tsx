import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Page, Feedback, ui, useAction } from '../components/controls';
import { useHome } from '../hooks/useHome';
import { outstanding, debtStatus } from '../domain/obligations';
import { formatRupiah as rp } from '../utils/rupiah';
export default function ObligationDetail() {
  const { book, save, today } = useHome(),
    { id, history } = useLocalSearchParams<{ id: string; history?: string }>(),
    o = book.obligations.find((o) => o.id === id);
  const a = useAction(),
    [cancel, setCancel] = useState('');
  if (!o)
    return (
      <Page title="Detail">
        <Text style={ui.text}>Catatan tidak ditemukan.</Text>
      </Page>
    );
  const debt = o.kind === 'debt',
    left = outstanding(book, o),
    payments = book.payments
      .filter((p) => p.obligation_id === id)
      .sort((a, b) => b.paid.localeCompare(a.paid) || b.created_at - a.created_at);
  if (history)
    return (
      <Page title="Riwayat pembayaran" subtitle={o.title}>
        {!payments.length && <Text style={ui.muted}>Belum ada pembayaran.</Text>}
        {payments.map((p) => (
          <View key={p.id} style={ui.card}>
            <Text style={ui.label}>
              {p.paid} · {book.wallets.find((w) => w.id === p.wallet_id)?.name}
              {p.archived ? ' · Dibatalkan' : ''}
            </Text>
            <Text style={ui.title}>Pokok {rp(p.principal)}</Text>
            <Text style={ui.text}>
              Bunga {rp(p.interest)} · Biaya {rp(p.fee)}
            </Text>
            {!p.archived && !o.archived && (
              <>
                <Button
                  label="Edit pembayaran"
                  onPress={() =>
                    router.push({ pathname: '/pembayaran', params: { id, payment: p.id } })
                  }
                />
                {cancel === p.id ? (
                  <>
                    <Text style={ui.text}>
                      Batalkan pembayaran dan kembalikan mutasi dompet terkait?
                    </Text>
                    <Button
                      disabled={a.busy}
                      danger
                      label="Ya, batalkan pembayaran"
                      onPress={() =>
                        a.run(async () => {
                          await save({
                            type: 'payment-void',
                            id: p.id,
                            expectedUpdatedAt: p.updated_at,
                          });
                          setCancel('');
                        })
                      }
                    />
                    <Button label="Kembali" onPress={() => setCancel('')} />
                  </>
                ) : (
                  <Button label="Batalkan pembayaran" onPress={() => setCancel(p.id)} />
                )}
              </>
            )}
          </View>
        ))}
        <Feedback message={a.error} />
      </Page>
    );
  return (
    <Page title={debt ? 'Detail utang' : 'Detail piutang'}>
      <View style={ui.card}>
        <Text style={ui.label}>{debtStatus(book, o, today)}</Text>
        <Text style={ui.heading}>{o.title}</Text>
        <Text style={ui.text}>{o.party}</Text>
        <Text style={ui.label}>Sisa pokok</Text>
        <Text style={ui.accent}>{rp(left)}</Text>
        <Text style={ui.text}>Pokok awal {rp(o.principal)}</Text>
      </View>
      <Text style={ui.text}>
        Mulai {o.opened}
        {o.due ? ' · Jatuh tempo ' + o.due : ''}
      </Text>
      <Text style={ui.muted}>
        {o.wallet_id
          ? (debt ? 'Diterima di ' : 'Disalurkan dari ') +
            book.wallets.find((w) => w.id === o.wallet_id)?.name
          : 'Catatan lama tanpa mutasi pencairan.'}
      </Text>
      {o.installment > 0 && <Text style={ui.text}>Cicilan acuan {rp(o.installment)}</Text>}
      {!!o.notes && <Text style={ui.text}>{o.notes}</Text>}
      {!o.archived && (
        <Button
          primary
          label="Catat pembayaran"
          onPress={() => router.push({ pathname: '/pembayaran', params: { id } })}
        />
      )}
      <Button
        label="Riwayat pembayaran"
        onPress={() => router.push({ pathname: '/kewajiban-detail', params: { id, history: '1' } })}
      />
      {!o.archived && (
        <Button
          label="Edit catatan"
          onPress={() => router.push({ pathname: '/kewajiban-form', params: { id } })}
        />
      )}
      <Button
        label={o.archived ? 'Pulihkan catatan' : 'Arsipkan catatan'}
        disabled={a.busy}
        onPress={() =>
          a.run(async () => {
            await save({
              type: 'obligation-status',
              id,
              archived: !o.archived,
              expectedUpdatedAt: o.updated_at,
            });
          })
        }
      />
      <Feedback message={a.error} />
    </Page>
  );
}
