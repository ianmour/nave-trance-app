# FestOff — organização do app (12/12/2026)

**Ideia:** um app só (FestOff). Cada festival parceiro entra como um **pacote**: nome, cores, logo, mapa, palcos, programação, guia. Nunca se cria um app do zero.

## Fluxo de quem usa
1. **Abre o app** → tela "Qual é o seu próximo rolê?": festivais parceiros (o mais próximo da data primeiro), busca e "Tenho um código ou QR".
2. **Escolhe o festival** → página do festival: data, local, nº de palcos, o que vem no pacote.
3. **Baixa o festival** (com internet, uma vez) → depois funciona sem sinal.
4. **O app "veste" o festival** → abas de sempre (Início, Mapa, Meu dia, Amigos, Gastos, Itens) com a cara daquele festival.
5. **Depois do festival** → vira "Lembrança" (sets, fotos, gastos guardados); cupom some; dá para apagar e liberar espaço.

## Entradas
- **Link/QR do festival** (site, ingresso, bio do Instagram, entrada) → abre direto no festival certo. Canal principal.
- **Busca** no app.
- **Volta ao app** → abre direto no festival que está acontecendo ou no próximo.

## Mais de um festival
Tela **"Meus festivais"**: o que está acontecendo fica em destaque ("AGORA"), os outros embaixo, "+ Adicionar festival" e "Lembranças". Trocar de festival = voltar a essa tela.

## Lado do festival (o "pós")
Painel do parceiro para atualizar horários, mapa e avisos → gera nova versão do pacote; quem já baixou recebe ao ter sinal.

## Trabalho a cada parceria
Montar o pacote (nome, cores, logo, mapa georreferenciado, palcos, programação, guia).

Imagem: `festoff-arquitetura.png` (fonte `fluxo.html`).

## Painel do festival (desenhado em 12/12/2026)
Imagem: `festoff-painel.png` (fonte `painel.html`). Site no computador (ex.: painel.festoff.app/<festival>).
- **Menu:** Visão geral · Programação · Mapa e palcos · Avisos · Guia do festival · Cara do festival · Cupons e parceiros · Equipe.
- **Programação:** grade dias × palcos; arrastar set muda horário/palco; importar planilha; "+ Novo set".
- **Prévia ao lado:** como fica no celular + lista "O que vai mudar".
- **Publicar mudanças (N):** nada muda no app até publicar → vira nova versão do pacote → chega no app quando a pessoa tiver sinal.
- **Avisos:** urgentes (ex.: pausa por chuva) e agendados.
- **Mapa e palcos:** subir mapa, arrastar palcos, GPS por 2 pontos conhecidos.
- **Cara do festival:** nome, logo, capa, cores, link/QR de divulgação.
- **Cupons e parceiros:** ex.: cupom de 1 água, uso único, some do app depois.
- **Equipe:** quem edita e quem só olha.
