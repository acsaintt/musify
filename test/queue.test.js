import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQueue, current, next, prev, toggleShuffle } from '../src/queue.js';

const tracks = [{ id: 1 }, { id: 2 }, { id: 3 }];

test('next avança e volta ao início no fim da fila', () => {
  const q = next(createQueue(tracks, 2));
  assert.equal(current(q).id, 1);
});

test('prev volta e dá a volta no início', () => {
  const q = prev(createQueue(tracks, 0));
  assert.equal(current(q).id, 3);
});

test('shuffle nunca repete a faixa atual', () => {
  const q = toggleShuffle(createQueue(tracks, 1));
  const seq = [0.4, 0.9];
  const r = next(q, () => seq.shift());
  assert.notEqual(r.index, 1);
});

test('fila vazia não quebra', () => {
  const q = createQueue([]);
  assert.equal(next(q), q);
  assert.equal(current(q), null);
});
