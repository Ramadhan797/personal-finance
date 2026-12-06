import test from 'node:test';
import assert from 'node:assert/strict';
import { minutes, intervals, expired } from '../src/security/session.ts';
test('batas kunci segera, 1, 5, 15 menit, jam mundur dan preferensi tidak valid', () => {
  for (const n of intervals) {
    assert.equal(minutes(String(n)), n);
    assert.equal(expired(100, 100 + n * 60000, 0, n), true);
    if (n) assert.equal(expired(100, 100 + n * 60000 - 1, 0, n), false);
    assert.equal(expired(100, 100, n * 60000, n), true);
  }
  assert.equal(expired(100, 99, 0, 15), true);
  assert.equal(minutes('rusak'), 0);
});
