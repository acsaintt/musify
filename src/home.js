// Página inicial: artistas pop em destaque (sem Taylor Swift).
export const POP_ARTISTS = ['Beyoncé', 'Justin Bieber', 'Dua Lipa', 'Ariana Grande', 'The Weeknd', 'Billie Eilish', 'Rihanna', 'Bruno Mars', 'Olivia Rodrigo', 'Sabrina Carpenter'];

const norm = (s = '') => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Mantém só faixas do artista pedido, sem títulos repetidos.
export function pickTracks(tracks, name, n = 2) {
  const seen = new Set();
  return tracks
    .filter((t) => norm(t.artist).includes(norm(name)))
    .filter((t) => !seen.has(norm(t.title)) && seen.add(norm(t.title)))
    .slice(0, n);
}

// Alterna as faixas entre artistas para a grade ter variedade.
export function interleave(lists) {
  const out = [];
  const max = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < max; i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}
