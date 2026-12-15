# hoppitynook-studio

Estúdio na nuvem do canal infantil **Hoppity Nook** ([@HoppityNook](https://www.youtube.com/@HoppityNook)).

Estado: **desligado**. O canal e a identidade estão prontos; o formato dos vídeos ainda não foi definido, então não há motor nem rotina agendada.

- `canal.json`: ficha do canal (nome, @, ID, público infantil, paleta).
- `modo.json`: liga/desliga (`ativo`, `publicar`). Só ligar com ordem do dono do canal.
- `branding/`: foto de perfil, banner, descrição e como refazer as artes.
- `motor/`: onde o motor de vídeos entra (ver `motor/README.md`).
- `.github/workflows/estudio.yml`: só disparo manual; não faz nada enquanto `modo.json` estiver desligado.

## Conteúdo para crianças
O canal é marcado como "feito para crianças". Todo envio precisa declarar isso, e os vídeos seguem as regras do YouTube para conteúdo infantil: sem anúncio personalizado, sem comentários, sem sino de notificação.
