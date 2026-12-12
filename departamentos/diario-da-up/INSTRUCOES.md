# Diário da UP (Universo Paralelo)

Aba criada em 11/12/2026 a pedido da pessoa. Fale em português simples, sem jargão; a pessoa tem pouca paciência: seja direta.
Leia antes: `CLAUDE.md` (regras de edição de vídeo, efeitos sonoros, sem música de fundo), `departamentos/LEIA-ME.md` e os estilos em `estilo/`.

## O que se sabe
- UP = **Universo Paralelo**, festival de música eletrônica (psytrance) na Bahia, na virada do ano.
- A pessoa já tinha conversado sobre a UP numa aba antiga, mas nada ficou escrito. **Primeira coisa a fazer:** perguntar, em poucas perguntas, o que é o "Diário da UP" (para quem é — marca ianmour, cliente ou Nave Trance —, quantos dias, formato de cada episódio, onde vai ser postado, o que ela vai gravar lá) e anotar as respostas AQUI, para não se perder de novo.

## Combinados (respostas da pessoa, 11/12/2026)
- **Festival:** Universo Paralello #19, 27/12/2026 a 04/01/2027, Praia de Pratigi, Ituberá (BA). Pouca internet lá.
- **Viagem (excursão de ônibus):** sai **26/12 à 1h da madrugada**; volta **03/01 às 16h** (tem que estar no ônibus; chega em casa dia 04). A festa continua até dia 04, mas ela vai embora antes. Quer alarmes antes, inclusive 1h antes, para voltar ao lugar a tempo.
- **Diário da UP:** vídeos gravados no festival para postar no **Instagram**. Quando pegar sinal, ela sobe os vídeos em **clipes curtos** na pasta do Drive **"Takes para o Claude"** (https://drive.google.com/drive/folders/18edG5UgfCqTGkmD_R4SkpFAsml74uQ7j). A gente edita e escreve a legenda (fluxo do `CLAUDE.md`; efeitos sonoros sim, música de fundo não).
- Vai com **2 amigos**; cada um usa o app no próprio celular, com as próprias marcações. Ela usa **iPhone**.

## App da UP (pedido em 11/12/2026)
- Código em `departamentos/app-qg/app/up/` → publicado junto com o app ianmour no Netlify, no endereço **<link do app ianmour>/up/** (cada push no branch atualiza).
- Tudo guardado no celular (localStorage); funciona offline depois de aberto uma vez com sinal (`sw.js`).
- Abas: PALCOS (DJs por palco, editar horários, colar lista), MEUS (DJs marcados, aviso de choque, botão para pôr na agenda), ROTEIRO (por noite; madrugada conta como a noite anterior), MAPA (print do mapa oficial + pontos, ponto de ENCONTRO e combinado com os amigos), ITENS (lista de mala), VÍDEOS (lista do Diário da UP + atalho do Drive). Botão VIAGEM: os 2 ônibus com alarmes (`onibus.ics`) e "mandar/receber horários" entre os amigos.
- **A pessoa NÃO usa Safari, só o Chrome** (iPhone). Instalar: Chrome → ícone de compartilhar na barra de endereço → Adicionar à Tela de Início.
- Lembretes vão para a **Agenda Google** dela (conector Google Calendar, fuso America/Bahia), que avisa offline. Os 2 ônibus já foram criados em 11/12/2026: ida 26/12 01:00 (alarmes 3h/2h/1h/30min), volta 03/01 16:00 (4h/3h/2h/1h/30min). Sets dos DJs: ela copia a lista na aba MEUS e cola aqui; criar cada set com alarme 30 e 10 min antes.
- **Line-up:** a rede deste computador não abre o site do festival; os DJs ainda **não** estão em `dados.js`. Quando a pessoa mandar o line-up (print ou texto), preencher `djs` em `dados.js` (id, nome, palco, dia, ini, fim) e subir a versão do cache em `sw.js` (`up19-vN`). Palcos vieram de guias da internet (Main Floor, 303 Stage, Tropikalien, Palco Paralello, UP Beach Club, Artboat, Circulou): conferir com o oficial.
- Não testado num iPhone de verdade (só simulação): pedir para a pessoa testar o botão dos ônibus em casa.

## App da UP · versão 2 (12/12/2026, visual aprovado pela pessoa: "tá perfeito")
- **Todo mundo usa Chrome**: a pessoa no iPhone, um amigo no Android. **Nada de Safari** em lugar nenhum (nem em instruções).
  - Instalar: iPhone/Chrome → ícone de compartilhar na barra de endereço → Adicionar à Tela de Início. Android/Chrome → menu ⋮ → Instalar app / Adicionar à tela inicial (o app também mostra botão "Instalar" no Android).
- Visual: fundo branco, cartões arredondados (modelos que ela mandou), cores do "universo" do cartaz, letra Poppins, **logo oficial** (`fotos/logo.webp`) e **fotos reais da UP** que ela mandou (originais em `departamentos/diario-da-up/fotos-up/`; nunca usar fotos de banco genéricas — ela detestou).
- Abas: Início (fotos, próximo set, palcos, ônibus, galeria) · Mapa (escuro, palcos com foto, rota animada, cartões dos palcos, GPS) · Meu dia (minha programação por noite, choques, avisos) · Itens · Vídeos. Página de cada palco com foto, DJs e "Como chegar".
- DJs favoritos dela já entram marcados na 1ª abertura: Charlotte de Witte, Indira Paganotto, Ajja (Main Floor, segundo guias; confirmar), **Pandora** e **Clayton Racha** (grafia e palco não confirmados).
- **Mapa:** o desenho atual é de EXEMPLO. Quando ela mandar o mapa oficial: pôr a imagem no app (como fundo padrão) e acertar `x`,`y` de cada palco em `dados.js`. Se o desenho não estiver em escala, ajustar.
- **GPS sem internet (mandar esta explicação de novo quando ela pedir):**
  1. Vá até um lugar fácil de achar no mapa (ex.: a entrada).
  2. Toque em **Encaixar GPS**, espere o GPS achar você e toque no mapa exatamente onde você está.
  3. Vá até um segundo lugar **longe do primeiro** (ex.: Main Floor) e repita.
  4. Pronto: o ponto azul anda sozinho e a linha mostra o caminho até o palco. Precisão ~10–20 m. Para refazer, toque em Encaixar GPS de novo.
  (Também está no app: Mapa → "Como funciona".)
- **Ver os amigos no mapa:** sem internet não dá ao vivo (explicado a ela). Feito (pedido dela): **aba Amigos** com "Mandar minha posição por SMS" (para os 2 amigos de uma vez; SMS só precisa de sinal de celular) e "Colar posição que recebi" (vira ponto laranja com o nome e "há X min" no mapa). O SMS traz também um link do Google Maps (serve quando houver internet).
- **Camping (ponto de volta):** ela vai marcar quando chegar ("Estou no camping", pelo GPS, ou "Marcar ponto → Nosso camping" no mapa). Vira o ponto de volta, com "Como voltar". Passa para os amigos em Viagem → Mandar horários (leva também o encaixe do GPS). Se ela mandar o local aqui quando tiver internet, deixar fixo em `dados.js` para todos.
- Ao mudar arquivos do app, subir a versão do cache em `sw.js` (`up19-vN`).
- **Documentos e ingresso:** a pessoa decidiu (12/12) NÃO guardar no app. Ficam no e-mail/app oficial + cópia no próprio celular; levar o documento físico. Não oferecer de novo.

## Link do app (publicado em 12/12/2026, com autorização da pessoa)
- **https://ianmour.github.io/nave-trance-app/up/** (GitHub Pages do repositório, que é **público**).
- O Netlify NÃO estava ligado (nenhum deploy encontrado). Quem publica é o GitHub Pages, pelo workflow `.github/workflows/deploy.yml` do branch **main** (publica a raiz inteira).
- **Para atualizar:** editar em `departamentos/app-qg/app/up/` (branch de trabalho), subir a versão do cache em `sw.js`, e copiar a pasta para `up/` do **main** (worktree do origin/main → copiar → commit → push para main). Conferir que as Actions "Publicar Nave Trance" terminaram com sucesso. Não mexer nos arquivos do app Nave Trance da raiz do main.
- Este computador não abre github.io (rede bloqueada): a pessoa confere no celular.
- **Instalação no iPhone (12/12):** o Chrome do iPhone dela NÃO tem "Adicionar à Tela de Início" (e pelo atalho do app Atalhos fica a barra do Chrome, que ela não quis). Solução combinada: abrir o link **uma vez no Safari** só para instalar → abre em tela cheia. Funcionou. No Android, Chrome normal.
- **Sem sinal nenhum (12/12):** explicado que um app pelo navegador NÃO consegue mandar mensagem de celular para celular sem sinal (no iPhone não tem Bluetooth para sites). Fora do app: rádio comunicador homologado pela Anatel, app de Bluetooth tipo Bridgefy (não testado), combinado de encontro. Dentro do app (aba Amigos → "Sem sinal nenhum"): **Bússola** (seta + distância até camping, ponto de encontro ou última posição de cada amigo; só GPS + bússola) e **Me ache** (tela piscando + apito). "Estou no ponto de encontro" guarda o local pelo GPS.

## Line-up oficial e mapa aéreo (12/12/2026)
- Rede liberada (com aprovação da pessoa): universoparalello.org (site oficial), universoparalello.realvisionmaps.com e realvisionmaps.com (tour 360°), ianmour.github.io (o app publicado).
- **Line-up oficial por palco**: `https://universoparalello.org/src/data.jsx` (constante `LINEUPS`, índice igual a `STAGES`). 527 nomes entraram em `dados.js`. **Horários ainda não publicados** — conferir de novo esse arquivo perto do festival.
- DJs dela: Charlotte de Witte, Indira Paganotto, Ajja e Pandora (Main Floor); "Clayton Racha" = **Cleiton Rasta** (Palco Paralello). IDs fixos: charlotte, indira, ajja, pandora, clayton.
- **Mapa**: vista de cima gerada do tour 360° da UP 18 (nó aéreo "500M", `pano.setPanTiltFov(0,-90,110)` numa janela 1000×1500, sem os rótulos) → `fotos/mapa-up18.jpg`. Escala ~0,95 m/pixel (conferida com 3 palcos). Posições dos palcos vieram dos pontos do tour (Circulou, Main Floor, 303 Stage, Artboat). **Tropikalien, Palco Paralello e UP Beach Club não aparecem no mapa da 18**: posição é palpite, marcada com "?" e "local a confirmar".
- O mapa tem zoom (+/−) e abre centrado no palco escolhido.
- **Mapa interativo (12/12):** arrastar com 1 dedo, pinça para zoom (até 5×) e girar com 2 dedos; botões +, −, girar 45° e endireitar. Palcos e nomes ficam sempre em pé e do mesmo tamanho. Foto aérea em 2000×3000.
- **Me ache:** a pessoa pediu alerta **vermelho e SEM barulho** (pisca vermelho forte / vermelho escuro, sem som).

## Novidades de 13/12/2026 (pedidas pela pessoa)
- **Economia de bateria:** GPS só fica ligado no Mapa e na Bússola; desliga ao trocar de aba ou sair do app e religa sozinho ao voltar ao mapa.
- **Guia rápido sem internet** (botão "?" no topo e cartão no Início): 8 seções com informações oficiais do site (entrada, cashless, comida, banho/camping, celular/bateria, saúde, regras, contatos). Dados em `UP.guia` no `dados.js`.
- **Aba Gastos:** cargas na pulseira (desconta R$ 10 de ativação na 1ª), gastos por categoria (Comida, Bebida, Água, Outros), por dia, saldo estimado.
- **Marcar take** (aba Vídeos): guarda hora, lugar (palco mais perto pelo GPS, se encaixado), DJ tocando, frase e nota (ok/bom/épico). "Mandar pro Claude" gera texto para colar aqui → usar para achar os melhores momentos e escrever as legendas do Diário da UP.
- **Programação do grupo** (feito 13/12): Amigos → "Mandar minha lista" (texto UP19LISTA Nome: ids) e "Colar lista". Em Meu dia, os DJs mostram "👥 junto com Fulano" e os sets só dos amigos aparecem na linha do tempo. Precisa dos horários para a linha do tempo; sem horário, mostra só quem vai junto.
- **Nascer e pôr do sol** (pedido): calculado no próprio app (algoritmo da NOAA, coordenadas do site -13.714, -38.993). Aparece no Início (hoje) e em Meu dia (cada noite, dentro da linha do tempo). Fim de dezembro: nasce ~5h08–5h13, põe ~18h05–18h07.
- **Gastos rápido (13/12):** "Meu saldo é…" (ela digita o saldo real da pulseira; vira um ajuste) e botões de gasto com um toque (R$ 5 a 50) na categoria escolhida.

## Mapa encaixado no GPS (13/12/2026)
- O mapa aéreo (UP 18) foi **georreferenciado**: comparado com foto de satélite (Esri World Imagery, server.arcgisonline.com — só para análise, não vai no app) e com o OpenStreetMap (api.openstreetmap.org; o overpass-api.de recusava a conexão). Festival ≈ 2,5 km ao sul da vila de Pratigi.
- Resultado em `dados.js` → `UP.mapa.geo`: 2 pontos (% do mapa ↔ lat/lon), norte ≈ 28,7° à direita do "pra cima" da foto, ~1,04 m/px (1000×1500), centro -13.734499, -38.996433. Erro estimado 20–40 m.
- No app: ponto azul aparece sozinho (sem encaixe manual); círculo de precisão; botão **Seguir** (mapa acompanha + setinha da bússola); **Acertar GPS** = 1 toque corrige o deslocamento (`D.ajusteGPS`); fora da área mostra "Você está a X km da UP, para o …" e a Bússola tem o alvo "Centro da UP".
- Se a pessoa trocar a imagem do mapa no app, volta o encaixe manual de 2 pontos. Quando sair o mapa oficial da 19: refazer o encaixe (pontos de controle com o satélite) e atualizar `UP.mapa.geo`.

## FestOff (ideia de negócio, 13/12/2026) — fica NESTA aba por enquanto
- A pessoa quer manter Diário da UP e FestOff juntos até decidir; só separar numa aba própria quando ela pedir.
- FestOff = versão genérica do app (qualquer festival), com marca própria, sem nada da UP (nome, logo, fotos de terceiros, foto aérea). Publicar nas lojas **depois da UP**. A UP pode ser apresentada como possível cliente (sem entregar código).
- Custos explicados: lojas ~R$ 700 no 1º ano (Apple US$ 99/ano + Google US$ 25 uma vez); sem Mac (compilação na nuvem do GitHub); sem servidor enquanto for tudo no celular; marca no INPI ~R$ 440 com desconto de MEI (classe 9); domínio ~R$ 40/ano. Recursos ao vivo (amigos em tempo real) teriam custo de servidor, repassado ao festival.
- Nome escolhido: **FestOff**. Busca no INPI em 12/12/2026: "FestOff" e "Fest Off" sem resultado; "Fest" na classe 9 = 590 marcas (quase todas extintas ou de festa/festival). Único ponto de atenção: **FESTO** (Festo SE, classe 9, em vigor) — avisado uma vez; a pessoa decidiu seguir com FestOff e NÃO pagar busca profissional. Não insistir. Ela já tem cadastro no e-INPI (pessoa física). Não gerar GRU até decidir pedir o registro.
- Pesquisa de mercado: `departamentos/diario-da-up/festoff/pesquisa-mercado-2026-12.md`.
- Não burlar regras das lojas (ex.: os 14 dias de teste do Google): recusado e explicado.
- **Amigos (13/12):** lista com "+ Adicionar amigo" e ✕ para tirar (ela cadastrou Liz e Júlio). Ao mandar SMS, abre lista para escolher quem recebe (todos marcados; o app lembra a escolha).
- **Modelo de dinheiro do FestOff (decidido 13/12):** essencial GRÁTIS para o público = o que o festival contratar (festival paga). Parte extra paga **individual, R$ 9,90** (sem pacote de grupo). Sugestão de divisão enviada (SMS de posição fica grátis por segurança). Decidido: **R$ 9,90 por evento** (festivais costumam ser 1x por ano). Sem banner, sem anúncio em tela cheia, sem vender dados. Ideias aceitas para o futuro: "Álbum do rolê" (link de Drive/Google Fotos do grupo) no lugar do Diário da UP; retrospectiva com IA como função paga.
- O app não depende do Claude para funcionar: roda no celular de cada pessoa; Claude é a ferramenta de desenvolvimento da dona do app.
- **Plano de divulgação do FestOff** guardado em `departamentos/diario-da-up/festoff/plano-divulgacao.md` (inclui o cupom de 1 água, uso único, que some do app depois de usado — ideia dela; não é "água grátis").
- **Visual do FestOff (moodboard 13/12):** `departamentos/diario-da-up/festoff/moodboard/` — escuro (Noite #0D0B1F) + Lima neon #C6FF3D (marca, o "Off"), Laser #7B5CFF, Pôr do sol #FF6A4D (alertas), GPS #2F8CFF, Areia #F4EBDD (modo dia); letras Unbounded (títulos) + Inter (texto); 4 ideias de ícone (pin com som, Wi-Fi cortado + estrela, F com ponto de GPS, tenda no pôr do sol). Aguardando a escolha dela.
- **Visual FestOff v2 (13/12):** ela achou o moodboard escuro+lima com cara de app de academia; quer a **base branca do app da UP** (cartões, organização) + toque **psicodélico** (foco rave/festival; futuro: prefeituras → camada psicodélica precisa poder ser 'acalmada'). Enviados 3 caminhos em `festoff/moodboard/psicodelico.html`: A Líquido iridescente, B Ondas hipnóticas (op-art), C Caleidoscópio/fractal. Aguardando escolha.
- **Visual FestOff v3 (13/12):** ela escolheu o caminho C (caleidoscópio) e pediu variações: `festoff/moodboard/caleidoscopio.html` — C1 Pôr do sol na pista (original), C2 Mandala neon traço fino (UV), C3 Tecido de pista geométrico, C4 Fractal suave pastel. Aguardando escolha.

### FestOff — 10 propostas de ícone (12/12/2026)
Cores do C1 (pôr do sol na pista), mandala + sinal de internet. Arquivo: `festoff/moodboard/icones.html` → `festoff-icones.png`.
1 Mandala de pétalas · 2 Wi-Fi em 4 direções · 3 Barras de sinal em roda · 4 Wi-Fi cortado + flor · 5 Mandala com pin de GPS · 6 Ondas de rádio onduladas · 7 Sol nascente de sinal · 8 Botão "Off" em flor · 9 Flor de Wi-Fi (6) · 10 Radar de pontos. Aguardando escolha.
- Ela não gostou de nenhum dos 10 ("falta molho / presença, característica única, estilo"). Rodada 2 (`icones-v2.html` → `festoff-icones-v2.png`), 6 ideias com personalidade e textura: 1 Wi-Fi derretendo · 2 Olho da pista · 3 Sol no modo "Off" (mascote) · 4 Espiral hipnótica (op-art) · 5 Flor-antena (adesivo anos 70) · 6 Mandala de festival.
- Rodada 2: gostou mais do Wi-Fi derretendo, mas não do Wi-Fi em si → o que pegou foi o "derretido". Rodada 3 (`icones-v3.html` → `festoff-icones-v3.png`): 1 Sol derretendo no mar · 2 Mandala derretendo · 3 Pin derretendo · 4 "Off" derretendo · 5 Sinal derretendo · 6 Bola de espelho derretendo.
- Rodada 3 rejeitada: "Esqueça esse derretendo". Pedi referências (2–3 imagens) ou escolha de estilo: letra, brilho/aura, cromado Y2K, desenhado à mão, colagem.
- Ela mandou de volta a rodada 2: "Continue com essa personalidade, porém mais minimalista". Rodada 4 (`icones-v4.html` → `festoff-icones-v4.png`): 1 Olho · 2 Olho fechado (Off) · 3 Sol "Off" · 4 Ondas · 5 Flor-antena · 6 Mandala de linha. Máx. 3 cores, fundo liso, granulado leve.
- Rodada 5 (`icones-v5.html`, base branca + faixa colorida estilo "Gala") → ela corrigiu: quer o FUNDO do Wi-Fi derretendo (degradê roxo→laranja→amarelo com granulado), Wi-Fi branco SEM derreter, e embaixo faixa curva BRANCA com "FestOff" colorido. Rodada 6 (`icones-v6.html` → `festoff-icones-v6.png`): 4 variações de letra/cor/altura da faixa.
- "Ainda tá feio… seja um designer profissional." Rodada 7 refinada (`icones-v7.html` → `festoff-icones-v7.png`): degradê com profundidade (roxo→rosa→laranja + luzes), Wi-Fi mais fino com brilho, faixa branca fluida, letra Unbounded/Fredoka. A: nome todo em degradê · B: letra arredondada · C: "Fest" escuro + "Off" degradê. Com simulação na tela do iPhone.
- Gostou da letra B (Fredoka), achou a faixa branca grande e o Wi-Fi contraditório ("parece que o Wi-Fi está pegando"); depois: "não quero mais o nome embaixo". Rodada 8 (`icones-v8.html` → `festoff-icones-v8.png`): só fundo degradê + símbolo branco: 1 Modo avião · 2 Pin com nota · 3 Barraca · 4 Bússola · 5 Globo espelhado · 6 Botão Off. Alerta: degradê roxo-rosa-laranja lembra o Instagram.
- Rodada 8: "quero mais personalidade… acho que vai ser difícil eu gostar de alguma coisa"; disse que mudou de ideia sobre o sinal de Wi-Fi (perguntei se quer de volta ou fora). Próximo passo combinado: ela manda 3–5 prints de referências que ama (qualquer área); desenhar a partir delas. Sem pressa: ícone só importa para as lojas, depois da UP.
- Referência dela: logo "Mango" (letras gordinhas anos 70 formando a fruta, folha, fundo creme). Quer que a pessoa olhe e entenda "não precisa de Wi-Fi". Rodada 9 (`icones-v9.html` → `festoff-icones-v9.png`, letra Bagel Fat One): 1 Wi-Fi riscado com brotinho · 2 Wi-Fi riscado por uma folha · 3 Letreiro "fest off" com O = Wi-Fi riscado · 4 Sem sinal com flor.
- Ela corrigiu: não é "estilo Mango" — é o PRINCÍPIO (o nome forma o objeto). Nada de folha/flor; usar só as cores do FestOff (C1: madrugada #C13CFF, fogo #FF5E3A, sol #FFB703, tinta #14112B) e a letra arredondada (Fredoka). Rodada 10 (`icones-v10.html` → `festoff-icones-v10.png`): 1 "festoff" com o "o" = pontinho do Wi-Fi riscado · 2 "fest/off" (a barra risca o Wi-Fi) · 3 ícone do app derivado da 2.
- Rodada 10: "Tá tudo horrível". Parei de mandar rodadas no chute. Ofereci: (1) ela salva 3–4 logos do Pinterest/Dribbble ("offline logo", "no signal logo") e eu adapto em versão original; (2) Canva grátis (ela escolhe modelo, eu ajusto); (3) deixar para depois da UP. Aguardando.
- "Você desenha com código, funciona pra tudo… quero agora." Referências dela: ícones estilo AURA (luz colorida desfocada, sombra escura, brilho na borda) + símbolo branco nítido (avião de papel). Rodada 11 (`icones-v11.html` → `festoff-icones-v11.png`): 1 Leque de sinal fatiado · 2 Sinal afiado riscado · 3 Chave em Off · 4 Botão desligar · 5 Sinal se apagando · 6 Zero sinal (Ø).
- Rodada 12 (preto com pouca cor, `icones-v12.html`) rejeitada: "o preto não tá presente… nada a ver". O que ela ama nas refs: a COR ocupa o ícone inteiro, o PRETO entra como sombra profunda DENTRO da cor (buraco no meio, X, mancha em cima) e a borda brilha. Rodada 13 (`icones-v13.html` → `festoff-icones-v13.png`): 1 F afiado (multicor, preto no alto) · 2 Sinal cortado no fogo · 3 X na sombra (rosa/verde-água) · 4 O de luz (buraco preto) · 5 Luz do Off (fresta) · 6 Amarelo com roxo + F.
- Rodada 13: "Não quero mais símbolo de Wi-Fi (parece VPN)… nem o F". Quer símbolo de festa/festival. Pediu voltar ao início pelas CORES, com o porquê de cada uma. Prancha `cores.html` → `festoff-cores.png`: 1 Pôr do sol na pista (C1) · 2 Nascer do sol · 3 Luz negra · 4 Vaga-lume (minha recomendação: luz que brilha sem rede; rende símbolo).
- Não gostou das amostras de fundo na prancha; pediu o NOME nas cores, com o porquê grande e pouco texto. `cores-nome.html` → `festoff-cores-nome.png` (FestOff em Fredoka, degradê de cada paleta, frase curta).
- Ela mandou de volta o card do C1 original (Pôr do sol na pista: fogo/sol/madrugada/mar/tinta, letra Climate Crisis, ícone mandala de pétalas em fundo tinta, app claro). Interpretado como escolha final da identidade. Perguntei se o ícone mandala fica igual ou se refino mantendo a ideia.
- Pediu o porquê do C1 (expliquei: céu do festival da noite ao dia; letra de festa; mandala = cultura psy + sol se abrindo; app claro para o sol da praia). Depois: "refina a mandala mantendo a ideia". `mandala-refinada.html` → `festoff-mandala-refinada.png`: A fiel com acabamento · B com brilho de sol · C mais delicada (12 pétalas) · D com detalhe de festival.
- Escolheu a D (com detalhe de festival) como ícone PROVISÓRIO. Arquivos em `festoff/icone-provisorio/` (SVG + PNG 1024). Pode trocar até o lançamento nas lojas; registro no INPI planejado é nominativo (só o nome), então o ícone não fica preso.
