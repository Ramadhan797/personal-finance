import assert from 'node:assert/strict';
import test from 'node:test';
import { createAssistant, capabilityStates } from '../src/services/ai/provider.ts';

function setup(probe = async () => 'unsupported-platform') {
  const session = new AbortController();
  return { session, provider: createAssistant(probe, session.signal, () => true) };
}
test('semua kemampuan perangkat tetap memakai aturan luring', async () => {
  for (const device of capabilityStates) {
    const { provider } = setup(async () => device);
    assert.equal(await provider.isAvailable(), true);
    assert.deepEqual(await provider.availability(), {
      device,
      provider: 'rules',
      inference: 'not-installed',
    });
  }
  assert.equal(
    (
      await setup(async () => {
        throw Error();
      }).provider.availability()
    ).device,
    'unknown',
  );
});
test('usulan rupiah deterministik wajib ditinjau', async () => {
  const { provider } = setup();
  const text = 'Beli kopi Rp25.000';
  const draft = await provider.suggestTransaction(text);
  assert.deepEqual(draft, {
    source: 'rules',
    requiresConfirmation: true,
    title: 'Beli kopi',
    kind: 'expense',
    categoryId: null,
    walletId: null,
    targetWalletId: null,
    date: null,
    amount: 25000,
  });
  assert.deepEqual(await provider.suggestTransaction(text), draft);
  assert.equal((await provider.suggestTransaction('Gaji Rp5.000.000')).kind, 'income');
  for (const t of [
    'kopi 25.00',
    'kopi Rp0',
    'bayar -100',
    'kopi 10.000 dan 20.000',
    'kopi 9007199254740992',
    'kopi 25,50',
    'kopi',
  ])
    assert.equal((await provider.suggestTransaction(t)).amount, null);
  for (const t of ['', 'a'.repeat(300), 'bayar\n100'])
    await assert.rejects(provider.suggestTransaction(t));
});
test('permintaan dan sesi yang berakhir membuang hasil tertunda', async () => {
  const { provider, session } = setup();
  const request = new AbortController();
  const draft = provider.suggestTransaction('Bayar 5000', request.signal);
  request.abort();
  await assert.rejects(draft, /berakhir/);
  const status = provider.availability();
  session.abort();
  await assert.rejects(status, /berakhir/);
  assert.equal(await provider.isAvailable(), false);
  await assert.rejects(provider.suggestTransaction('Bayar 5000'));
  await assert.rejects(
    createAssistant(
      async () => 'capable',
      new AbortController().signal,
      () => false,
    ).suggestTransaction('Gaji'),
  );
});

const sample = 'Kopi dibayar Rp25.000';
const generated = { title: 'Kopi', amountText: 'Rp25.000', kind: 'expense' };
const nativeProvider = (infer, device = 'capable') =>
  createAssistant(
    async () => device,
    new AbortController().signal,
    () => true,
    infer,
  );

test('generasi terstruktur menjadi draf berlabel dengan bukti yang cocok', async () => {
  const p = nativeProvider(async (text) => {
    assert.equal(text, sample);
    return generated;
  });
  assert.equal((await p.availability()).provider, 'apple-foundation-models');
  assert.deepEqual(await p.suggestTransaction(sample), {
    title: 'Kopi',
    amount: 25000,
    kind: 'expense',
    categoryId: null,
    walletId: null,
    targetWalletId: null,
    date: null,
    requiresConfirmation: true,
    source: 'apple-foundation-models',
  });
});
test('output rusak, nominal berbeda, rincian tambahan, arah dan judul rekaan kembali ke aturan', async () => {
  for (const output of [
    null,
    '{}',
    {},
    { ...generated, amountText: 'Rp250.000' },
    { ...generated, kind: 'income' },
    { ...generated, kind: 'transfer' },
    { ...generated, title: 'Minuman' },
    { ...generated, title: 'opi' },
    { ...generated, walletId: 'x' },
    { ...generated, categoryId: 'y' },
  ]) {
    assert.equal(
      (await nativeProvider(async () => output).suggestTransaction(sample)).source,
      'rules',
    );
  }
  assert.equal(
    (
      await nativeProvider(async () => {
        throw Error();
      }).suggestTransaction(sample)
    ).source,
    'rules',
  );
});
test('nominal ambigu dan perangkat atau bahasa yang tidak mendukung melewati inferensi', async () => {
  let calls = 0;
  const infer = async () => {
    calls++;
    return generated;
  };
  for (const device of capabilityStates.filter((s) => s !== 'capable')) {
    assert.equal((await nativeProvider(infer, device).suggestTransaction(sample)).source, 'rules');
  }
  for (const text of [
    'Kopi Rp1.5',
    'Kopi Rp0',
    'Kopi Rp25.000 dan 30.000',
    'Kopi 99999999999999999',
    'Kopi USD 25000',
    'Kopi sekitar Rp25.000',
    'Kopi lima ribu atau Rp25.000',
    'USD untuk kopi 25000',
  ]) {
    assert.equal((await nativeProvider(infer).suggestTransaction(text)).amount, null);
  }
  assert.equal(calls, 0);
});
test('sesi dan permintaan membatalkan operasi native dan membuang hasil terlambat', async () => {
  for (const cancelSession of [false, true]) {
    const session = new AbortController(),
      request = new AbortController();
    const started = Promise.withResolvers(),
      response = Promise.withResolvers();
    let nativeSignal;
    const p = createAssistant(
      async () => 'capable',
      session.signal,
      () => true,
      async (_, signal) => {
        nativeSignal = signal;
        started.resolve();
        return response.promise;
      },
    );
    const result = p.suggestTransaction(sample, request.signal);
    await started.promise;
    (cancelSession ? session : request).abort();
    await assert.rejects(result, /berakhir/);
    assert.equal(nativeSignal.aborted, true);
    response.resolve(generated);
  }
});
