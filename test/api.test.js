import { test } from 'node:test';
import assert from 'node:assert/strict';
import { search, normalize } from '../src/api.js';

test('normalize ajusta a capa para 400x400', () => {
  const t = normalize({ trackId: 1, trackName: 'A', artistName: 'B', artworkUrl100: 'x/100x100bb.jpg', previewUrl: 'p' });
  assert.equal(t.cover, 'x/400x400bb.jpg');
});

test('search descarta resultados sem preview', async () => {
  const fake = async () => ({
    ok: true,
    json: async () => ({ results: [
      { trackId: 1, trackName: 'Com', artistName: 'X', previewUrl: 'p' },
      { trackId: 2, trackName: 'Sem', artistName: 'Y' },
    ] }),
  });
  const r = await search('x', fake);
  assert.equal(r.length, 1);
  assert.equal(r[0].title, 'Com');
});

test('search lança erro quando a API falha', async () => {
  await assert.rejects(search('x', async () => ({ ok: false, status: 500 })), /500/);
});
