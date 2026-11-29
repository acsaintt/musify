import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSpotify, enrichTracks, fetchSpotify } from '../src/spotify.js';

const raw = {
  artists: { items: [{ id: 'a1', name: 'Djavan', images: [{ url: 'big' }, { url: 'mid' }], external_urls: { spotify: 'https://open.spotify.com/artist/a1' } }] },
  tracks: { items: [{ name: 'Oceano', artists: [{ name: 'Djavan' }], album: { images: [{ url: 'cap640' }, { url: 'cap300' }] }, external_urls: { spotify: 'https://open.spotify.com/track/t1' } }] },
};

test('normalizeSpotify extrai artistas e faixas', () => {
  const r = normalizeSpotify(raw);
  assert.equal(r.artists[0].image, 'mid');
  assert.equal(r.tracks[0].cover, 'cap300');
});

test('normalizeSpotify aceita resposta vazia', () => {
  assert.deepEqual(normalizeSpotify({}), { artists: [], tracks: [] });
});

test('enrichTracks troca a capa quando a música coincide', () => {
  const out = enrichTracks([{ title: 'Oceano (Ao Vivo)', artist: 'Djavan', cover: 'itunes' }, { title: 'Outra', artist: 'X', cover: 'itunes' }], normalizeSpotify(raw));
  assert.equal(out[0].cover, 'cap300');
  assert.equal(out[1].cover, 'itunes');
});

test('fetchSpotify lança erro quando a função falha', async () => {
  await assert.rejects(fetchSpotify('x', async () => ({ ok: false })), /indisponível/);
});
