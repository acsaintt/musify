import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POP_ARTISTS, pickTracks, interleave } from '../src/home.js';

test('lista inclui Beyoncé e Justin Bieber, mas não Taylor Swift', () => {
  assert.ok(POP_ARTISTS.includes('Beyoncé'));
  assert.ok(POP_ARTISTS.includes('Justin Bieber'));
  assert.ok(!POP_ARTISTS.some((a) => /taylor/i.test(a)));
});

test('pickTracks ignora acentos, outros artistas e títulos repetidos', () => {
  const t = [
    { title: 'A', artist: 'Beyonce' },
    { title: 'a', artist: 'Beyonce' },
    { title: 'B', artist: 'Outro' },
    { title: 'C', artist: 'Beyoncé' },
  ];
  assert.deepEqual(pickTracks(t, 'Beyoncé', 5).map((x) => x.title), ['A', 'C']);
});

test('interleave alterna entre as listas', () => {
  assert.deepEqual(interleave([[1, 2], [3], [4, 5]]), [1, 3, 4, 2, 5]);
});
