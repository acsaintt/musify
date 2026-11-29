# 🎧 Musify

Clone do Spotify feito com **JavaScript puro (ES Modules)**. Busca músicas, toca previews de 30 segundos, controla fila, volume e modo aleatório.

[![CI](https://github.com/SEU-USUARIO/musify/actions/workflows/ci.yml/badge.svg)](https://github.com/SEU-USUARIO/musify/actions)

🔗 **Demo online:** https://SEU-DEPLOY.vercel.app  <!-- troque após o deploy -->

![Musify](docs/screenshot.png) <!-- adicione um print em docs/screenshot.png -->

## ✨ Funcionalidades

- Busca de músicas com debounce
- Player com play/pause, próxima, anterior, barra de progresso e volume
- Modo aleatório e avanço automático da fila
- Atalho de teclado: `Espaço` para tocar/pausar
- Layout responsivo com tema escuro

## 🛠 Tecnologias

HTML, CSS, JavaScript (ES Modules) · [iTunes Search API](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/) (gratuita, sem chave) · Node `node:test` · GitHub Actions · Docker + Nginx

## 🚀 Como rodar

### Local
```bash
git clone https://github.com/SEU-USUARIO/musify.git
cd musify
npm start        # abre em http://localhost:8080
```

### Docker
```bash
docker compose up --build   # http://localhost:8080
```

## ✅ Testes
```bash
npm test
```
A lógica da fila (`src/queue.js`) e a camada de API (`src/api.js`) são funções puras/injetáveis, cobertas por testes. O CI roda os testes e o build da imagem Docker a cada push e PR.

## 📁 Estrutura
```
index.html
src/
  api.js       # busca e normalização dos dados
  queue.js     # lógica da fila (next, prev, shuffle)
  main.js      # interface e eventos
  styles.css
test/          # testes automatizados
Dockerfile
.github/workflows/ci.yml
```

## ☁️ Deploy

- **Vercel:** importe o repositório em vercel.com/new (projeto estático, sem build).
- **Render:** *New → Static Site*, publish directory `.`.

## 🗺 Próximos passos
Playlists salvas (localStorage), letras, favoritar músicas, PWA.

## 📄 Licença
MIT
