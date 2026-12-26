# Departamento: App da agência ("QG")

Fale em português, simples e sem jargão. A pessoa tem pouca paciência: seja direta.
Leia antes: `CLAUDE.md`, `departamentos/LEIA-ME.md` (seção "App da agência") e `departamentos/design/marca-ianmour/LEIA-ME.md` (cores, letras, símbolos em pixel).

## O que é
O app próprio da agência ianmour, no **estilo game da marca** (o real virando jogo: noite #0A0A14, rosa #FC3B7F, azul #0032A8, creme #FEF1CF; Anton, Silkscreen, Archivo; símbolos em pixel de `departamentos/design/marca-ianmour/simbolos/`).
O **cérebro é o Claude** nas abas: o app organiza, mostra e guarda. Nada pago ligado ao app.

## Primeira versão (base)
1. **Senha simples na entrada** (pedido da pessoa; não é segurança forte, então nada sensível de cliente no app).
2. **Tela inicial com os mundos** = departamentos: Ideias e planejamento, Roteiros, Design, Edição de vídeo, Propostas e apresentações. Cada mundo mostra o que já existe e o que ainda está "em construção".
3. **Clientes:** ficha de cada um (vem de `estilo/clientes/`), mês atual, status dos posts como placar/XP, pedidos pendentes. Primeiro cliente: Keylle Lima.
4. **Entregas dentro do app:** o planejamento de dezembro do Keylle (`departamentos/ideias-e-planejamento/keylle-lima/entregas/*.html`) abre lá dentro.
5. **"Sobre mim" só no final**, com a foto da pessoa (`departamentos/design/entregas/ianmour/marca/referencias/`), sem ser a cara do app.
6. **Instalável** na Tela de Início do iPhone/iPad (Safari → Compartilhar → Adicionar à Tela de Início) e do Android. Funciona em tela cheia.

## Regras de construção
- Feito de um jeito que dê para **empacotar depois para App Store e Play Store** sem refazer (a pessoa quer isso no futuro; contas de desenvolvedor são pagas, só quando ela decidir).
- O código do app fica em `departamentos/app-qg/app/`. Não mexer nos arquivos do app Nave Trance da raiz.
- Hospedagem grátis (GitHub Pages, Netlify ou Cloudflare): **pedir autorização** antes de criar qualquer conta ou publicar.
- Testar no tamanho de celular e de iPad antes de dizer que funciona.

## Situação
**Base 0.1 pronta em 22/11/2026** (feita na aba de Ideias, a pedido da pessoa), em `app/`:
- `index.html`, `app.css`, `app.js` (versão 0.3: entrada com senha; **menu lateral** como no app do Claude — fixo no iPad, abre no ☰ no iPhone — com Início, Departamentos, Clientes e Sobre mim/Sair no fim; cada departamento tem o botão **"Falar com o Claude"**, que abre a aba certa do Claude; visor que abre as entregas dentro do app).
- A navegação **não depende do endereço** (funciona dentro do visualizador da conversa). Entregas na prévia entram por `srcdoc` (links data: ficam brancos no visualizador).
- Links das abas do Claude ficam no campo `claude` de cada departamento em `dados.js`.
- `dados.js`: **é aqui que se atualiza** mundos (nível/status), clientes, meses e o "Sobre". Senha atual: números (definida pela pessoa em 22/11/2026; não escrever a senha em arquivos) (guardada embaralhada com cyrb53; para trocar, gerar o novo código e trocar `senha`).
- `simbolos.js` (cópia de `design/marca-ianmour/simbolos.js`), `icones/` (gerados do símbolo controle), `manifest.webmanifest` e `sw.js` (instalável e abre sem internet).
- `entregas/`: cópias das páginas entregues (ex.: planejamento do Keylle). Ao gerar uma entrega nova, copiar para cá e acrescentar no `dados.js`.
- O placar (aprovados, postados, gravações) lê o que foi marcado na página do planejamento **no mesmo aparelho**.
- Prévia num arquivo só (para mandar na conversa): `python3 _tecnico/scripts/app-previa.py` → `departamentos/app-qg/ianmour - previa.html`.
- Falta: foto do "Sobre" (a pessoa manda o arquivo), publicar num link grátis (pedir autorização), senha definitiva.

- **Publicação:** `netlify.toml` na raiz do repositório publica só `departamentos/app-qg/app` no Netlify (conta grátis da pessoa, ligada ao GitHub, branch `claude/video-editor-setup-mkodfr`). Cada push atualiza o app sozinho.

- Carrossel do início = avisos do festival. Vem do guia: cada parte do guia tem um campo `aviso` (frase curta) e pode ter `foto` (número da foto). Tocar no cartão abre o guia naquela parte. Passa sozinho a cada 4,5 s e para 8 s quando a pessoa mexe. (v36)
- Patrocinador: `patrocinadores: [{ id, nome, chamada, texto, logo, foto, cor, x, y (ou lat, lon) }]` no pacote do festival. Aparece como cartão no carrossel e marcador grande no mapa; tocar abre a bússola até ele. Exemplo para apresentação: abrir o app com `?demo=1` (desliga com `?demo=0`).
- Bússola até qualquer palco (botão na página do palco) e até cada amigo (botão na lista de Amigos). (v37)
- Avisos da organização: editar `up/avisos/<festival>.json` (lista `avisos`: `{ id, data, titulo, texto, foto?, ate? }`) e publicar. Quando o celular tem internet, o app baixa; aviso novo aparece em tela cheia ao abrir e depois fica primeiro no carrossel. `id` novo = aviso novo. `ate` = some depois dessa data. Com `?demo=1` aparece um aviso de exemplo. Notificação de verdade no celular (push) precisa de servidor: ainda não tem. (v38)
- Botão do patrocinador nos Gastos: `produtos: [{ nome, valor, cat, oferta? }]` dentro do patrocinador. Um toque anota o gasto (nome e valor). `oferta` é opcional (só se o patrocinador quiser dar desconto/brinde). Para o relatório, o app guarda em `D.metricas` quem VIU e quem USOU o botão: 1 por celular por dia (tocar várias vezes conta 1). Vendas de verdade vêm do cashless do festival. (v39)
- Relatório de uso (v40): servidor no Cloudflare `https://festoff-relatorio.festoff.workers.dev` (código em `servidor-relatorio/`, conta Cloudflare da pessoa, subdomínio festoff.workers.dev). O app manda a contagem ANÔNIMA (aberturas, abas, bússola, avisos lidos, patrocinador visto/usado; 1 por celular por dia) quando tem internet, no máximo a cada 10 min e ao sair do app. Não manda no modo demo. Relatório: `/relatorio?f=up19&k=CHAVE` (a CHAVE é secreta, foi passada à pessoa no chat; para trocar: `wrangler secret put CHAVE`). Publicar o servidor: `CLOUDFLARE_API_TOKEN=proxy-injected CLOUDFLARE_ACCOUNT_ID=<conta> wrangler deploy` (a chave da API fica nos segredos do ambiente para api.cloudflare.com). Os dados de teste estão no festival "teste".
- Notificações no celular (v41): botão "Ativar avisos" no início (no iPhone só funciona com o app adicionado à Tela de Início, iOS 16.4+). Inscrições ficam no servidor Cloudflare. Para mandar: `CHAVE=<chave do relatório> servidor-relatorio/enviar-aviso.sh up19 "Título" "Texto"` (manda em lotes de 40; ver andamento em `/envio?id=N&k=CHAVE`). Chave VAPID privada = segredo VAPID_JWK no Cloudflare; a pública está no app.js. Ao publicar um aviso no `avisos/<festival>.json`, mandar também a notificação.
- Pergunta dos avisos (v42): na 1ª abertura (iPhone: só já instalado na Tela de Início) aparece tela cheia "Quer receber os avisos do festival?" (Sim / Agora não). Pergunta 1 vez só; o cartão no início continua para quem disse "agora não".
- Notificação testada no iPhone de verdade (14/12/2026): chegou com a logo. O "from FestOff" embaixo do título é o iPhone que coloca em app da Tela de Início (não dá para tirar).
- Sem fotos da UP (v44): trocadas por artes com as cores e os ícones do FestOff (`app/up/artes/`, geradas por `artes/gerar-artes.js`). Fotos antigas guardadas fora do app em `fotos-up-tiradas-do-app/` (não publicar). UP marcada como "não oficial" (topo, lista e guia). Só o mapa da edição 18 continua (referência).
- Samsara BLOQUEADA (`bloqueado: true` em festivais.js): não aparece nem com código nem com link. Só liberar quando a pessoa disser.
- Samsara TIRADA do site (v45): arquivos guardados em `departamentos/app-qg/samsara-guardado/` (dados, imagens, avisos e o bloco de festivais.js). Foco só na UP. Os fundos provisórios da Samsara foram reprovados: refazer quando voltar.
- Artes do app (v47): fundo = gradiente da LOGO (cônico, mesmas cores e ordem do ícone, a partir de 22.5° no CSS), desfocado, com véu e reflexo de vidro; os cartões têm borda clara e brilho (vidro). Sem ícone, sem placas (`artes/gerar-vidro.js`). Seção "Clima do festival" removida.
- Cores dos palcos (v48), todas da logo: Main Floor laranja #FF5E3A, 303 roxo #C13CFF, Tropikalien rosa #E64C9E, Paralello amarelo #FFB703, Beach Club verde-água #00C2A8, Artboat azul #3D8FD5, Circulou violeta #7B5CFF. Arte de cada palco em vidro na cor dele.
- Carrossel do início (v49): 1º = Guia (gradiente da logo); depois avisos da organização (ícone sino), Como chegar (caminho), Viagem (ônibus), O que levar (mochila), Ponto de encontro (bússola). Cartões com ícone usam a cor clara da marca. Ícones novos em `diario-da-up/festoff/icones/v3/` e `app/up/icones/festa/`. Frase do cartão de rota: `dicaRota` em dados.js.
- Celular deitado (v51): o app usa a largura toda (sem faixa vazia dos lados), carrossel com 2 cartões lado a lado, menu de baixo na largura toda só com ícones.
- Avatares dos DJs (v52): sem foto (direito de imagem). Desenhados no app (SVG): cor do palco + desenho pelo estilo do palco (psytrance = pétalas, house/techno = anéis, chillout = ondas, outros = pontinhos) + iniciais. Fotos de DJ só com autorização (press kit) ou vindas de festival parceiro.
- Tutorial (v53): o cartão de baixo no início virou "Como usar o FestOff" (9 passos com os ícones; tocar leva até a parte). O guia fica só no 1º cartão do carrossel e no botão "?".
- Tour guiado (v54): na 1ª abertura (depois da pergunta dos avisos) a tela escurece, acende uma parte por vez (carrossel, cada aba, botão ?), explica num balão e passa sozinho a cada 6 s (barrinha); o app muda de aba junto. Tocar avança; "Pular" fecha. Só abre sozinho 1 vez (D.tourVisto); o cartão "Como usar o FestOff" abre de novo.
- Viagem por pessoa (v55): cada um escolhe Carro / Excursão / Avião + carro e põe os próprios horários de ida e volta (D.viagem). Sai do dados.js o horário fixo do ônibus (era o da pessoa). Botão "Pôr na agenda do celular" gera arquivo de agenda (.ics) com alarmes. Dicas e botão "Ver o caminho" conforme o jeito. Horários da pessoa: ônibus ida 26/12 01:00, volta 03/01 16:00 (ela preenche no app).
- Atualização (v56): com internet, páginas e código (html/js/css/json) vêm SEMPRE da internet (espera até 4 s); sem sinal, a cópia guardada. Fotos, ícones e mapa continuam da cópia guardada. Antes a pessoa via a versão antiga na 1ª abertura.
- Abertura animada (v57): ao abrir o app do zero, a mandala SEM FUNDO aparece no meio, sai o brilho circular com o gradiente e ela voa pro quadradinho do topo (~1,3 s). Sem giro (achou brega) e SEM SOM (achou horrível; e o iPhone não deixa tocar som ao abrir). Só na 1ª abertura do dia (v58; chave festoff-abertura). O tour espera a abertura acabar.
- Bug corrigido (v59): na 1ª vez, o tour e a pergunta dos avisos apareciam por cima da tela de escolher festival. Agora esperam a pessoa entrar no festival (body sem "com-hub"). Cada festival terá o seu próprio tour (o da UP está pronto); se faltar uma aba no festival, o passo é pulado.
- Ideia da pessoa (14/12): trocar a aba Vídeos (era do Diário da UP, que ela não vai mais fazer) por algo para o público mandar fotos/vídeos/arquivos pelo app, com autorização, direto para ela. O foco agora é o app (negócio), não o Diário da UP.
- Sons suaves (v60; v61: só no clique, arrastar não faz som): feitos no app (Web Audio, seno com filtro, sem arquivo): toque em botão (698 Hz), passo do tour (523 Hz), fim do tour (523+784), estrela (659+880). Volume baixo; no iPhone respeita o modo silencioso. A pessoa aprovou a versão "suave" (amostra em previas/festoff-sons-suave.m4a). D.semSom desliga.
- Meu rolê (v62): a aba Vídeos (Diário da UP, abandonado) virou "Meu rolê": tirar foto (câmera do celular) que guarda hora, GPS, palco e DJ tocando; atalhos Barraca/Carro/Encontro (aparecem no mapa e na bússola); foto aberta com "Bússola até aqui", trocar marcação, apagar; retrospectiva 1080×1920 para o story (dias, sets marcados, fotos, 4 fotos, logo e festoff.com.br), compartilhada pelo menu do celular. Fotos ficam no celular (IndexedDB "festoff-fotos"), dados em D.role. Envio de vídeos: NÃO tem (pessoa não quer expor número; Dropbox grátis 2 GB enche; ninguém tem paciência de subir). No lugar: cartão "Posta e marca o @festoff.app" (abre o Instagram). Galeria do público com envio = ideia para festival pago (precisaria de armazenamento, ex. Cloudflare R2).
- Instagram do app: @festoff.app (o @festoff estava preso). Nome sugerido: "FestOff | App offline para festivais".
- Meu rolê igual à prévia aprovada (v63): foto aberta em TELA (foto grande em cima, Bússola, Ver no mapa, Apagar), retrospectiva com o gradiente da logo forte, dia com maiúscula, botão 📷. Prévia de referência: previas/festoff-meu-role-telas.png.

## Fotos do público (Meu rolê) — v65
- Na 1ª foto, o app pergunta se pode mandar as fotos pro FestOff (obrigatório pedir). Quem disser "Pode mandar": as fotos vão sozinhas quando o celular pegar internet. Dá para desligar no Meu rolê.
- Vai junto: dia, hora, marcação (barraca/carro/encontro), palco e DJ. NÃO vai GPS nem nome.
- Se a pessoa apaga a foto no app, ela some do servidor também.
- Servidor: mesmo Cloudflare (festoff-relatorio), Durable Object "fotos-<festival>". Limite: 15 mil fotos por festival, 400 por celular, só JPG até 2 MB. Sem vídeo.
- Página da pessoa: https://festoff-relatorio.festoff.workers.dev/fotos?f=up19&k=CHAVE (mesma chave do relatório). Filtra por dia, baixa .zip.

## Mapa novo (v66) — mapa reto + satélite + 3D
- Mapa reto do mundo (repete para os lados, como o Google). De longe fica reto; inclina conforme aproxima (máx. 0° < z7, 30° < z11, 50° < z13, 70° perto).
- Satélite: Sentinel-2 cloudless 2016 (EOX, CC BY 4.0 — crédito obrigatório, já está em Ajustes). Quadros em `up/mundo/sat/` (lista em `lista.json`); o app guarda tudo no celular em segundo plano (cache `festoff-satelite`).
- Mundo desenhado por baixo: `up/mundo/globo.json` (Natural Earth).
- 3D: `up/mapa3d.js` (estilo, desenho, animação a 12 qps só com o mapa na tela) + `up/modelos3d.js` (three.js + modelos Kenney CC0). Contornos do festival em `dados.js` → `mapa3d` (em % do mapa). Clareira sem árvores em volta dos palcos.
- A foto aérea da UP 18 saiu do mapa principal (só fica se a pessoa escolher a própria foto).
- Longe da festa (> 3 km), aparece a linha tracejada "Você → festa" e "X km até a UP 19".

## Sem o nome do festival (v77)
- A pessoa decidiu evitar o nome "Universo Paralello"/"UP" em tudo que aparece na tela (marca de terceiro num produto comercial). Usar "Réveillon em Pratigi" (curto: "Pratigi"), "a festa", "o festival", sempre com "guia não oficial". Palco "UP Beach Club" virou "Beach Club".
- Caminho sugerido: pedir autorização à organização (possível cliente).

## Samsara de volta (v129) — demonstração para a apresentação
- Festival escondido (`oculto: true` em festivais.js): só abre com o código **SAMSARA** ou o link `?f=samsara`. Não aparece na lista.
- Dados em `app/up/dados-samsara.js`; fotos (recortes sem rostos de posts do Instagram) em `app/up/samsara/fotos/`. Trocar pelas oficiais depois da conversa com a organização.
- Mapa: Riacho Doce (OpenStreetMap em `mundo/samsara/`, satélite Sentinel-2 junto em `mundo/sat/`). Local da festa = o da edição 2026, estimado pelo drone e satélite (A CONFIRMAR).
- Espaço 3D próprio: `app/up/samsara3d.js` (palco reto com a arte, ferro, cabine, tendas, lona transparente perto, mastros, coqueiros, lasers do olho do sol, refletores, holofotes, fumaça). Ligado por `cena3d` nos dados. Arte do palco em `samsara/palco-*.webp`.
- Pontos da festa (banheiro, bar, lojinha...) entram em `marcos` quando a organização divulgar a planta.

## Line-up com horários e alarme (v139)
- dados.js `djs`: 462 sets com `dia` (data em que o set começa), `ini` e `fim`, tirados da grade do app oficial (gravação de tela de 24/12). Chill Out = palco `paralello` com `sub: 'Chill Out'`. Mesmo DJ em vários sets: ids com `-2`, `-3`. Fim: largura do quadro na grade; quando não deu pra medir, o início do próximo set (até 3 h) ou 1h30.
- Nomes que vinham cortados foram completados pela lista oficial. Ficou um sem nome completo: "Wi C…" (Palco Paralello, 28/12 19:30).
- Marcar DJ (`marcarDJ`): entra no Meu dia e abre a agenda do celular com o evento e UM alarme 30 min antes ("toca daqui a 30 min. Bora pro <palco>"). UID fixo por DJ (`festoff-<festival>-<id>@festoff.com.br`). Tirar o DJ manda o cancelamento (METHOD:CANCEL) do mesmo UID; se a agenda não apagar sozinha, a pessoa apaga. `D.alarmes` guarda quem já foi pra agenda. Botão no Meu dia: "Pôr alarme nos N que faltam".
- Na hora do set (5 min antes até 2 min depois), com o app aberto: só um aviso na tela + notificação silenciosa (se tiver permissão). Sem segundo alarme.
- v140: som próprio do app no aviso de "vai começar" (`somAviso`: sino em 4 notas subindo mi-sol-si-mi + grave + eco, ~1 s, feito no código). Respeita `D.semSom`. O som é destravado no primeiro toque (iPhone). O alarme da agenda continua com o som do celular (não aceita som próprio).
- v141: tirar DJ com alarme abre a janela `folhaTirarAlarme`: explica para tocar em "Desmarcar evento" na tela do iPhone, botão que manda o cancelamento, e no iPhone um atalho `calshow:` que abre o Calendário no dia do set para apagar na mão (se a pessoa tocou no botão errado).
- v142: palcos e lugares pelo MAPA OFICIAL da UP 19 (ilustração do app oficial, gravação de 26/12). Ordem na praia: Art Boat, Chill Out/Palco Paralello, Beach Club, Main Floor, Circulou, Multiétnico, Jardim Sensorial, 303, Tropikalien, Camping Artistas, Vila Mundo. Direção conferida com a foto aérea da UP 18 (camping no lado do Art Boat). 303 e Tropikalien mudaram de lugar (agora na ponta norte da faixa de praia). `marcos` com `principal: true` aparecem no zoom ≥15,3; os outros (banheiros, hidratação etc.) só no zoom ≥17,2 (classe `pertinho`). Sem `confirmar` nos palcos.
- v143: modelos 3D simples nos lugares do mapa oficial (modelos3d.js, bloco "lugares do mapa oficial"): Camping Artistas (tendas roxas), Vila Mundo (bell tents), Posto Médico (tenda + cruz), Bar Praça (balcão + bandeirolas), Info Point (quiosque + placa i), hidratação (caixa d'água + gota), Espaço das Mulheres (cúpula + ♀), Espaço Cura (domo geodésico), Multiétnico (oca), Jardim Sensorial (flores), Playground aquático (boias), Comida (barraquinhas), Banheiros (cabines azuis). Tipo escolhido pelo nome do marco. Etiquetas dos marcos agora ficam embaixo do ponto (âncora top).
- v144: `redesenhar()` guarda e devolve a rolagem (janela e página do palco) quando a aba/palco não mudou. Marcar DJ não joga mais a lista pro topo (nem voltar da agenda). Quem quer topo chama `window.scrollTo(0, 0)` depois (irAba etc.).
- v145: programação do Circulou (308 atividades) no fim de `djs`, `palco: 'circulou'`, `sub` = espaço (Espaço das Mulheres, Cozinha Comunitária, Espaço Cura, Upcycle, Multiétnico, Circulinho, Picadeiro, Galeria de Arte, Tela Paralella, Espaço Movimento, Performances). Lido da gravação da grade do app oficial (26/12). Nomes cortados ficam com "…"; completados pelo cartaz do Circulou só quando bate (Capoeira Dendê da Bahia, Congos/Caretas – Cairu, Trupe de Malabares Newrônio, U Dubstep, Quadrilha Mão na Jaca, Circo Transformístico). Fim = próximo do mesmo espaço (até 1h30) ou 1h. Redução de danos: 00:00–23:59 todo dia.
- v146: lupa no topo do Início (`buscar-dj`: vai pro Meu dia e foca a busca). Página do palco com mais de 8 DJs ganha campo `#busca-palco` que filtra a lista (nome + espaço, sem acento); o filtro continua depois de marcar a estrela.
- v147: DJs marcados e formulário pós-festival.
  - O envio de uso (`/u`) leva também `m`: os ids dos DJs marcados (sem os criados à mão). Servidor guarda 1 linha por celular (tabela `marcados`) e o relatório mostra "DJs mais marcados" (top 60, 1 por celular por DJ; nome tirado do id).
  - Formulário: a partir de `U.pesquisaDe` (padrão: último dia de `U.dias`), ao abrir o app, no máximo 2 vezes (`D.pesquisaVezes`), some depois de respondido (`D.pesquisaFeita`). Nota 1–5, o que usou, usaria de novo, faltou, comentário, contato opcional. Sem internet guarda em `D.pesquisaPend` e manda depois. Servidor: `POST /pesquisa`, respostas em `/respostas?f=up19&k=CHAVE` (link também no relatório). Ver o formulário a qualquer hora: `?pesquisa=1`.
  - Servidor publicado com `WRANGLER_SEND_METRICS=false CLOUDFLARE_API_TOKEN=proxy-injected CLOUDFLARE_ACCOUNT_ID=<conta> npx wrangler deploy` (a conta sai de GET api.cloudflare.com/client/v4/accounts).
- v148: formulário também como página própria `up/pesquisa.html` (`?f=samsara` para outro festival; padrão up19). Abre de qualquer link, sem precisar do app baixado: é o link para mandar no grupo depois do festival. Manda para o mesmo `/pesquisa`; quem já respondeu vê "Você já respondeu". O `?pesquisa=1` dentro do app só funciona no app já instalado (no iPhone o Safari e o app da Tela de Início não dividem dados).
- v149: GPS volta a ligar sozinho no iPhone ao entrar no Mapa (e ao voltar pro app no Mapa) para quem já ligou antes (`D.gpsLigado`). Motivo: no app da Tela de Início o iPhone responde "prompt" mesmo com permissão, e o `gpsSemPerguntar()` da v120 bloqueava. Quem nunca ligou continua tendo que tocar.
- v150: SEM DJs marcados de fábrica (tirado o `favorito` dos 5 DJs da dona: ajja, charlotte, pandora, indira, clayton). Quem já tinha baixado e estava só com esses (sem alarme) tem a lista zerada uma vez (`D.semFabrica`). Nunca mais pôr `favorito` em DJ: cada pessoa monta a própria lista.
- v151: botão "Pôr alarme / Pôr de novo os alarmes" no TOPO do Meu dia. No iPhone com internet, a agenda abre por link https do servidor (`/agenda.ics?c=<base64url do .ics>` no worker), que mostra o "Adicionar" com mais garantia que o arquivo gerado no celular; sem internet volta ao arquivo `data:`. SEQUENCE do evento = segundos desde 01/12/2026 (cada envio conta como atualização, inclusive depois de um cancelamento).
- v152: alarme dos DJs refeito nos dois celulares. iPhone: o app mostra a folha "Pôr na agenda do iPhone" com o botão-link "Abrir a agenda" (o iPhone só abre a agenda com toque de verdade num link; https do servidor com internet, arquivo `data:` sem). Android: folha "Pôr na agenda do celular" com um botão por DJ que abre a tela "Novo evento" da agenda já preenchida (`intent:` ACTION_INSERT, tipo vnd.android.cursor.dir/event; sem agenda, cai na página do Google Agenda). O Android não deixa o site pôr o lembrete: o texto pede conferir 30 min antes. Desmarcar no Android: explica apagar na agenda.
- v153: sem o aviso antigo "toque em Adicionar" por cima das folhas novas (iPhone e Android).
- v154: iPhone: botão "Abrir a agenda" usa `x-safari-https://` (abre no Safari de verdade; dentro do app instalado a mini janela do Safari ficava "tentando" e não mostrava a agenda) + botão "Não abriu? Tentar de outro jeito" (https comum). Android: links do Google Agenda como alternativa.
