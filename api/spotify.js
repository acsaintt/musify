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
  if (!q) return res.status(400).json({ error: 'Parâmetro q é obrigatório' });
  try {
    const token = await getToken();
    // A busca do Spotify aceita no máximo 10 resultados por página.
    const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track,artist&limit=10&market=BR`;
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return res.status(r.status).json({ error: 'Erro na API do Spotify' });
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).json(normalizeSpotify(await r.json()));
  } catch (e) {
    res.status(503).json({ error: e.message });
  }
}
