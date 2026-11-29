// Busca músicas na iTunes Search API (gratuita, sem chave, com previews de 30s).
export function normalize(item) {
  return {
    id: item.trackId,
    title: item.trackName,
    artist: item.artistName,
    album: item.collectionName ?? '',
    cover: (item.artworkUrl100 ?? '').replace('100x100', '400x400'),
    preview: item.previewUrl,
  };
}

export async function search(term, fetchImpl = fetch, limit = 24) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=${limit}&country=BR`;
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`Erro ${res.status} ao buscar músicas`);
  const data = await res.json();
  return data.results.filter((r) => r.previewUrl).map(normalize);
}
