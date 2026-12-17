# Story Maker

Seção criada em 17/12/2026 a pedido da pessoa. Fale em português simples, sem jargão; a pessoa tem pouca paciência: seja direta.
Leia antes: `CLAUDE.md`, `departamentos/LEIA-ME.md` (o jeito que a pessoa gosta de trabalhar), a marca em `departamentos/design/marca-ianmour/LEIA-ME.md` e as fichas em `estilo/clientes/`.

## Para que serve
Tirar dos ombros da pessoa o trabalho de postar stories: **criar e (quando configurado) postar sozinho** os stories dela e dos clientes. Ela disse: "não quero linha de pensamento, quero que alguém faça".

## O que já foi combinado (conversa na aba de Ideias, 02/12/2026)
- Caminho oficial e grátis: a **API do Instagram (Meta)** publica stories (imagem e vídeo) em conta **profissional** (criador ou comercial). Configuração de uma vez só: criar um "app" grátis no site de desenvolvedores da Meta, ligar a conta e salvar a chave num cartão seguro (request_credential) — a chave nunca passa pela conversa. Ainda NÃO foi configurado.
- O que a API **não** faz: figurinhas interativas (link, enquete, caixinha, marcação de pessoas) e **música da biblioteca do Instagram**. O Instagram também não deixa pôr figurinha depois de postado.
- Divisão combinada: o Claude cria e posta a maioria; os stories que precisam de link/música da biblioteca/enquete/marcação o Claude faz a arte pronta e manda para a pessoa postar e colar a figurinha (≈30 s cada).
- Música: só dentro do próprio vídeo e **livre de direitos** (música famosa pode ser silenciada). Lembrete do CLAUDE.md: a pessoa **não quer música de fundo** nos vídeos dela; efeitos sonoros ela ama.
- Não usar login/senha da pessoa nem robô se passando por pessoa no Instagram (risco de bloqueio da conta e contra as regras).
- A mídia precisa estar num link público para a API buscar: dá para usar o próprio site do app (ianmour.netlify.app), com pedido de autorização antes.

## Combinados (17/12/2026)
- **Primeiro trabalho:** stories de um cliente dela (o dono do perfil; evento do SEBRAE "Projeto Plantas & Flores Ornamentais Temperadas"). Ela fotografa e edita as fotos; o gargalo é **montar e postar**.
- **O que o Story Maker entrega agora:** cada story já pronto em **1080×1920 (9:16)**, só faltando ela pôr a música no Instagram e postar. Postagem automática (API da Meta) fica para depois.
- **Só foto, sem texto nenhum.** Nada de legenda, título ou figurinha na arte (música e marcações ela põe no app).
- **Foto vertical** → story sozinha, tela cheia.
- **Fotos horizontais** (a maioria) → diagramar juntas: 2 empilhadas (metade/metade) ou 3 empilhadas (terços), coladas uma na outra, sem borda nem margem, preenchendo a tela toda. Variar a montagem ao longo da sequência ("coisinhas diferentes").
- Montagens que ela usa: **close da pessoa em cima + placa/logo do evento embaixo**; **close de quem fala + plano geral do público**; **2 ou 3 ângulos da mesma palestra**; **logo do evento no meio entre duas fotos, com sombra atrás** (para disfarçar a emenda).
- Vídeo dela pode levar a **logo do evento** por cima (logo branca com sombra na parte de baixo).
- Ela manda **todas** as fotos do evento, inclusive as já postadas: comparar com `referencias/evento-plantas-e-flores/ja-postado-*.png` e **montar só as que ainda não foram usadas**.
- Referência visual dos stories já feitos: `referencias/evento-plantas-e-flores/`.
