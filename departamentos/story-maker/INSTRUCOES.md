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

## Como montar (ferramenta)
`python3 _tecnico/scripts/montar-stories.py <roteiro.json> <pasta>` — roteiro em `_tecnico/stories/`. 1 foto = tela cheia, 2 = metades, 3 = terços; `x`/`y` escolhem o centro do recorte. Sempre gerar uma folha de conferência e olhar antes de entregar.

## Histórico
- 17/12/2026 — Plantas & Flores: 8 stories em `final/stories-plantas-e-flores/` (roteiro `_tecnico/stories/plantas-e-flores.json`). Ficaram de fora por repetição: IMG_3716 (canecas, igual à 3715), IMG_3768 (igual à 3767) e as já postadas.
- **Marca de IA (pergunta dela, 17/12):** os stories não levam marca de "feito com IA". O script só recorta e cola as fotos dela; o JPG sai sem nenhum dado escondido (sem C2PA, XMP ou EXIF; conferido). Ela posta direto, sem passar pelo Canva/Lightroom. Nunca usar gerador de imagem nos stories.
- **Entrega:** NÃO mandar .zip (ela não gosta, vai tudo para o app Arquivos). Mandar cada story como foto separada, na ordem de postar.
- **Fotos repetidas (pedido dela):** ela tira 2 cliques da mesma cena por precaução. Escolher só a melhor de cada cena; usar as duas só se forem posições/momentos diferentes. Foto ruim pode ficar de fora — não precisa usar todas.
- 17/12/2026 — Salto Alagoas (formatura, SEBRAE): 13 stories em `final/stories-salto-formatura/` (roteiro `_tecnico/stories/salto-formatura.json`). Verticais (troféu, baralho) foram sozinhas; as P&B foram juntas num story só.
- 17/12/2026 — Confraternização de Natal (SEBRAE): 10 stories em `final/stories-natal-sebrae/` (roteiro `_tecnico/stories/natal-sebrae.json`), 17 de 30 fotos (1 por cena). Foto vertical só sozinha quando o grupo cabe no corte em pé; se a turma ocupa a largura toda, usar a versão horizontal em dupla.
- **Formatos novos (17/12):** testei destaque 2/3, mosaico, fundo desfocado, polaroid e respiro branco — ela achou **horrível**. Ficar só no estilo dela: fotos coladas, sem borda, sem efeito. Não oferecer de novo.
- **Qualidade (17/12):** fotos enviadas pela conversa chegam comprimidas (≈2576 px, ~500 KB; o original do iPhone tem ~4000 px e vários MB). O story sai em 1080×1920 (tamanho máximo do Instagram), JPG qualidade 97 sem redução de cor. Para qualidade máxima: pedir que ela mande os originais pela pasta do Drive.
- 18/12/2026 — Premiação Selo Sebrae Referência em Atendimento: 137 fotos profissionais (câmera Sony, 2800 px) baixadas da pasta do Drive "Premio fotos" para `originais/premio-fotos/`. 19 stories em `final/stories-premio-selo-sebrae/` (roteiro `_tecnico/stories/premio-selo-sebrae.json`): abertura (troféu, salão, falas), 30 premiações com 3 por story (opção `zoom` 1.4 no script para aproximar o grupo), encerramento com as fotos de grupo. Uma foto por unidade premiada; o resto ficou de fora por ser repetição.
- **Premiação Selo Sebrae, versão 2 (18/12, pedido dela):** a primeira versão (3 premiações por story) ela achou horrível. Regras novas:
  - **Premiação/entrega = 2 fotos por story:** em cima o **estouro do confete**, embaixo a **foto posada com todo mundo** (mesmas pessoas, inclusive o diretor). Uma dupla por premiado.
  - **Abrir com os troféus:** 3 fotos deitadas mostrando os troféus, depois os troféus de perto (ouro sozinho, depois prata e bronze), depois um detalhe da decoração.
  - **Recorte pensado em cada foto:** pessoas centralizadas, nunca cortar cabeça. Medir onde estão as pessoas (folha com grade) e usar `x`/`y`/`zoom` por foto.
  - **Foto de grupo grande:** usar 3 fotos empilhadas (faixa larga), assim ninguém fica cortado nas pontas.
