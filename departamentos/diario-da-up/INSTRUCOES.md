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
