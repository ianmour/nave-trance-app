# Cliente: Lizzie (Liziane Almeida) — @lizyanealmeida

- **Quem é:** fotógrafa de festivais (também DJ, mas não é o foco). Quer ser **criadora de conteúdo sobre fotografia**. Mora em Florianópolis; fundadora da @navetrance. Perfil: `estilo/clientes/lizzie-perfil.png`.
- **Capas do perfil:** títulos em letra condensada grossa laranja/creme ("LARGUEI MEU EMPREGO PRESENCIAL"), fotos quentes, cara de cinema.

## Estilo que ela gosta (`referencias/ref-lizzie-01.mp4`)
- Vídeo falado, calmo, com **legenda elegante em duas letras**: a palavra-chave em **cursiva/serifada itálica** (estilo "Nem todo") misturada com **sem serifa limpa** (estilo "sofrimento pós parto"); cor creme/off-white; 1 a 3 linhas; aparece no peito/meio da tela.
- Títulos-chave maiores em cursiva ("Culturas", "Psicose puerperal").
- **Efeitos sonoros**: cliques, barulhinhos sutis quando o texto entra.
- Cor quente de cinema, fundo escuro.
- Para o vídeo do Walter Firmo: alternar **ela falando** + **fotos do Walter Firmo** (tela cheia, com texto), cliques de câmera nas fotos.

## Walter Firmo v3 (27/11) — o que ela pediu depois da v2
- **Cortes:** nada de picotar pausas dentro da frase (ficou "travado"). Cada frase inteira, cortada logo antes da 1ª palavra e logo depois da última. Começo direto, como chamada (sem respiro no início).
- **Animação:** "motion vintage criativo": papel antigo escuro com borda rasgada, granulado de filme, pessoas das fotos recortadas como adesivo de borda creme, tremido de stop-motion, carimbo, letra de máquina de escrever, molduras, visor de câmera. Alterna cena de papel (rosto da foto) ↔ rosto dela. Final: o vídeo dela numa polaroid no meio dos recortes.
- Script: `_tecnico/scripts/gerar-lizzie-v3.mjs` (montagem: `montar-lizzie-v3.py`).

## Walter Firmo v4 (27/11) — pedidos sobre a v3
- **Mostrar a foto INTEIRA** (para analisar o trabalho dele), não só recorte. Solução: foto impressa inteira com borda creme + o recorte da pessoa "saltando" de dentro dela.
- **Fluidez nos cortes:** corte rápido logo que a palavra termina e já entra a próxima frase; pausas longas no meio viram ~0,1 s. Nunca cortar palavra no meio. Conferir cada trecho com o whisper (sobrou pedaço de outra tentativa — "padrão" repetido — no começo de um take).
- **Voz mais alta/impactante:** -12 LUFS, compressão mais forte.
- Final: ela numa polaroid grande com fita, fotos inteiras dele em volta (ela gostou, pediu para caprichar).
- Script: `_tecnico/scripts/gerar-lizzie-v4.mjs` + `lizzie-cortes-v4.py` + `montar-lizzie-v4.py`.

## Referência moderna (28/11) — `referencias/ref-lizzie-moderna-01.mp4`
- Letra fina geométrica minúscula (1–2 palavras), palavras grandes finas em DEGRADÊ (às vezes atrás da pessoa).
- Cartões "de vidro"/UI arredondados em degradê como infográfico: peças A B C D / 1 2 3, calendário com dias, gráfico de linha, etiquetas "+2€".
- Rótulos pequenos de seção no topo ("01 / estratégia"). Cenas limpas de tela cheia (branco/preto) com gráfico.
- Imagem nítida, cor viva e quente, sem granulado. Cortes a cada 3–5 s; o movimento está nos gráficos.
- Pedido: juntar esse estilo moderno com a criatividade da Lizzie (fotos, recorte, palavras atrás).

## CORES DA LIZZIE (sempre usar nos vídeos dela) — tiradas do perfil
- **Laranja forte #F0562D** (títulos das capas), **creme #F6E7D3** (caixas, textos), **verde-petróleo #1E5B54** (fundo de capa), fundo escuro #121212.
- Títulos de capa: letra condensada grossa, maiúscula, laranja. Destaques em serifa creme.
- Não usar rosa/roxo como cor da marca dela (o roxo/neon só aparece nas fotos de festival).
- **Sem efeitos que pareçam passarinho** (sparkle, chime, ping). Ela pediu fluidez: câmera com aproximação contínua (sem saltos de zoom), dissolver curto (0,2 s) nos cortes internos, cenas entrando/saindo suaves.
- **Recorte (fundo removido):** fundo atrás dela LARANJA (dela), sutil — entra/sai devagar (0,5 s), palavras grandes em creme. Nada de fundo escuro.

## REGRAS FIRMES (28/11, depois do Forest Shankara)
- **NÃO recortar o fundo dela** (nada de pessoa recortada, fundo laranja/escuro atrás, palavras atrás da cabeça). Ela achou horrível.
- **Nada retrô/antigo**: sem granulado, papel, filme, tom quente forçado. Imagem limpa, cor natural, qualidade máxima na exportação.
- **Sem "dissolver" com imagem parada nos cortes** (parece que trava). Corte seco e limpo, fluido, câmera com aproximação contínua.
- Estilo: o MODERNO da referência (letra fina, cartões de vidro, rótulos, calendário, gráfico, fotos em cartões) nas cores dela.
- Início sempre com uma chamada de impacto.

## Forest Shankara v8 (28/11) — feita a partir da v4, que ela gostou
- **Pedidos:** sem tratamento de cor (a cor do iPhone como está), sem textura/aspecto retrô, qualidade máxima (4K), animações fluidas acompanhando as palavras, nada no rosto no final, final em motion como no "Indica um amigo", não cortar palavra.
- **Feito:** fala remontada em 4K direto dos vídeos brutos (Drive: Lizy/Video do firmo/Forest shankara, IMG_3234–3240), sem filtro de cor; lista de cortes casada com a v4 pelo som (`_tecnico/scripts/dados-lizzie-forest-v8/`). Frase do aniversário trocada pela tentativa do IMG_3236 ("porque é meu aniversário", sem travada) + "então eu vou comemorar junto com vocês" do IMG_3240 (corte em 15,62 s, conferido com o whisper).
- Sem recorte, sem vinheta, sem dissolver; palavras grandes no alto (sobre a parede), longe do rosto; "06 · meu aniversário" num cartão no peito; lente pequena no canto; final: selo "vem com a gente" no alto + tela verde-petróleo com círculos laranja, ingresso "5 e 6 de dezembro" e @lizyanealmeida.
- Scripts: `montar-fala-4k.py` (montagem 4K sem cor), `alinhar-palavras.py` (tempo das palavras preso ao começo/fim real da voz), `gerar-lizzie-forest-v8.mjs`. Exportação: `render --resolution portrait-4k --quality delivery`.
- Entregas: `final/lizzie/Forest Shankara v8 - 4K para postar.mp4` (≈290 MB) e prévia 1080p em `previas/lizzie/`.

## Forest Shankara v9 (29/11, aba Editor de vídeo) — pedido mais recente
- Estilo e **legenda do vídeo do Firmo** (Poppins 500 + Playfair itálico 600 na palavra-chave; colagem: fotos impressas com borda, fita, recorte da pessoa saltando da foto, letra de máquina de escrever) — **nas cores da moldura da festa** (lilás #C7A6F2, lavanda #F1EAFF, roxo #2A1150, verde-neon #6CF3A0).
- **Legenda: IGUAL à do vídeo do Walter Firmo** (creme #F3E6C8, Poppins 500 56px + Playfair itálico 600 80px também creme — sem trocar a cor). **Nada acima do queixo dela (y < 960)**: elementos sobre ela só em y 980–1240.
- **Moldura do evento** por cima do vídeo (`estilo/clientes/molduras/forest-shankara-moldura-print.jpg`): tudo (legenda, animações, fotos) dentro de x 170–910 / y 390–1490; nada no rosto dela (elementos sobre ela na faixa y 790–1240, legenda y≈1290).
- Fotos **dela** (pasta "Fotos p videos"), não banco de imagem. **Não usar a foto das costas "Trance contra fascismo" (IMG_3461)**; preferir pessoas abraçadas/reunidas. Vídeo dela no festival (IMG_1925.MOV) pode entrar como corte. Fala só do iPhone (não usar os vídeos da câmera/WhatsApp).
- **Partes em que ELA aparece (todos os vídeos dela): QUALIDADE MÁXIMA** — nada de granulado, vinheta, tom quente/desbotado ou "retrô" por cima dela. Imagem limpa (leve limpeza de ruído + nitidez), cor natural, exportar em 4K. Textura só nas cenas de animação, se fizer sentido.
