// Pacote do festival SAMSARA LEAVE (Praia de Riacho Doce, Maceió · 16 e 17/01/2027). Abre só com o código SAMSARA (não aparece na lista).
// Guia não oficial, montado para a apresentação. Falta confirmar com a organização: horários, line-up, planta do espaço novo, banheiros, bares e lojas.
// Fotos: recortes de posts do Instagram (@samsaraleave, @metaverse.foto, @leovianafilm), só palco/decoração, sem rostos. Trocar pelas oficiais depois da conversa.
window.UP = {
  id: 'samsara', // usado no relatório de uso
  avisos: 'avisos/samsara.json', // avisos da organização: o app baixa quando tem internet
  versao: '0.2',
  chave: 'festoff-samsara-dados', chaveMapa: 'festoff-samsara-mapa',
  festival: 'Samsara Leave', nomeCompleto: 'Samsara Leave', edicao: 'Riacho Doce',
  naoOficial: true, nomeCurto: 'Samsara',
  local: 'Praia de Riacho Doce · Maceió, AL', cidade: 'Riacho Doce', periodo: '16 e 17/01',
  coords: { lat: -9.556955, lon: -35.638529 },
  inicio: '2027-01-16T16:00', fim: '2027-01-18', // horário a confirmar
  dias: ['2027-01-16', '2027-01-17'],
  viagem: [], drive: '', diario: 'Diário do rolê', taxaCashless: 0,
  tema: { arco: 'linear-gradient(90deg,#1B3A8C,#1FA6C9,#7ED9B4,#F08A2B)', mar: '#1FA6C9', laranja: '#F08A2B', roxo: '#6E5BC9', amarelo: '#F6B932' },
  slides: [[0, 'Samsara Leave', 'A festa te espera', '{meus}'], [1, 'Pé na areia', 'Dois dias de pista em Riacho Doce', 'Programação em "Meu dia"'],
    [2, 'Madrugada', 'Luzes até o amanhecer', 'Seus amigos em "Amigos"'], [3, 'Amanhecer', 'Fica até o sol nascer', 'Lembretes na sua agenda']],

  // Mapa: não há foto aérea; o "mapa" é um quadro de 600 × 900 m com o norte para cima, centrado no palco (posições em % desse quadro).
  // Local: o mesmo da edição de 2026 (Samsara Beach, coqueiral entre a AL-101 e a praia, ao lado da casa com piscina). A CONFIRMAR com a organização.
  mapa: { img: null, credito: 'Satélite Sentinel-2 (EOX) e OpenStreetMap',
    geo: { pontos: [{ x: 20, y: 20, lat: -9.55453, lon: -35.640169 }, { x: 80, y: 80, lat: -9.55938, lon: -35.636889 }], norte: 0, centro: { lat: -9.556955, lon: -35.638529 } } },
  // Pedaços do mapa do mundo da região (OpenStreetMap via Protomaps), guardados no app para usar sem internet.
  mundo: { pasta: 'mundo/samsara', limites: [-35.8, -9.7, -35.5, -9.45], maxzoom: 15 },
  // Espaço 3D próprio: palco reto com a arte, ferro, cabine do DJ, tendas, lona da pista e luzes. Pista virada para o lado da terra (azimute 323°), palco de costas para o mar.
  zoomMapa: 18.4, rumoMapa: 143, // abre perto, olhando o palco de frente (da pista para o mar)
  cena3d: { modulo: 'samsara3d.js', palco: [-35.638529, -9.556955], pista: 323, pasta: 'samsara/', limite: true },

  // Tábua de marés (previsão do tabuademares.com, estação Maceió-AL, horário de Brasília).
  mares: { local: 'Maceió (AL)', fonte: 'tabuademares.com', dias: {
    '2027-01-15': [['02:16', 0.6], ['08:31', 1.6], ['14:40', 0.7], ['20:55', 1.6]],
    '2027-01-16': [['03:20', 0.6], ['09:37', 1.5], ['15:56', 0.7], ['22:10', 1.6]],
    '2027-01-17': [['04:39', 0.6], ['10:55', 1.5], ['17:22', 0.6], ['23:33', 1.6]],
    '2027-01-18': [['06:01', 0.6], ['12:11', 1.6], ['18:40', 0.4]] } },
  // Festa de um palco só. Por enquanto, só ele no mapa.
  palcos: [
    { id: 'palco', nome: 'Palco Samsara', estilo: 'Psytrance', cor: '#F08A2B', foto: 'samsara/fotos/palco.jpg', x: 52.5, y: 52.2, // marcador atrás do palco (para não tampar a fachada)
      sobre: 'O palco único da festa, de costas para o mar, com a pista embaixo da lona colorida. Line-up e horários entram aqui assim que a organização divulgar.' }
  ],
  // Pontos da festa: posições tiradas do vídeo de drone da edição passada (@samsaraleave). Ajustar quando a organização divulgar a planta.
  // Formato: { nome: 'Banheiros', tipo: 'banheiro', x: 45, y: 52 }
  marcos: [
    { nome: 'Bar', tipo: 'bar', x: 40.53, y: 49.75 },
    { nome: 'Banheiros', tipo: 'banheiros', x: 40.19, y: 45.75 },
    { nome: 'Estacionamento', tipo: 'estacionamento', x: 57.19, y: 47.5 },
    { nome: 'Entrada', tipo: 'entrada', x: 42.98, y: 43.79 }
  ],
  guia: [
    { titulo: 'Entrada e ingresso', icone: 'ingresso', aviso: 'Salve o ingresso no celular antes de ir', itens: [
      'Deixe o ingresso salvo no celular (print ou PDF) antes de sair de casa: o sinal pode falhar na entrada.',
      'Leve documento com foto (físico ou digital).'] },
    { titulo: 'Como chegar', icone: 'carro', aviso: 'Fica na AL-101 Norte, em Riacho Doce', itens: [
      'A festa é na praia de Riacho Doce, litoral norte de Maceió, na beira da AL-101 Norte (entre a vila de Riacho Doce e o resort Pratagy).',
      'Abra o Mapa do app antes de sair: ele funciona sem internet e mostra você e a festa.'] },
    { titulo: 'Praia e sol', icone: 'sol', aviso: 'Protetor, boné e água', itens: [
      'A pista é pé na areia, embaixo da lona: protetor solar, boné e óculos ajudam muito de dia.',
      'Veja a maré no início do app antes de ir para a água.'] },
    { titulo: 'Água e saúde', icone: 'saude', aviso: 'Beba água várias vezes durante a noite', itens: [
      'Beba água várias vezes durante a noite, mesmo sem sede.',
      'Se alguém passar mal, procure a equipe de saúde ou a produção. Detalhes da organização em breve.'] },
    { titulo: 'Volta pra casa', icone: 'onibus', aviso: 'Combine a volta antes de sair de casa', itens: [
      'Combine com o grupo um ponto de encontro e a hora de ir embora.',
      'Planeje a volta antes de sair: carona, aplicativo ou táxi. Na saída, o sinal costuma ficar congestionado.'] },
    { titulo: 'Informações da organização', icone: 'ajuda', aviso: 'Mais avisos da organização em breve', itens: [
      'Horários, regras, banheiros, bares e serviços entram aqui assim que a organização divulgar.'] }
  ],
  // Fotos dos cartões (recortes sem rostos): 1ª = guia, 2ª = topo do guia; as outras vão nos cartões do início.
  fotos: ['samsara/fotos/palco-lona.jpg', 'samsara/fotos/capa-larga.jpg', 'samsara/fotos/farol.jpg', 'samsara/fotos/lona.jpg', 'samsara/fotos/entrada.jpg',
    'samsara/fotos/vista-dj.jpg', 'samsara/fotos/bambu.jpg', 'samsara/fotos/dj-costas.jpg', 'samsara/fotos/dj-maos.jpg'],
  fotosCartoes: ['samsara/fotos/farol.jpg', 'samsara/fotos/lona.jpg', 'samsara/fotos/entrada.jpg', 'samsara/fotos/vista-dj.jpg', 'samsara/fotos/bambu.jpg', 'samsara/fotos/dj-costas.jpg', 'samsara/fotos/dj-maos.jpg'],
  fotoCamping: 'samsara/fotos/bambu.jpg',
  itens: ['Ingresso no celular', 'Documento com foto', 'Cartão e um pouco de dinheiro', 'Celular carregado', 'Power bank', 'Garrafa de água',
    'Protetor solar', 'Boné ou chapéu', 'Óculos de sol', 'Protetor de ouvido', 'Casaco leve para a madrugada', 'Chinelo ou tênis confortável', 'Remédios pessoais', 'Combinar a volta para casa'],
  videos: ['Chegada e entrada', 'O palco de dia', 'Pôr do sol na pista', 'Trecho de um set favorito (público e luzes)', 'Amanhecer na pista', 'Despedida'],
  // Line-up: ainda não divulgado (o site diz "anúncio em breve").
  djs: []
};
