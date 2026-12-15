# motor/ — Shorts de blocos do Hoppity Nook

Histórias "In this town, every X turns into a Y" com bonecos de blocos próprios (estilo aprovado pelo Victor em 2026-12-15).
Tudo grátis e na nuvem, sem Claude: Gemini escreve, Kokoro narra, Chrome headless desenha com three.js, a API do YouTube publica.

- `gerar.py`: sorteia objeto (8), gatilho, lugar (3), estação (4), roupas; o Gemini escreve 48 falas (uma por tomada de `slots.json`).
- `audio.py`: narração Kokoro + tempos por palavra (Whisper). `mix.py`: música e efeitos em numpy.
- `engine.mjs` (bonecos, cidade, sala, torre, objetos), `shots.mjs` (48 tomadas), `main.mjs` (legendas), `render.mjs` (quadros -> mp4).
- `linha.py`: roda tudo e publica (`--publicar`). Liga/desliga em `ligado.json`. Histórico: `feitos.json`, `publicados.jsonl`.
- Segredo do repositório: `ENV_FILES` (base64 de um tar.gz com `publicador/.env`: YOUTUBE_* e GEMINI_API_KEY).

Teste local de imagem: `npm i && node render.mjs stills /tmp/folha.jpg all 0.6` (precisa de `story.json` e `words.json`).
