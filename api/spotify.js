// Função serverless (Vercel). O Client Secret fica só no servidor, nunca no navegador.
import { normalizeSpotify } from '../src/spotify.js';

let cached = { token: null, expires: 0 };

async function getToken() {
  if (cached.token && Date.now() < cached.expires) return cached.token;
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
  if (!id || !secret) throw new Error('Credenciais do Spotify não configuradas');
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error('Falha ao autenticar no Spotify');
  const { access_token, expires_in } = await res.json();
  cached = { token: access_token, expires: Date.now() + (expires_in - 60) * 1000 };
  return access_token;
}

export default async function handler(req, res) {
  const q = (req.query?.q ?? '').toString().trim();
  const names = (req.query?.artists ?? '').toString().split(',').map((n) => n.trim()).filter(Boolean).slice(0, 12);
  if (!q && names.length === 0) return res.status(400).json({ error: 'Informe q ou artists' });
  try {
    const token = await getToken();
    const headers = { Authorization: `Bearer ${token}` };
    const api = (term, type, limit) =>
      fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(term)}&type=${type}&limit=${limit}&market=BR`, { headers });
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

    if (names.length) {
      // Um artista por nome (o primeiro resultado da busca).
      const found = await Promise.all(names.map(async (n) => {
        const r = await api(n, 'artist', 1);
        return r.ok ? normalizeSpotify(await r.json()).artists[0] : null;
      }));
      return res.status(200).json({ artists: found.filter(Boolean), tracks: [] });
    }

    // A busca do Spotify aceita no máximo 10 resultados por página.
    const r = await api(q, 'track,artist', 10);
    if (!r.ok) return res.status(r.status).json({ error: 'Erro na API do Spotify' });
    res.status(200).json(normalizeSpotify(await r.json()));
  } catch (e) {
    res.status(503).json({ error: e.message });
  }
}
