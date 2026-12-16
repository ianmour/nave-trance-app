// Catálogo do FestOff: cada festival parceiro é um "pacote". Para entrar um festival novo, o Claude acrescenta aqui.
window.FESTIVAIS = [
  {
    id: 'up19', codigo: 'UP19',
    nome: 'Réveillon em Pratigi', curto: 'Pratigi',
    local: 'Praia de Pratigi · Ituberá, BA · guia não oficial',
    inicio: '2026-12-27', fim: '2027-01-04',
    capa: 'artes/palco-main.jpg', palcos: 7, dias: 9, tamanho: '4 MB',
    inclui: ['Programação e DJs', 'Mapa com GPS sem internet', 'Amigos e posição por SMS', 'Gastos da pulseira e itens', 'Guia do festival'],
    dados: 'dados.js',
    testar: ['artes/arte-1.jpg', 'fotos/mapa-up18.jpg', 'dados.js']
  },
  {
    id: 'samsara', codigo: 'SAMSARA', oculto: true, // escondido: só abre com o código SAMSARA ou o link ?f=samsara (ainda não é parceiro)
    nome: 'Samsara Leave', curto: 'Samsara',
    local: 'Praia de Riacho Doce · Maceió, AL · guia não oficial',
    inicio: '2027-01-16', fim: '2027-01-17',
    capa: 'samsara/fotos/capa-larga.jpg', palcos: 1, dias: 2, tamanho: '5 MB',
    inclui: ['Mapa 3D do palco com GPS sem internet', 'Programação (assim que sair)', 'Amigos e posição por SMS', 'Gastos e itens', 'Guia da festa'],
    dados: 'dados-samsara.js',
    testar: ['samsara/fotos/palco.jpg', 'dados-samsara.js']
  }
];
// festivais bloqueados não existem para o app (nem na lista, nem com código, nem pelo link)
window.FESTIVAIS = window.FESTIVAIS.filter(function (f) { return !f.bloqueado; });
