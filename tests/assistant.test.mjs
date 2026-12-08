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
