// Pacote do festival SAMSARA LEAVE (Alagoas · 16 e 17/01/2027 · after oficial do Universo Paralello, segundo o Instagram @samsaraleave). PROVISÓRIO: montado antes da conversa com a organização.
// Falta confirmar com eles: horário, local exato, palcos, line-up, mapa, logo, cores e fotos. As imagens são artes provisórias.
window.UP = {
  id: 'samsara', // usado no relatório de uso
  avisos: 'avisos/samsara.json', // avisos da organização: o app baixa quando tem internet (editar o arquivo e publicar)
  versao: '0.1',
  chave: 'festoff-samsara-dados', chaveMapa: 'festoff-samsara-mapa',
  festival: 'Samsara Leave', nomeCompleto: 'Samsara Leave', edicao: 'after',
  local: 'Alagoas · local a confirmar', cidade: 'Alagoas', periodo: '16 e 17/01',
  coords: { lat: -9.6498, lon: -35.7089 }, // Maceió, provisório (trocar pelo local da festa)
  inicio: '2027-01-16T16:00', fim: '2027-01-18', // horário a confirmar
  dias: ['2027-01-16', '2027-01-17'],
  viagem: [], drive: '', diario: 'Diário do rolê', taxaCashless: 0,
  tema: { arco: 'linear-gradient(90deg,#1B3A8C,#1FA6C9,#7ED9B4,#F08A2B)', mar: '#1FA6C9', laranja: '#F08A2B', roxo: '#6E5BC9', amarelo: '#F6B932' },
  slides: [[0, 'Samsara Leave', 'A festa te espera', '{meus}'], [1, 'After oficial', 'Dois dias de pista em Alagoas', 'Programação em "Meu dia"'],
    [2, 'Madrugada', 'Luzes até o amanhecer', 'Seus amigos em "Amigos"'], [3, 'Amanhecer', 'Fica até o sol nascer', 'Lembretes na sua agenda']],
  mapa: { img: 'samsara/mapa-em-breve.jpg', credito: 'Mapa oficial em breve', geo: null },
  // Tábua de marés (previsão do tabuademares.com, estação Maceió-AL, horário de Brasília). Trocar pela estação mais perto do local da festa.
  mares: { local: 'Maceió (AL)', fonte: 'tabuademares.com', dias: {
    '2027-01-15': [['02:16', 0.6], ['08:31', 1.6], ['14:40', 0.7], ['20:55', 1.6]],
    '2027-01-16': [['03:20', 0.6], ['09:37', 1.5], ['15:56', 0.7], ['22:10', 1.6]],
    '2027-01-17': [['04:39', 0.6], ['10:55', 1.5], ['17:22', 0.6], ['23:33', 1.6]],
    '2027-01-18': [['06:01', 0.6], ['12:11', 1.6], ['18:40', 0.4]] } },
  palcos: [
    { id: 'pista', nome: 'Pista principal', estilo: 'Psytrance', cor: '#1FA6C9', foto: 'samsara/capa-larga.jpg', x: 50, y: 45, confirmar: true,
      sobre: 'Os palcos, os horários e o line-up entram aqui assim que a organização confirmar.' }
  ],
  marcos: [],
  guia: [
    { titulo: 'Entrada e ingresso', icone: 'ingresso', aviso: 'Salve o ingresso no celular antes de ir', itens: [
      'Deixe o ingresso salvo no celular (print ou PDF) antes de sair de casa: o sinal pode falhar na entrada.',
      'Leve documento com foto (físico ou digital).'] },
    { titulo: 'Água e saúde', icone: 'saude', aviso: 'Beba água várias vezes durante a noite', itens: [
      'Beba água várias vezes durante a noite, mesmo sem sede.',
      'Se alguém passar mal, procure a equipe de saúde ou a produção. Detalhes da organização em breve.'] },
    { titulo: 'Volta pra casa', icone: 'onibus', aviso: 'Combine a volta antes de sair de casa', itens: [
      'Combine com o grupo um ponto de encontro e a hora de ir embora.',
      'Planeje a volta antes de sair: carona, aplicativo ou táxi. Na saída, o sinal costuma ficar congestionado.'] },
    { titulo: 'Informações da organização', icone: 'ajuda', aviso: 'Mais avisos da organização em breve', itens: [
      'Horários, regras e serviços do festival entram aqui assim que a organização enviar.'] }
  ],
  fotos: ['samsara/capa.jpg', 'samsara/f2.jpg', 'samsara/f3.jpg', 'samsara/f4.jpg', 'samsara/f5.jpg', 'samsara/f6.jpg', 'samsara/f7.jpg', 'samsara/f8.jpg'],
  fotoCamping: 'samsara/f8.jpg',
  itens: ['Ingresso no celular', 'Documento com foto', 'Cartão e um pouco de dinheiro', 'Celular carregado', 'Power bank', 'Garrafa de água',
    'Protetor de ouvido', 'Casaco leve para a madrugada', 'Tênis confortável', 'Remédios pessoais', 'Combinar a volta para casa'],
  videos: ['Chegada e entrada', 'Primeira pista da noite', 'Trecho de um set favorito (público e luzes)', 'Amanhecer na pista', 'Despedida'],
  // Line-up parcial visto no Instagram (13/12). Horários ainda não saíram.
  djs: [
    { id: 'luna', nome: 'Luna', palco: 'pista' },
    { id: 'durs-who-knows', nome: 'Durs b2b Who Knows', palco: 'pista' }
  ]
};
