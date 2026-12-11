// Dados fixos do app da UP. É AQUI que o Claude atualiza palcos, DJs e horários oficiais.
// O que a pessoa marca no celular (meus DJs, horários que ela digitou, itens, vídeos, mapa) fica guardado só no aparelho dela.
window.UP = {
  versao: '1.0',
  festival: 'Universo Paralello #19',
  local: 'Praia de Pratigi · Ituberá (BA)',
  // Dias de festa (27/12/2026 a 04/01/2027)
  dias: ['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04'],

  // Viagem (horário da Bahia). Os alarmes viram eventos na agenda do iPhone.
  viagem: [
    { id: 'ida', titulo: 'Ônibus da ida (excursão)', quando: '2026-12-26T01:00', alarmes: [180, 120, 60, 30] },
    { id: 'volta', titulo: 'Ônibus da volta (excursão)', quando: '2027-01-03T16:00', alarmes: [240, 180, 120, 60, 30] }
  ],

  // Pasta do Drive para subir os clipes do Diário da UP
  drive: 'https://drive.google.com/drive/folders/18edG5UgfCqTGkmD_R4SkpFAsml74uQ7j',

  // Palcos (conferir com o mapa oficial do festival)
  palcos: [
    { id: 'main', nome: 'Main Floor', estilo: 'psytrance', cor: '#FC3B7F' },
    { id: '303', nome: '303 Stage', estilo: 'psytrance', cor: '#2F63E0' },
    { id: 'tropik', nome: 'Tropikalien', estilo: 'dark / floresta', cor: '#3BE38C' },
    { id: 'paralello', nome: 'Palco Paralello', estilo: 'shows ao vivo', cor: '#FFC83B' },
    { id: 'beach', nome: 'UP Beach Club', estilo: 'house / techno', cor: '#FF8A3B' },
    { id: 'artboat', nome: 'Artboat', estilo: 'house / techno', cor: '#B57BFF' },
    { id: 'circulou', nome: 'Circulou', estilo: 'arte e cultura', cor: '#FEF1CF' }
  ],

  // Line-up oficial: { id, nome, palco, dia: 'AAAA-MM-DD', ini: 'HH:MM', fim: 'HH:MM' }
  // dia/ini/fim ficam vazios até a organização soltar os horários.
  djs: []
};
