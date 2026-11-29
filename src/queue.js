// Lógica pura da fila de reprodução (fácil de testar).
export function createQueue(tracks = [], index = 0) {
  return { tracks, index, shuffle: false };
}

export function current(q) {
  return q.tracks[q.index] ?? null;
}

export function next(q, random = Math.random) {
  const n = q.tracks.length;
  if (n === 0) return q;
  if (q.shuffle && n > 1) {
    let i;
    do { i = Math.floor(random() * n); } while (i === q.index);
    return { ...q, index: i };
  }
  return { ...q, index: (q.index + 1) % n };
}

export function prev(q) {
  const n = q.tracks.length;
  if (n === 0) return q;
  return { ...q, index: (q.index - 1 + n) % n };
}

export function toggleShuffle(q) {
  return { ...q, shuffle: !q.shuffle };
}
