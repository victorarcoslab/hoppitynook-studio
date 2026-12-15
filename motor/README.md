# motor/

Lugar do motor de vídeos do Hoppity Nook. Está vazio de propósito: o formato dos vídeos ainda não foi definido.

Quando o formato existir, o motor entra aqui seguindo o mesmo contrato do `motor2d/` dos outros canais
(por exemplo `hypothetical-studio`):

- `linha.py`: roteiro (Gemini) -> voz (Kokoro) -> render -> QA -> `publicar.py`.
- lê `../canal.json` (nome, voz, paleta, `made_for_kids`) e `../modo.json` (`ativo` / `publicar`).
- `publicar.py` precisa mandar `status.selfDeclaredMadeForKids = true` em todo envio.
- segredos do repositório: `GEMINI_API_KEY` (projeto Google próprio do canal) e `ENV_FILES` (token do YouTube).
