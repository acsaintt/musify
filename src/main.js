import { search } from './api.js';
import { fetchSpotify, fetchSpotifyArtists, enrichTracks } from './spotify.js';
import { POP_ARTISTS, pickTracks, interleave } from './home.js';
import { createQueue, current, next, prev, toggleShuffle } from './queue.js';

const $ = (id) => document.getElementById(id);
const audio = $('audio');
let queue = createQueue();

audio.volume = 0.8;

async function load(term, label) {
  $('status').textContent = 'Carregando…';
  $('title').textContent = label ?? `Resultados para “${term}”`;
  try {
    const [tracks, sp] = await Promise.all([search(term), fetchSpotify(term).catch(() => null)]);
    queue = { ...createQueue(sp ? enrichTracks(tracks, sp) : tracks), shuffle: queue.shuffle };
    renderArtists(sp?.artists ?? []);
    $('status').textContent = tracks.length ? '' : 'Nenhuma música encontrada.';
    render();
  } catch (e) {
    $('status').textContent = 'Não foi possível carregar. Tente novamente.';
  }
}

async function loadHome() {
  $('status').textContent = 'Carregando…';
  $('title').textContent = 'Em alta no pop';
  try {
    const [lists, sp] = await Promise.all([
      Promise.all(POP_ARTISTS.map((n) => search(n, undefined, 4).then((r) => pickTracks(r, n, 2)).catch(() => []))),
      fetchSpotifyArtists(POP_ARTISTS).catch(() => null),
    ]);
    queue = { ...createQueue(interleave(lists)), shuffle: queue.shuffle };
    $('status').textContent = queue.tracks.length ? '' : 'Não foi possível carregar. Tente novamente.';
    render();
    renderArtists(sp?.artists ?? []);
  } catch (e) {
    $('status').textContent = 'Não foi possível carregar. Tente novamente.';
  }
}

function renderArtists(artists) {
  const box = $('artists');
  box.hidden = artists.length === 0;
  box.replaceChildren(...artists.map((a) => {
    const d = document.createElement('div');
    d.className = 'artist';
    d.innerHTML = '<button><img alt=""><strong></strong></button><a target="_blank" rel="noopener">Abrir no Spotify ↗</a>';
    d.querySelector('img').src = a.image;
    d.querySelector('strong').textContent = a.name;
    d.querySelector('button').onclick = () => load(a.name);
    d.querySelector('a').href = a.url;
    return d;
  }));
}

function render() {
  const grid = $('grid');
  grid.replaceChildren(...queue.tracks.map((t, i) => {
    const b = document.createElement('button');
    b.className = 'card';
    b.dataset.index = i;
    b.innerHTML = '<img alt=""><strong></strong><small></small>';
    b.querySelector('img').src = t.cover;
    b.querySelector('strong').textContent = t.title;
    b.querySelector('small').textContent = t.artist;
    b.addEventListener('click', () => { queue = { ...queue, index: i }; play(); });
    return b;
  }));
}

function play() {
  const t = current(queue);
  if (!t) return;
  audio.src = t.preview;
  audio.play();
  $('np-title').textContent = t.title;
  $('np-artist').textContent = t.artist;
  $('cover').src = t.cover;
  $('cover').hidden = false;
  document.querySelectorAll('.card').forEach((c) => c.classList.toggle('active', +c.dataset.index === queue.index));
  document.title = `${t.title} • Musify`;
}

$('play').onclick = () => {
  if (!audio.src) return play();
  audio.paused ? audio.play() : audio.pause();
};
$('next').onclick = () => { queue = next(queue); play(); };
$('prev').onclick = () => { queue = prev(queue); play(); };
$('shuffle').onclick = () => {
  queue = toggleShuffle(queue);
  $('shuffle').setAttribute('aria-pressed', queue.shuffle);
};
$('volume').oninput = (e) => { audio.volume = e.target.value; };
$('progress').oninput = (e) => { if (audio.duration) audio.currentTime = (e.target.value / 100) * audio.duration; };
audio.onplay = () => { $('play').textContent = '⏸'; };
audio.onpause = () => { $('play').textContent = '▶'; };
audio.onended = () => { queue = next(queue); play(); };
audio.ontimeupdate = () => { if (audio.duration) $('progress').value = (audio.currentTime / audio.duration) * 100; };

let timer;
$('search').addEventListener('input', (e) => {
  clearTimeout(timer);
  const term = e.target.value.trim();
  if (term.length > 1) timer = setTimeout(() => load(term), 400);
});
document.querySelectorAll('.sidebar a').forEach((a) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    a.dataset.term === 'home' ? loadHome() : load(a.dataset.term, a.textContent);
  }));
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); $('play').click(); }
});

loadHome();
