// Dados fixos do app da UP. É AQUI que o Claude atualiza palcos, DJs, horários e o mapa.
// O que cada pessoa marca no celular (meus DJs, horários digitados, itens, vídeos, GPS) fica só no aparelho dela.
window.UP = {
  versao: '2.0',
  festival: 'Universo Paralello',
  edicao: '19ª edição',
  local: 'Praia de Pratigi · Ituberá, BA',
  inicio: '2026-12-27T12:00',
  dias: ['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04'],

  viagem: [
    { id: 'ida', titulo: 'Ônibus da ida', quando: '2026-12-26T01:00', alarmes: [180, 120, 60, 30] },
    { id: 'volta', titulo: 'Ônibus da volta', quando: '2027-01-03T16:00', alarmes: [240, 180, 120, 60, 30] }
  ],
  drive: 'https://drive.google.com/drive/folders/18edG5UgfCqTGkmD_R4SkpFAsml74uQ7j',

  // x, y = posição no mapa (0 a 100). POSIÇÕES DE EXEMPLO até sair o mapa oficial.
  palcos: [
    { id: 'main', nome: 'Main Floor', estilo: 'Psytrance', cor: '#F16530', foto: 'fotos/main-floor.jpg', x: 47, y: 40,
      sobre: 'O palco principal, debaixo da tenda gigante colorida no meio dos coqueiros.' },
    { id: '303', nome: '303 Stage', estilo: 'Psytrance', cor: '#7B4BD6', foto: 'fotos/303-stage.jpg', x: 63, y: 27,
      sobre: 'Segundo palco de psytrance, decoração geométrica e som pesado.' },
    { id: 'tropik', nome: 'Tropikalien', estilo: 'Dark · floresta', cor: '#E1474A', foto: 'fotos/tropikalien.jpg', x: 79, y: 50,
      sobre: 'O palco da floresta, mais escuro e intenso, ao fundo da área.' },
    { id: 'paralello', nome: 'Palco Paralello', estilo: 'Shows ao vivo', cor: '#F6B932', foto: 'fotos/palco-paralello.jpg', x: 58, y: 63,
      sobre: 'Shows ao vivo: reggae, MPB, rap e outros sons.' },
    { id: 'beach', nome: 'UP Beach Club', estilo: 'House · techno', cor: '#21A697', foto: 'fotos/up-beach-club.jpg', x: 33, y: 20,
      sobre: 'Na areia, de frente para o mar.' },
    { id: 'artboat', nome: 'Artboat', estilo: 'House · techno', cor: '#2F7FE0', foto: 'fotos/artboat.jpg', x: 32, y: 76,
      sobre: 'Pista de house e techno perto da praia.' },
    { id: 'circulou', nome: 'Circulou', estilo: 'Arte e cultura', cor: '#B8D94A', foto: 'fotos/circulou.jpg', x: 64, y: 84,
      sobre: 'Arte, cultura e o famoso cocar gigante.' }
  ],

  // Fotos gerais (edições passadas) para o visual do app
  fotos: ['fotos/geral-1.jpg', 'fotos/geral-12.jpg', 'fotos/geral-9.jpg', 'fotos/geral-3.jpg', 'fotos/geral-7.jpg', 'fotos/geral-11.jpg',
    'fotos/geral-13.jpg', 'fotos/geral-6.jpg', 'fotos/geral-10.jpg', 'fotos/geral-16.jpg', 'fotos/geral-4.jpg', 'fotos/geral-8.jpg', 'fotos/geral-14.jpg'],
  fotoCamping: 'fotos/geral-14.jpg',

  // Line-up: { id, nome, palco, dia: 'AAAA-MM-DD', ini: 'HH:MM', fim: 'HH:MM', favorito }
  // favorito = já vem marcado na primeira vez que o app abre (cada um desmarca no próprio celular).
  djs: [
    { id: 'charlotte', nome: 'Charlotte de Witte', palco: 'main', favorito: true },
    { id: 'indira', nome: 'Indira Paganotto', palco: 'main', favorito: true },
    { id: 'ajja', nome: 'Ajja', palco: 'main', favorito: true },
    { id: 'pandora', nome: 'Pandora', palco: '', favorito: true },
    { id: 'clayton', nome: 'Clayton Racha', palco: '', favorito: true }
  ]
};
