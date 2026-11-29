// Metadados do Spotify (imagens e artistas) via função serverless /api/spotify.
// O áudio continua vindo da iTunes API, pois o Spotify não fornece mais previews.
const pick = (images = []) => (images[1] ?? images[0])?.url ?? '';

export function normalizeSpotify(data) {
  return {
    artists: (data.artists?.items ?? []).map((a) => ({
      id: a.id,
      name: a.name,
      image: pick(a.images),
      url: a.external_urls?.spotify ?? '',
    })),
    tracks: (data.tracks?.items ?? []).map((t) => ({
      title: t.name,
      artists: t.artists.map((a) => a.name),
      cover: pick(t.album?.images),
      url: t.external_urls?.spotify ?? '',
    })),
  };
}

const clean = (s = '') => s.toLowerCase().replace(/[(\[].*?[)\]]/g, '').trim();

// Troca a capa das faixas do iTunes pela do Spotify quando encontra a mesma música.
export function enrichTracks(tracks, spotify) {
  return tracks.map((t) => {
    const m = spotify.tracks.find(
      (s) => clean(s.title) === clean(t.title) && s.artists.some((a) => clean(a) === clean(t.artist) || clean(t.artist).includes(clean(a))),
    );
    return m && m.cover ? { ...t, cover: m.cover, spotifyUrl: m.url } : t;
  });
}

export async function fetchSpotify(term, fetchImpl = fetch) {
  const res = await fetchImpl(`/api/spotify?q=${encodeURIComponent(term)}`);
  if (!res.ok) throw new Error('Spotify indisponível');
  return res.json();
}

export async function fetchSpotifyArtists(names, fetchImpl = fetch) {
  const res = await fetchImpl(`/api/spotify?artists=${encodeURIComponent(names.join(','))}`);
  if (!res.ok) throw new Error('Spotify indisponível');
  return res.json();
}
