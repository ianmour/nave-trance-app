/* FestOff (rodando o festival UP 19) · visual branco com as cores do FestOff. Tudo fica guardado no próprio celular e funciona sem internet. */
(function () {
  'use strict';
  var U = window.UP;
  var CHAVE = U.chave || 'up19-dados', CHAVE_MAPA = U.chaveMapa || 'up19-mapa-img', DUR = 90;

  /* ---------- guardar ---------- */
  function ler(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function gravar() { try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) { aviso('Memória cheia: não consegui salvar'); } }
  if (U.tema) { var rs = document.documentElement.style; Object.keys(U.tema).forEach(function (k) { rs.setProperty('--' + k, U.tema[k]); }); }
  var D = ler(CHAVE), primeiraVez = !D;
  D = D || {};
  D.meus = D.meus || {}; D.alarmes = D.alarmes || {}; D.edicoes = D.edicoes || {}; D.extras = D.extras || []; D.apagados = D.apagados || {};
  D.itens = D.itens || ITENS(); D.videos = D.videos || VIDEOS(); D.pinos = D.pinos || []; D.combinado = D.combinado || '';
  D.pos = D.pos || {}; D.calib = D.calib || []; D.amigos = D.amigos || [{ nome: '', tel: '' }, { nome: '', tel: '' }]; D.meuNome = D.meuNome || ''; D.posAmigos = D.posAmigos || {}; D.campingGeo = D.campingGeo || null; D.encontroGeo = D.encontroGeo || null; D.gastos = D.gastos || []; D.cargas = D.cargas || []; D.ajustes = D.ajustes || []; D.listas = D.listas || {}; D.takes = D.takes || []; D.aba = D.aba || 'inicio'; D.sel = D.sel || 'main';
  // Antes, 5 DJs vinham marcados de fábrica (escolha da dona do app). Quem ficou só com eles, sem mexer, começa com a lista vazia.
  if (!D.semFabrica) { var fab = ['ajja', 'charlotte', 'clayton', 'indira', 'pandora'], ks = Object.keys(D.meus).sort();
    if (ks.length && ks.length <= 5 && ks.every(function (k) { return fab.indexOf(k) >= 0; }) && !Object.keys(D.alarmes || {}).length) D.meus = {};
    D.semFabrica = true; }
  if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist(); } catch (e) {} }
  gravar();

  function ITENS() {
    if (U.itens) return U.itens.map(function (t) { return { t: t, ok: false }; });
    return ['Ingresso / pulseira', 'Documento com foto', 'Cartão e um pouco de dinheiro', 'Celular e carregador', 'Power bank carregado', 'Barraca',
      'Saco de dormir ou colchonete', 'Lanterna de cabeça', 'Protetor solar', 'Repelente', 'Boné ou chapéu', 'Óculos de sol', 'Garrafa de água',
      'Roupas leves', 'Casaco leve para a madrugada', 'Capa de chuva', 'Chinelo', 'Tênis confortável', 'Toalha', 'Escova, pasta e itens de banho',
      'Remédios pessoais', 'Protetor de ouvido', 'Cadeado pequeno', 'Saquinhos zip (celular contra areia e água)', 'Lenço umedecido e papel higiênico',
      'Pochete', 'Espaço livre no celular para os vídeos'].map(function (t) { return { t: t, ok: false }; });
  }
  function VIDEOS() {
    if (U.videos) return U.videos.map(function (t) { return { t: t, ok: false, sub: false }; });
    return ['Saída: ônibus da excursão de madrugada', 'Chegada em Pratigi e montando a barraca', 'Tour rápido pelos palcos', 'Pôr do sol no Main Floor',
      'Rotina do dia: comida, praia, descanso', 'Trecho de um set favorito (público e luzes)', 'Virada do ano', 'Despedida e volta'].map(function (t) { return { t: t, ok: false, sub: false }; });
  }

  /* ---------- ajudantes ---------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function data(dia, hora) { if (!dia || !hora) return null; var p = dia.split('-'), h = hora.split(':'); return new Date(+p[0], +p[1] - 1, +p[2], +h[0], +h[1]); }
  function dataISO(s) { var p = s.split('T'); return data(p[0], p[1]); }
  var SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  function diaCurto(dia) { var d = data(dia, '12:00'); return SEM[d.getDay()] + ' ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1); }
  function hhmm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function isoDia(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  // Contagem que se atualiza sozinha na tela (sem redesenhar tudo)
  function conta(alvo) { var t = +alvo; return '<span data-falta="' + t + '">' + falta(t - Date.now()) + '</span>'; }
  function tic() { var vira = false; [].forEach.call(document.querySelectorAll('[data-falta]'), function (e) { var r = +e.dataset.falta - Date.now(); if (r <= 0) vira = true; var tx = falta(r); if (e.textContent !== tx) e.textContent = tx; }); return vira; }
  function falta(ms) {
    var m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60;
    if (d > 0) return d + (d > 1 ? ' dias ' : ' dia ') + h + 'h';
    if (h > 0) return h + 'h ' + pad(mi) + 'min';
    return mi + ' min';
  }
  function diaDeFesta(d) { return isoDia(new Date(d.getTime() - 8 * 3600000)); } // madrugada conta como a noite anterior
  function palco(id) { if (id === 'camping') { CAMPING.foto = U.fotoCamping; return CAMPING; } for (var i = 0; i < U.palcos.length; i++) if (U.palcos[i].id === id) return U.palcos[i]; return { id: '', nome: 'Palco a confirmar', estilo: '', cor: '#8A90A6', foto: U.fotos[0], x: 50, y: 50 }; }
  /* ---------- patrocinadores: cartão no carrossel, marcador grande no mapa e bússola até eles ---------- */
  try { var qs = location.search; if (/[?&]demo=1/.test(qs)) localStorage.setItem('festoff-demo', '1'); if (/[?&]demo=0/.test(qs)) localStorage.removeItem('festoff-demo'); } catch (e) {}
  var DEMO = (function () { try { return localStorage.getItem('festoff-demo') === '1'; } catch (e) { return false; } })();
  function patros() {
    var l = (U.patrocinadores || []).slice();
    if (DEMO && !l.length) l.push({ id: 'demo', nome: 'Seu patrocinador', chamada: 'Espaço do patrocinador', texto: 'A marca que apoia o festival aparece aqui, no mapa e na bússola.', cor: '#C13CFF', x: U.demoPatroX || 64, y: U.demoPatroY || 50, produtos: [{ nome: 'Produto do patrocinador', valor: 15, cat: 'bebida' }] });
    return l;
  }
  function patroGeo(p) { if (p.lat != null) return { lat: p.lat, lon: p.lon }; return p.x != null ? mapaParaGeo(p.x, p.y) : null; }
  function patroSelo(p) { return p.logo ? '<img src="' + p.logo + '" alt="">' : '<b>' + esc((p.nome || '?').charAt(0)) + '</b>'; }
  function patroPin(p, solto) { return '<button class="patro-pin" data-acao="bussola" data-destino="s:' + esc(p.id) + '"' + (solto ? ' style="left:' + p.x + '%;top:' + p.y + '%;position:absolute"' : '') + '><span class="patro-cx"><span class="patro-logo" style="--cor:' + (p.cor || '#C13CFF') + '">' + patroSelo(p) + '</span><span class="patro-txt"><b>' + esc(p.nome) + '</b><small>' + ic('seta') + 'Bússola até aqui</small></span></span><i class="patro-ponta"></i></button>'; }
  /* ---------- relatório de uso: contagem ANÔNIMA (sem nome, telefone ou localização), 1 por celular por dia ---------- */
  var RELATORIO = 'https://festoff-relatorio.festoff.workers.dev';
  var VERSAO_APP = 'v160'; // subir junto com o sw.js
  function usoHoje() { D.uso = D.uso || {}; var dia = isoDia(new Date()); return D.uso[dia] = D.uso[dia] || {}; }
  function contar(tipo, chave) { // tocar 50 vezes conta 1
    var u = usoHoje();
    if (chave === undefined) { if (!u[tipo]) { u[tipo] = 1; gravar(); } return; }
    u[tipo] = u[tipo] || {}; if (!u[tipo][chave]) { u[tipo][chave] = 1; gravar(); }
  }
  /* ---------- notificações no celular (Web Push): a pessoa ativa num toque ---------- */
  var VAPID_PUB = 'BHmkso_S_uQ2RGDzQAsxrG59LfcaVw0yz6osUcxnQs91Op0MASsUFE6zxdvutdam5T5ZV9uTBC-Oa36ZN-thMn0';
  var ehAndroid = /Android/i.test(navigator.userAgent);
  var ehIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var instalado = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  function pushPossivel() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function cartaoPush() {
    if (DEMO || !U.id || D.pushOk || D.pushFechado) return '';
    if (pushPossivel() && Notification.permission === 'denied') return '';
    var precisaInstalar = ehIOS && !instalado;
    if (!pushPossivel() && !precisaInstalar) return '';
    return '<div class="cartao-push"><span class="sino">🔔</span><div><b>Receba os avisos antes do festival</b><small>' + (precisaInstalar ? 'No iPhone, primeiro adicione o app à Tela de Início (Compartilhar → Adicionar à Tela de Início) e abra por lá.' : 'Horários, line-up e como chegar: chega no celular enquanto você tem internet.') + '</small>' +
      (precisaInstalar ? '' : '<button class="btn" data-acao="ativar-push">Ativar avisos</button>') + '</div><button class="fechar-push" data-acao="fechar-push" aria-label="Agora não">✕</button></div>';
  }
  // 1ª vez que abre (no iPhone: já instalado na Tela de Início): tela cheia perguntando dos avisos
  function perguntarPush() {
    if (DEMO || !U.id || D.pushOk || D.pushPerguntado || !pushPossivel() || Notification.permission !== 'default') return false;
    if (ehIOS && !instalado) return false;
    if (!$('#pagina').hidden || !$('#folha').hidden) return false;
    D.pushPerguntado = true; gravar();
    var pg = $('#pagina'); pg.className = 'pagina tela-aviso';
    pg.innerHTML = '<div class="aviso-tela"><img class="aviso-marca" src="icones/mandala-192.png" alt=""><p class="aviso-rot">Bem-vindo ao FestOff</p><h1>Quer receber os avisos antes do festival?</h1>' +
      '<p class="aviso-txt">Horários, line-up, como chegar e o que levar: a organização avisa no seu celular enquanto você ainda tem internet. Lá dentro quase não tem sinal, então tudo fica salvo no app.</p>' +
      '<button class="btn largo" data-acao="push-sim">Sim, quero os avisos</button><button class="btn largo contorno-escuro" data-acao="push-nao">Agora não</button></div>';
    pg.hidden = false; return true;
  }
  function b64uBytes(s) { var b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function inscreverPush(sub) { return fetch(RELATORIO + '/inscrever', { method: 'POST', body: JSON.stringify({ f: U.id, sub: sub.toJSON() }), headers: { 'Content-Type': 'text/plain' } }).then(function (r) { if (!r.ok) throw new Error('servidor'); D.pushOk = true; D.pushEm = Date.now(); gravar(); }); }
  function ativarPush() {
    if (!pushPossivel()) { aviso('Este celular não aceita notificações do app'); return Promise.resolve(); }
    if (navigator.onLine === false) { aviso('Precisa de internet para ativar'); return Promise.resolve(); }
    return Notification.requestPermission().then(function (p) {
      if (p !== 'granted') { aviso('Notificações não liberadas'); return redesenhar(); }
      return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uBytes(VAPID_PUB) }); }); })
        .then(inscreverPush).then(function () { redesenhar(); aviso('Pronto! Os avisos vão chegar no celular'); });
    }).catch(function () { aviso('Não deu para ativar agora. Tente de novo com internet.'); });
  }
  function renovarPush() { // de vez em quando confirma a inscrição (o celular pode trocar o endereço)
    if (!D.pushOk || !pushPossivel() || Notification.permission !== 'granted' || navigator.onLine === false || (D.pushEm && Date.now() - D.pushEm < 3 * 86400000)) return;
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) { if (s) return inscreverPush(s); D.pushOk = false; gravar(); }).catch(function () {});
  }
  function contouAbrir() { var u = usoHoje(); u.abriu = (u.abriu || 0) + 1; gravar(); }
  function aparelho() { try { var a = localStorage.getItem('festoff-aparelho'); if (!a) { a = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem('festoff-aparelho', a); } return a; } catch (e) { return ''; } }
  function enviarUso(forcar) {
    if (DEMO || !U.id || !D.uso || !window.fetch || navigator.onLine === false) return;
    enviarPesquisa();
    if (!forcar && D.usoEnviado && Date.now() - D.usoEnviado < 10 * 60000) return;
    var a = aparelho(); if (!a) return;
    var dias = {}; Object.keys(D.uso).sort().slice(-40).forEach(function (k) { dias[k] = D.uso[k]; });
    try { fetch(RELATORIO + '/u', { method: 'POST', body: JSON.stringify({ f: U.id, a: a, dias: dias, m: Object.keys(D.meus).filter(function (id) { return D.meus[id] && /^[\w.:\-]{1,90}$/.test(id) && !/^x/.test(id); }) }), headers: { 'Content-Type': 'text/plain' }, keepalive: true }).then(function (r) { if (r.ok) { D.usoEnviado = Date.now(); gravar(); } }).catch(function () {}); } catch (e) {}
  }
  function posPalco(p) { if (p.id === 'camping') return campingPos() || { x: 50, y: 50 }; return (D.org && D.pos[p.id]) || { x: p.x, y: p.y }; }
  var CAMPING = { id: 'camping', nome: 'Nosso camping', estilo: 'Ponto de volta', cor: '#21A697', sobre: 'Onde a gente se encontra e volta.' };
  function campingPos() {
    var b = D.pinos.filter(function (p) { return p.tipo === 'barraca'; })[0]; if (b) return { x: b.x, y: b.y };
    if (D.campingGeo) return geoParaMapa(D.campingGeo.lat, D.campingGeo.lon);
    return null;
  }
  var tAviso; function aviso(t) { var a = $('#aviso'); a.classList.remove('com-acao'); a.textContent = t; a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(function () { a.hidden = true; }, 2600); }
  function novoId() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  var INICIO = dataISO(U.inicio), FIM = U.fim ? data(U.fim, '23:59') : null;
  // Viagem de cada pessoa (carro, excursão ou avião + carro), com os horários que ela mesma preenche.
  var MODOS = {
    carro: { nome: 'Carro', ic: 'carro', ida: 'Saída de carro', volta: 'Volta de carro', alIda: [120, 60, 30], alVolta: [120, 60, 30] },
    excursao: { nome: 'Excursão', ic: 'onibus', ida: 'Ônibus da ida', volta: 'Ônibus da volta', alIda: [180, 120, 60, 30], alVolta: [240, 180, 120, 60, 30] },
    aviao: { nome: 'Avião + carro', ic: 'aviao', ida: 'Voo de ida', volta: 'Voo de volta', alIda: [360, 240, 180], alVolta: [360, 240, 180] } };
  D.viagem = D.viagem || {};
  function viagemLista() { var v = D.viagem, m = MODOS[v.modo]; if (!m) return []; var l = []; if (v.ida) l.push({ id: 'ida', titulo: m.ida, quando: v.ida, alarmes: m.alIda }); if (v.volta) l.push({ id: 'volta', titulo: m.volta, quando: v.volta, alarmes: m.alVolta }); return l; }
  var TEM_ONIBUS, IDA, VOLTA, TEM_VOLTA;
  function calcViagem() { var l = viagemLista(), vi = l.filter(function (x) { return x.id === 'ida'; })[0], vv = l.filter(function (x) { return x.id === 'volta'; })[0];
    TEM_ONIBUS = !!(vi || vv); TEM_VOLTA = !!vv; IDA = vi ? dataISO(vi.quando) : INICIO; VOLTA = vv ? dataISO(vv.quando) : (FIM || new Date(INICIO.getTime() + 86400000)); }
  calcViagem();

  /* ---------- ícones (desenho próprio, traço arredondado) ---------- */
  var IC = {
    casa: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    mapa: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
    lista: '<rect x="4" y="4" width="16" height="17" rx="3"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/><path d="M9 2.5v3M15 2.5v3"/>',
    mochila: '<path d="M7 8a5 5 0 0 1 10 0v12H7z"/><path d="M9.5 8V5.5a2.5 2.5 0 0 1 5 0V8"/><path d="M7 13h10M10 13v3h4v-3"/>',
    camera: '<rect x="2.5" y="6.5" width="13" height="11" rx="3"/><path d="M15.5 10.5 21 7.5v9l-5.5-3"/>',
    foto: '<path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.5"/>',
    sino: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    carro: '<path d="M3 16v-3.5l2.2-4.6A2 2 0 0 1 7 6.8h10a2 2 0 0 1 1.8 1.1L21 12.5V16"/><path d="M3 12.5h18"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
    aviao: '<path d="M21 4 3 11l7 2.5L12.5 21 21 4Z"/><path d="M10 13.5 21 4"/>',
    onibus: '<rect x="4" y="3.5" width="16" height="14" rx="3"/><path d="M4 11h16M8 17.5V20M16 17.5V20"/><circle cx="8" cy="14.3" r=".9" fill="currentColor"/><circle cx="16" cy="14.3" r=".9" fill="currentColor"/>',
    lupa: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
    estrela: '<path d="M12 3.2l2.6 5.6 6.1.7-4.5 4.2 1.2 6.1L12 16.8l-5.4 3 1.2-6.1-4.5-4.2 6.1-.7z" fill="currentColor"/>',
    voltar: '<path d="M15 5l-7 7 7 7"/>',
    olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    gps: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/><circle cx="12" cy="12" r="7.5"/>',
    pin: '<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    check: '<path d="M5 12.5 10 17.5 19 7" stroke-width="3"/>',
    drive: '<path d="M3 7.5a2 2 0 0 1 2-2h4.5l2 2.5H19a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 16.5v-6M9.2 13l2.8-2.8 2.8 2.8"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9M12 17h.01"/>',
    imagem: '<rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8 8.5"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    lua: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    expandir: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    caminho: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>',
    amigos: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5"/><circle cx="17" cy="9.5" r="2.5"/><path d="M16.5 14.6c2.4.2 4 1.8 4.5 4.4"/>',
    dinheiro: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
    sms: '<path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V17.5H4A1.5 1.5 0 0 1 2.5 16V7A1.5 1.5 0 0 1 4 5.5z"/><path d="M7.5 11.5h.01M12 11.5h.01M16.5 11.5h.01" stroke-width="3"/>',
    barraca: '<path d="M12 4 3 19.5h18z"/><path d="M12 4v15.5M9 19.5l3-5 3 5"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }

  /* ---------- DJs ---------- */
  function todosDJs() {
    return U.djs.concat(D.extras.filter(function (x) { return !D.apagados[x.id]; })).map(function (o) {
      var e = D.edicoes[o.id] || {}, dj = { id: o.id, extra: !!o.extra, sub: o.sub, nome: e.nome || o.nome, palco: e.palco !== undefined ? e.palco : o.palco,
        dia: e.dia !== undefined ? e.dia : o.dia, ini: e.ini !== undefined ? e.ini : o.ini, fim: e.fim !== undefined ? e.fim : o.fim };
      dj.comeco = data(dj.dia, dj.ini);
      if (dj.comeco) { var f = data(dj.dia, dj.fim || ''); if (f && f <= dj.comeco) f = new Date(f.getTime() + 86400000); dj.fimData = f || new Date(dj.comeco.getTime() + DUR * 60000); dj.semFim = !f; }
      return dj;
    });
  }
  function porHora(a, b) { if (a.comeco && b.comeco) return a.comeco - b.comeco; if (a.comeco) return -1; if (b.comeco) return 1; return a.nome.localeCompare(b.nome); }
  function meusDJs() { return todosDJs().filter(function (d) { return D.meus[d.id]; }).sort(porHora); }
  function conflitos(l) {
    var c = {}; l = l.filter(function (d) { return d.comeco; });
    for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) if (l[i].comeco < l[j].fimData && l[j].comeco < l[i].fimData) {
      (c[l[i].id] = c[l[i].id] || []).push(l[j].nome); (c[l[j].id] = c[l[j].id] || []).push(l[i].nome);
    }
    return c;
  }
  function quemMarcou(id) { return Object.keys(D.listas).filter(function (n) { return D.listas[n].ids.indexOf(id) >= 0; }); }
  function horaTxt(d) { return d.comeco ? diaCurto(isoDia(d.comeco)) + ' · ' + hhmm(d.comeco) + (d.semFim ? '' : '–' + hhmm(d.fimData)) : '<span class="tag cinza">horário ainda não saiu</span>'; }
  function proximo() {
    var agora = new Date(), l = meusDJs().filter(function (d) { return d.comeco && d.fimData > agora; });
    return { tocando: l.filter(function (d) { return d.comeco <= agora; }), prox: l.filter(function (d) { return d.comeco > agora; })[0] };
  }

  /* ---------- GPS e mapa ---------- */
  // Encaixe do GPS no desenho: 2 pontos (lugar no mapa + coordenada real) definem escala, giro e posição.
  var gps = null, vigia = null;
  function metros(lat, lon, ref) { var k = 111320; return { e: (lon - ref.lon) * k * Math.cos(ref.lat * Math.PI / 180), n: (lat - ref.lat) * k }; }
  function mapaPadrao() { var img = null; try { img = localStorage.getItem(CHAVE_MAPA); } catch (e) {} return !img && U.mapa && U.mapa.geo; }
  function pontosEncaixe() { if (D.calib.length >= 2) return D.calib; if (mapaPadrao()) return U.mapa.geo.pontos; return null; }
  function transf() {
    var pts = pontosEncaixe(); if (!pts) return null;
    var a = pts[0], b = pts[1], ref = { lat: a.lat, lon: a.lon };
    var wa = metros(a.lat, a.lon, ref), wb = metros(b.lat, b.lon, ref);
    // números complexos: mapa = A·geo + B (mapa em unidades 4×6; norte para cima vira y negativo)
    var za = [wa.e, -wa.n], zb = [wb.e, -wb.n], ma = [a.x * 4, a.y * 6], mb = [b.x * 4, b.y * 6];
    var dz = [zb[0] - za[0], zb[1] - za[1]], dm = [mb[0] - ma[0], mb[1] - ma[1]], den = dz[0] * dz[0] + dz[1] * dz[1];
    if (den < 25) return null; // pontos perto demais (menos de 5 m)
    var A = [(dm[0] * dz[0] + dm[1] * dz[1]) / den, (dm[1] * dz[0] - dm[0] * dz[1]) / den];
    var B = [ma[0] - (A[0] * za[0] - A[1] * za[1]), ma[1] - (A[0] * za[1] + A[1] * za[0])];
    return { ref: ref, A: A, B: B, escala: Math.sqrt(A[0] * A[0] + A[1] * A[1]) };
  }
  function geoParaMapa(lat, lon, semAjuste) {
    var t = transf(); if (!t) return null;
    var w = metros(lat, lon, t.ref), z = [w.e, -w.n], aj = (!semAjuste && D.ajusteGPS && D.calib.length < 2) ? D.ajusteGPS : { x: 0, y: 0 };
    return { x: (t.A[0] * z[0] - t.A[1] * z[1] + t.B[0]) / 4 + aj.x, y: (t.A[0] * z[1] + t.A[1] * z[0] + t.B[1]) / 6 + aj.y };
  }
  function foraDoMapa(m) { return !m || m.x < -2 || m.x > 102 || m.y < -2 || m.y > 102; }
  function distanciaM(p1, p2) { var t = transf(); if (!t) return null; var dx = (p1.x - p2.x) * 4, dy = (p1.y - p2.y) * 6; return Math.sqrt(dx * dx + dy * dy) / t.escala; }
  function ligarGPS(depois) {
    if (!navigator.geolocation) { aviso('Este celular não liberou o GPS'); return; }
    if (vigia !== null) { if (depois) depois(); return; }
    D.gpsLigado = true; vigia = navigator.geolocation.watchPosition(function (p) {
      var primeira = !gps; gps = { lat: p.coords.latitude, lon: p.coords.longitude, prec: p.coords.accuracy, t: Date.now() };
      if (primeira && depois) depois(); else if (D.aba === 'mapa' && !$('#pagina:not([hidden])')) { atualizarMapa(); if (D.seguir) { var eu0 = ondeEstou(); if (eu0 && eu0.gps) vis.centrar(eu0.x, eu0.y); else if (mundo.map && $('#mundo-vaga')) mundo.map.easeTo({ center: [gps.lon, gps.lat], duration: 600 }); } } desenharBussola();
    }, function (err) { if (err.code === 1) { navigator.geolocation.clearWatch(vigia); vigia = null; aviso('GPS bloqueado: libere a localização para o Chrome'); } }, { enableHighAccuracy: true, maximumAge: 5000 });
  }
  function desligarGPS() { if (vigia !== null) { try { navigator.geolocation.clearWatch(vigia); } catch (e) {} vigia = null; } }
  function ondeEstou() {
    if (gps) { var m = geoParaMapa(gps.lat, gps.lon); if (m && !foraDoMapa(m)) return { x: m.x, y: m.y, gps: true, prec: gps.prec }; }
    var b = D.sel !== 'camping' && campingPos();
    if (b) return { x: b.x, y: b.y, gps: false, nome: 'Camping' };
    return null;
  }

  function fundoMapa() {
    var img = null; try { img = localStorage.getItem(CHAVE_MAPA); } catch (e) {}
    if (img) return '<img class="fundo" src="' + img + '" alt="">';
    if (U.mapa && U.mapa.img) return '<img class="fundo" src="' + U.mapa.img + '" alt="Vista aérea do festival">';
    // Desenho de exemplo (até sair o mapa oficial): mar, praia, coqueiral e caminhos
    var s = '<svg class="fundo" viewBox="0 0 400 600" preserveAspectRatio="none"><rect width="400" height="600" fill="#16285A"/>' +
      '<path d="M0 0H96C84 150 108 320 92 600H0Z" fill="#1E4C8A"/><path d="M96 0C84 150 108 320 92 600H134C146 320 124 150 138 0Z" fill="#3A4A6E"/>' +
      '<g stroke="#7CECDB" stroke-opacity=".35" fill="none" stroke-width="1.5"><path d="M18 70q10-6 20 0t20 0"/><path d="M28 230q10-6 20 0t20 0"/><path d="M14 390q10-6 20 0t20 0"/><path d="M30 520q10-6 20 0t20 0"/></g><g fill="#1F4A3F">';
    var r = 7; for (var i = 0; i < 110; i++) { r = (r * 9301 + 49297) % 233280; var x = 145 + (r % 250); r = (r * 9301 + 49297) % 233280; var y = 5 + (r % 590); s += '<circle cx="' + x + '" cy="' + y + '" r="' + (4 + i % 6) + '"/>'; }
    return s + '</g><path d="M150 140C220 110 300 180 380 160M140 360C220 340 300 400 390 360M210 20V590M140 520C230 500 300 540 390 520" stroke="#2A3D70" stroke-width="10" fill="none" stroke-linecap="round"/></svg>';
  }
  function htmlMapa() {
    var sel = palco(D.sel), ps = posPalco(sel), eu = ondeEstou(), h = '<div class="mapa' + (modo ? ' marcando' : '') + '" id="mapa">' + fundoMapa();
    h += '<svg class="camada" viewBox="0 0 400 600" preserveAspectRatio="none"><defs><linearGradient id="grad-rota" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2F7FE0"/><stop offset="1" stop-color="#F6B932"/></linearGradient></defs>';
    if (eu) { var x1 = eu.x * 4, y1 = eu.y * 6, x2 = ps.x * 4, y2 = ps.y * 6 + 6, cx = (x1 + x2) / 2 + (y2 - y1) * .25, cy = (y1 + y2) / 2 - (x2 - x1) * .25; h += '<path class="rota" d="M' + x1 + ' ' + y1 + 'Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y2 + '" style="stroke-width:4"/>'; }
    h += '</svg>';
    (U.marcos || []).forEach(function (m) { h += '<span class="marco fixo" style="left:' + m.x + '%;top:' + m.y + '%">' + esc(m.nome) + '</span>'; });
    U.palcos.forEach(function (p) { var q = posPalco(p); h += '<button class="pin' + (p.id === D.sel ? ' sel' : '') + (p.confirmar && !D.pos[p.id] ? ' duvida' : '') + '" data-pin="' + p.id + '" style="left:' + q.x + '%;top:' + q.y + '%"><span class="nome">' + esc(p.nome) + '</span><span class="bolha"><img src="' + p.foto + '" alt=""></span><span class="haste"></span><span class="ponta"></span></button>'; });
    var cp = campingPos(); if (cp) h += '<button class="pin camping' + (D.sel === 'camping' ? ' sel' : '') + '" data-pin="camping" style="left:' + cp.x + '%;top:' + cp.y + '%"><span class="nome">Nosso camping</span><span class="bolha"><img src="' + U.fotoCamping + '" alt=""></span><span class="haste"></span><span class="ponta"></span></button>';
    patros().forEach(function (p) { if (p.x != null) h += patroPin(p, true); });
    Object.keys(D.posAmigos).forEach(function (n) { var a = D.posAmigos[n], m = geoParaMapa(a.lat, a.lon); if (m) h += '<span class="amigo-pin" style="left:' + m.x + '%;top:' + m.y + '%"><b>' + esc(n) + '</b><small>' + haQuanto(a.t) + '</small></span>'; });
    D.pinos.forEach(function (p, i) { if (p.tipo === 'barraca') return; h += '<button class="marco' + (p.tipo === 'encontro' ? ' encontro' : '') + '" data-marco="' + i + '" style="left:' + p.x + '%;top:' + p.y + '%">' + esc(p.nome) + '</button>'; });
    if (eu && eu.gps) {
      var tt = transf(), raio = tt && eu.prec ? Math.min(60, eu.prec) * tt.escala : 0; // em unidades do mapa (400×600)
      if (raio > 2) h += '<svg class="camada" viewBox="0 0 400 600" preserveAspectRatio="none"><ellipse cx="' + eu.x * 4 + '" cy="' + eu.y * 6 + '" rx="' + raio + '" ry="' + raio + '" class="precisao"/></svg>';
      var norte = (U.mapa && U.mapa.geo && mapaPadrao()) ? U.mapa.geo.norte : 0;
      h += '<div class="eu" style="left:' + eu.x + '%;top:' + eu.y + '%">' + (bus.rumoCel !== null ? '<i class="cone" style="--h:' + (bus.rumoCel + norte) + 'deg"></i>' : '') + '</div>';
    }
    return h + '</div>';
  }

  /* ---------- mapa infinito: mapa do mundo guardado no celular (MapLibre + OpenStreetMap) com a foto aérea do festival por cima ---------- */
  var mapaCheio = false;
  // cor da barra do celular (em cima): escura no mapa e na tela cheia, clara no resto
  function corBarra() { var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', mapaCheio || D.aba === 'mapa' || document.documentElement.classList.contains('tema-escuro') ? '#0E0B1C' : '#F4F5F9'); }
  // modo noturno próprio: 'auto' (segue o celular), 'claro' ou 'escuro'
  function temaAtual() { try { return localStorage.getItem('festoff-tema') || 'claro'; } catch (e) { return 'claro'; } } // padrão: claro (o app instala branquinho)
  // tela cheia do mapa: a página por trás não rola (no iPhone, arrastar o mapa rolava a página e os botões saíam da tela)
  var rolagemSalva = null;
  function travarRolagem(sim) {
    var b = document.body;
    if (sim && rolagemSalva === null) { rolagemSalva = window.scrollY; b.style.position = 'fixed'; b.style.top = -rolagemSalva + 'px'; b.style.left = '0'; b.style.right = '0'; }
    else if (!sim && rolagemSalva !== null) { b.style.position = b.style.top = b.style.left = b.style.right = ''; window.scrollTo(0, rolagemSalva); rolagemSalva = null; }
  }
  function aplicarTema() {
    var t = temaAtual(), esc = t === 'escuro' || (t === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('tema-escuro', esc); corBarra();
  }
  if (window.matchMedia) { var mqTema = matchMedia('(prefers-color-scheme: dark)'); (mqTema.addEventListener ? mqTema.addEventListener.bind(mqTema, 'change') : mqTema.addListener.bind(mqTema))(function () { if (temaAtual() === 'auto') aplicarTema(); }); }
  function folhaTema() {
    var t = temaAtual();
    abrirFolha('<h2>Aparência</h2><p class="cinza" style="margin:-4px 0 12px">Escolha como o app fica no seu celular.</p><div class="modos">' +
      [['auto', '🌗', 'Automático', 'segue o celular'], ['claro', '☀️', 'Claro', ''], ['escuro', '🌙', 'Noturno', '']].map(function (x) { return '<button class="modo' + (t === x[0] ? ' on' : '') + '" data-tema="' + x[0] + '"><span style="font-size:24px">' + x[1] + '</span><b>' + x[2] + '</b>' + (x[3] ? '<small>' + x[3] + '</small>' : '') + '</button>'; }).join('') + '</div>');
  }
  var mundo = { map: null, el: null, mk: [], noite: null, carregando: false, falhou: false };
  var ZM = U.zoomMapa || 16, RUMO = U.rumoMapa || 0; // zoom e giro com que o mapa abre (festa pequena, de um palco só, abre mais perto)
  function temMundo() { return !!(U.mundo && transf() && !mundo.falhou); }
  function usaMundo() { return temMundo() && !!window.maplibregl && !!window.MUNDO_ESTILO && !!window.Mapa3D; }
  function carregarMundo(depois) {
    if (usaMundo()) return; mundo.esperando = mundo.esperando || []; if (depois) mundo.esperando.push(depois);
    if (mundo.carregando) return; mundo.carregando = true;
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'vendor/maplibre-gl.css'; document.head.appendChild(css);
    if (!mundo.globo) fetch('mundo/globo.json').then(function (r) { return r.json(); }).then(function (g) { mundo.globo = g; if (mundo.map && mundo.map.isStyleLoaded()) aposEstilo(); }).catch(function () {});
    var falta = 3; function um() { if (--falta === 0) { mundo.carregando = false; if (!window.maplibregl) mundo.falhou = true; else iniciarProtocolo(); var l = mundo.esperando; mundo.esperando = []; l.forEach(function (f) { f(); }); } }
    ['vendor/maplibre-gl.js', 'mundo/estilo.js', 'mapa3d.js'].forEach(function (src) { var sc = document.createElement('script'); sc.src = src; sc.onload = um; sc.onerror = function () { mundo.falhou = true; um(); }; document.head.appendChild(sc); });
  }
  // Os pedaços do mapa vêm da memória do celular (sem internet). Pedaço que não existe = pedaço vazio.
  // Os pedaços do mapa vêm da memória do celular (sem internet). Pedaço que não existe = vazio;
  // no satélite, pedaço que não existe é montado a partir de um pedaço maior (menos nítido), para nunca ficar buraco.
  var SAT = { lista: null, memo: {}, ordem: [] };
  function guardaMemo(u, b) { SAT.memo[u] = b; SAT.ordem.push(u); if (SAT.ordem.length > 400) delete SAT.memo[SAT.ordem.shift()]; }
  function lerBytes(url) {
    return caches.match(url).then(function (r) { return r || fetch(url); }).then(function (r) {
      if (!r || !r.ok || /html/.test(r.headers.get('content-type') || '')) return null;
      return r.arrayBuffer();
    }).catch(function () { return null; });
  }
  function recortarDoPai(z, x, y) {
    for (var d = 1; d <= z; d++) { var pz = z - d, px = x >> d, py = y >> d, chave = pz + '/' + px + '/' + py + '.jpg';
      if (SAT.lista && SAT.lista[chave]) return (function (d, px, py, chave) {
        return lerBytes('mundo/sat/' + chave).then(function (b) {
          if (!b) return null; return createImageBitmap(new Blob([b], { type: 'image/jpeg' })).then(function (img) {
            var lado = 256 / Math.pow(2, d), sx = (x - (px << d)) * lado, sy = (y - (py << d)) * lado;
            var cv = window.OffscreenCanvas ? new OffscreenCanvas(256, 256) : document.createElement('canvas'); cv.width = cv.height = 256;
            var g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, sx, sy, lado, lado, 0, 0, 256, 256);
            var blob = cv.convertToBlob ? cv.convertToBlob({ type: 'image/jpeg', quality: .85 }) : new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', .85); });
            return blob.then(function (bl) { return bl.arrayBuffer(); });
          });
        });
      })(d, px, py, chave);
    }
    return Promise.resolve(null);
  }
  function iniciarProtocolo() {
    fetch('mundo/sat/lista.json').then(function (r) { return r.json(); }).then(function (l) { var o = {}; l.forEach(function (t) { o[t] = 1; }); SAT.lista = o; }).catch(function () {});
    maplibregl.addProtocol('fo', function (params) {
      var url = params.url.slice(5), vazio = { data: new ArrayBuffer(0) };
      if (SAT.memo[url]) return Promise.resolve({ data: SAT.memo[url].slice(0) });
      var m = url.match(/^mundo\/sat\/(\d+)\/(\d+)\/(\d+)\.jpg$/);
      var existe = !m || !SAT.lista || SAT.lista[m[1] + '/' + m[2] + '/' + m[3] + '.jpg'];
      var p = existe ? lerBytes(url) : Promise.resolve(null);
      return p.then(function (b) { return b || (m ? recortarDoPai(+m[1], +m[2], +m[3]) : null); })
        .then(function (b) { if (!b) return vazio; if (m) guardaMemo(url, b); return { data: m ? b.slice(0) : b }; })
        .catch(function () { return vazio; });
    });
  }

  // Guarda o mapa do mundo da região no celular (uma vez), em segundo plano.
  function guardarSatelite() {
    if (!window.caches) return;
    caches.open('festoff-satelite').then(function (c) { return c.match('ok').then(function (ok) { if (ok) return;
      return fetch('mundo/sat/lista.json').then(function (r) { return r.json(); }).then(function (l) {
        // devagar e pausando enquanto a pessoa mexe no mapa (para não disputar com o zoom)
        var i = 0; function lote() {
          if (mundo.map && mundo.map.isMoving()) return new Promise(function (ok) { setTimeout(ok, 700); }).then(lote);
          var parte = l.slice(i, i + 4); i += 4; if (!parte.length) return c.put('ok', new Response('1'));
          return Promise.all(parte.map(function (t) { var u = 'mundo/sat/' + t; return c.match(u).then(function (j) { return j || fetch(u).then(function (r) { if (r.ok) return c.put(u, r); }); }); }))
            .then(function () { return new Promise(function (ok) { setTimeout(ok, 120); }); }).then(lote); }
        return lote(); }); }); }).catch(function () {});
  }
  function guardarMundo() { guardarSatelite();
    if (!U.mundo || !window.caches) return; var nome = 'festoff-mundo-' + U.mundo.pasta.replace(/\W/g, '-');
    caches.open(nome).then(function (c) { return c.match('ok').then(function (ok) { if (ok) return;
      return fetch(U.mundo.pasta + '/lista.json').then(function (r) { return r.json(); }).then(function (l) {
        var i = 0; function lote() {
          if (mundo.map && mundo.map.isMoving()) return new Promise(function (ok) { setTimeout(ok, 700); }).then(lote);
          var parte = l.slice(i, i + 6); i += 6; if (!parte.length) return c.put('ok', new Response('1'));
          return Promise.all(parte.map(function (t) { var u = U.mundo.pasta + '/' + t; return c.match(u).then(function (j) { return j || fetch(u).then(function (r) { if (r.ok) return c.put(u, r); }); }); }))
            .then(function () { return new Promise(function (ok) { setTimeout(ok, 80); }); }).then(lote); }
        return lote();
      }); }); }).catch(function () {});
  }
  function mapaParaGeo(x, y) { // o contrário do geoParaMapa (sem o ajuste)
    var t = transf(); if (!t) return null; var m0 = x * 4 - t.B[0], m1 = y * 6 - t.B[1], A = t.A, den = A[0] * A[0] + A[1] * A[1];
    var z0 = (m0 * A[0] + m1 * A[1]) / den, z1 = (m1 * A[0] - m0 * A[1]) / den, k = 111320;
    return { lat: t.ref.lat - z1 / k, lon: t.ref.lon + z0 / (k * Math.cos(t.ref.lat * Math.PI / 180)) };
  }
  function LL(x, y) { var g = mapaParaGeo(x, y); return [g.lon, g.lat]; }
  function ehNoite() {
    if (D.noiteMapa === 'sim') return true; if (D.noiteMapa === 'nao') return false;
    var a = new Date(), s = solDe(isoDia(a)); return !s.nascer || !s.por ? false : (a < new Date(s.nascer.getTime() - 15 * 60000) || a > new Date(s.por.getTime() + 15 * 60000));
  }
  function estiloMundo(noite) {
    var img = null; try { img = localStorage.getItem(CHAVE_MAPA); } catch (e) {} // só a foto que a própria pessoa escolheu (a aérea padrão saiu: agora é satélite + 3D)
    var fontes = {}, rotas = [], cc = U.comoChegar;
    if (cc && cc.linhas) {
      var feats = Object.keys(cc.linhas).map(function (k) { return { type: 'Feature', properties: { tipo: k === 'atalho' ? 'evitar' : 'boa' }, geometry: { type: 'LineString', coordinates: cc.linhas[k] } }; });
      fontes.rotas = { type: 'geojson', data: { type: 'FeatureCollection', features: feats } };
      rotas.push({ id: 'rota-fundo', type: 'line', source: 'rotas', filter: ['==', ['get', 'tipo'], 'boa'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': noite ? '#1a1530' : '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 7, 5, 14, 11], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 13, 1, 15, 0] } });
      rotas.push({ id: 'rota-boa', type: 'line', source: 'rotas', filter: ['==', ['get', 'tipo'], 'boa'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#F6B932', 'line-width': ['interpolate', ['linear'], ['zoom'], 7, 3, 14, 7], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 13, 1, 15, 0] } });
      rotas.push({ id: 'rota-evitar', type: 'line', source: 'rotas', filter: ['==', ['get', 'tipo'], 'evitar'], layout: { 'line-cap': 'round' }, paint: { 'line-color': '#E1474A', 'line-width': ['interpolate', ['linear'], ['zoom'], 7, 2.5, 14, 6], 'line-dasharray': [1.2, 1.4], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 13, 1, 15, 0] } });
    }
    mundo.globoNoEstilo = !!mundo.globo;
    return Mapa3D.estilo({ noite: noite, U: U, LL: LL, globo: mundo.globo, base: window.MUNDO_ESTILO.claro, img: img, fontes: fontes, rotas: rotas });
  }
  // depois de cada troca de estilo (dia/noite): mundo, linha até a festa e os modelos 3D
  function aposEstilo() {
    var m = mundo.map; if (!m) return;
    // contorno do mundo: só manda de novo se ele chegou depois do mapa montado (antes era processado 2 vezes)
    if (mundo.globo && !mundo.globoNoEstilo) { mundo.globoNoEstilo = true; ['terra', 'lagos', 'paises', 'estados'].forEach(function (k) { var s = m.getSource('g' + k.charAt(0).toUpperCase() + k.slice(1)); if (s) s.setData(mundo.globo[k]); }); }
    // árvores e modelos 3D: só depois que o mapa já apareceu na tela (não disputam com o primeiro desenho)
    // árvores, palco e modelos 3D: logo depois que o mapa aparece. Tenta de novo até o estilo estar pronto
    // (na troca dia/noite o mapa não avisa 'load' de novo e ainda está baixando pedaços: antes o 3D sumia)
    var noite3d = mundo.noite, feito3d = false, tentativas = 0;
    var por3d = function () { if (feito3d || mundo.map !== m || mundo.noite !== noite3d) return;
      if (!m.getLayer('feixe')) { if (++tentativas < 40) setTimeout(por3d, 250); return; }
      feito3d = true; Mapa3D.modelos(m, { noite: noite3d, U: U, LL: LL }); };
    setTimeout(por3d, m.loaded() ? 400 : 300);
    marcadoresMundo();
  }
  // O mapa nunca sai da página: ao sair da aba ele fica "estacionado" fora da vista, do mesmo tamanho e com as animações paradas.
  // Assim, voltar ao Mapa é só trazer ele de volta (antes ele encolhia a zero e tinha que redesenhar tudo, e o celular travava).
  function estacionarMapa() {
    if (!mundo.el || !mundo.el.parentNode || mundo.el.parentNode.id === 'mundo-garagem') return;
    var g = $('#mundo-garagem'); if (!g) { g = document.createElement('div'); g.id = 'mundo-garagem'; g.setAttribute('aria-hidden', 'true'); document.body.appendChild(g); }
    var w = mundo.el.clientWidth, h = mundo.el.clientHeight; if (w && h) { g.style.width = w + 'px'; g.style.height = h + 'px'; }
    g.appendChild(mundo.el); if (mundo.map && window.Mapa3D) Mapa3D.animar(mundo.map, false);
  }
  // 1ª vez: a aba troca na hora (com o 'carregando') e o mapa é montado logo depois, sem segurar o toque
  var montagemPedida = false;
  function adiarMontagem() {
    if (montagemPedida) return; montagemPedida = true;
    requestAnimationFrame(function () { setTimeout(function () { montagemPedida = false; if (D.aba === 'mapa' && $('#mundo-vaga') && !$('#mundo-vaga #mundo-mapa')) montarMundo(); }, 0); });
  }
  function montarMundo() {
    var vaga = $('#mundo-vaga'); if (!vaga) return;
    var noite = ehNoite();
    if (!mundo.el) {
      mundo.el = document.createElement('div'); mundo.el.id = 'mundo-mapa'; vaga.appendChild(mundo.el);
      var q = posPalco(palco(D.sel)), lim = U.mundo.limites;
      mundo.noite = noite;
      mundo.map = new maplibregl.Map({ container: mundo.el, style: estiloMundo(noite), center: LL(q.x, q.y), zoom: ZM, pitch: 50, bearing: RUMO, minZoom: 1.5, maxZoom: U.cena3d ? 21 : 19, maxPitch: 70, renderWorldCopies: true,
        attributionControl: { compact: true }, pitchWithRotate: true, dragRotate: true, touchPitch: true, fadeDuration: 0,
        pixelRatio: Math.min(window.devicePixelRatio || 1, 2), maxTileCacheSize: 600, refreshExpiredTiles: false });
      mundo.map.on('style.load', aposEstilo); Mapa3D.animar(mundo.map, true); if (Mapa3D.ligarCosta) Mapa3D.ligarCosta(mundo.map);
      // de longe o mapa fica reto (como o Google); inclina conforme aproxima da festa
      var inclinacao = function () { var z = mundo.map.getZoom(), mx = z < 7 ? 0 : z < 11 ? 30 : z < 13 ? 50 : 70; if (mundo.map.getMaxPitch() !== mx) mundo.map.setMaxPitch(mx); };
      mundo.map.on('zoom', inclinacao); inclinacao();
      mundo.map.on('click', function (e) { if (!modo) return; var m = geoParaMapa(e.lngLat.lat, e.lngLat.lng, true); cliqueXY(Math.round(m.x * 10) / 10, Math.round(m.y * 10) / 10); });
      mundo.map.on('rotate', ajustarCone); mundo.map.on('rotate', marcarGiro); mundo.map.on('zoom', zoomMundo); mundo.map.on('dragstart', function () { if (D.seguir) { D.seguir = false; gravar(); var b = $('[data-acao="seguir"]'); if (b) { b.classList.remove('on'); b.lastChild.textContent = 'Seguir'; } } });
      mundo.map.on('load', function () { var a = mundo.el.querySelector('.maplibregl-ctrl-attrib'); if (a) a.classList.remove('maplibregl-compact-show'); });
      vis.recentrar = false;
    } else { vaga.appendChild(mundo.el); var cv = mundo.map.getCanvas(); if (Math.abs(cv.clientWidth - vaga.clientWidth) > 1 || Math.abs(cv.clientHeight - vaga.clientHeight) > 1) mundo.map.resize(); Mapa3D.animar(mundo.map, true); if (mundo.noite !== noite) { mundo.noite = noite; mundo.map.setStyle(estiloMundo(noite), { diff: false }); /* recarrega inteiro: assim o 3D de noite é montado de novo */ } }
    $('#visor').classList.toggle('noite', noite);
    marcadoresMundo(); marcarGiro();
    var longeDaFesta = gps && U.mapa && U.mapa.geo && distGeo(gps, U.mapa.geo.centro) >= 3000;
    if (vis.recentrar) { vis.recentrar = false; mundo.vendoEu = false; if (longeDaFesta) { var p0 = posPalco(palco(D.sel)); mundo.map.jumpTo({ center: LL(p0.x, p0.y), zoom: ZM, pitch: 50, bearing: RUMO }); } else { var p = posPalco(palco(D.sel));
      if (gps) { var bb = new maplibregl.LngLatBounds([gps.lon, gps.lat], [gps.lon, gps.lat]); bb.extend(LL(p.x, p.y)); mundo.map.fitBounds(bb, { padding: { top: 90, bottom: 60, left: 50, right: 70 }, maxZoom: ZM + .5, bearing: RUMO, duration: 0 }); mundo.enquadrado = true; }
      else mundo.map.jumpTo({ center: LL(p.x, p.y), zoom: Math.max(mundo.map.getZoom(), ZM - .5), bearing: RUMO }); } }
  }
  function mk(html, x, y, anc, cls) {
    if (Array.isArray(x)) { cls = anc; anc = y; } // mk(html, [lon, lat], âncora, classe)
    var d = document.createElement('div'); d.className = 'mk ' + (cls || ''); d.innerHTML = html;
    var m = new maplibregl.Marker({ element: d, anchor: anc || 'center' }).setLngLat(Array.isArray(x) ? x : LL(x, y)).addTo(mundo.map); mundo.mk.push(m); return d;
  }
  // Longe da festa: ao abrir o mapa, mostra você e a festa juntos na tela (uma vez por abertura do mapa)
  function enquadrarSeLonge() {
    var m = mundo.map; if (!m || !gps || mundo.enquadrado || !U.mapa || !U.mapa.geo || !window.maplibregl) return;
    if (distGeo(gps, U.mapa.geo.centro) < 3000) { mundo.enquadrado = true; var pp = posPalco(palco(D.sel)), b0 = new maplibregl.LngLatBounds([gps.lon, gps.lat], [gps.lon, gps.lat]); b0.extend(LL(pp.x, pp.y));
      var cv = m.project([gps.lon, gps.lat]), cx = m.getContainer(); if (cv.x < 30 || cv.y < 30 || cv.x > cx.clientWidth - 30 || cv.y > cx.clientHeight - 30) m.fitBounds(b0, { padding: { top: 90, bottom: 60, left: 50, right: 70 }, maxZoom: ZM + .5, bearing: m.getBearing(), duration: 600 }); return; }
    // longe: o mapa abre na festa, de perto; um botão mostra onde você está, se quiser
    mundo.enquadrado = true; botaoEu();
  }
  function kmTexto(d) { return d < 100000 ? (d / 1000).toFixed(1).replace('.', ',') : String(Math.round(d / 1000)); }
  // "Ver o palco": a câmera vai suave até a pista, de frente para o palco, na altura de quem está lá
  function verPalco() { var m = mundo.map; if (!m || !U.cena3d) return; var c = U.cena3d.palco, r = (U.rumoMapa || 0) * Math.PI / 180, d = -6, lado = 0, k = 111320, C = k * Math.cos(c[1] * Math.PI / 180);
    var alvo = [c[0] - Math.sin(r) * d / C + Math.cos(r) * lado / C, c[1] - Math.cos(r) * d / k - Math.sin(r) * lado / k]; // um pouco de lado, para os mastros não taparem
    m.flyTo({ center: alvo, zoom: 20.5, pitch: 64, bearing: U.rumoMapa || 0, duration: 2200, essential: true }); }
  function botaoEu() {
    var v = $('#visor'); if (!v) return; var b = v.querySelector('.ver-eu'), d = gps && U.mapa && U.mapa.geo ? distGeo(gps, U.mapa.geo.centro) : 0;
    if (d < 3000) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.className = 'ver-eu'; b.dataset.acao = 'ver-eu'; v.appendChild(b); }
    b.innerHTML = mundo.vendoEu ? '<i class="festa"></i>Voltar pra festa' : '<i></i>Ver onde estou <u>· ' + kmTexto(d) + ' km</u>';
  }
  function verOndeEstou() {
    var m = mundo.map; if (!m || !gps || !window.maplibregl) return;
    if (mundo.vendoEu) { mundo.vendoEu = false; var q = posPalco(palco(D.sel)); m.flyTo({ center: LL(q.x, q.y), zoom: ZM, pitch: 50, bearing: RUMO, duration: 1400 }); return botaoEu(); }
    mundo.vendoEu = true; botaoEu(); var dist = distGeo(gps, U.mapa.geo.centro), b = new maplibregl.LngLatBounds([gps.lon, gps.lat], [gps.lon, gps.lat]); b.extend(LL(50, 50));
    // muito longe: para num zoom em que o satélite guardado cobre a região toda (sem 'remendos')
    m.fitBounds(b, { padding: { top: 70, bottom: 90, left: 50, right: 70 }, maxZoom: dist > 60000 ? 5.4 : 12, pitch: 0, bearing: 0, duration: 1200 });
  }
  function marcadoresMundo() {
    if (!mundo.map) return; mundo.mk.forEach(function (m) { m.remove(); }); mundo.mk = [];
    var agora = new Date(), cc = U.comoChegar;
    if (cc && cc.lugares) cc.lugares.forEach(function (l) { mk('<span class="cidade' + (l.ruim ? ' ruim' : '') + '">' + esc(l.nome) + '</span>', [l.lon, l.lat], 'center', 'longe'); });
    if (cc && cc.alertas) cc.alertas.forEach(function (l) { mk('<span class="alerta-estrada">' + esc(l.texto) + '</span>', [l.lon, l.lat], 'center', 'longe'); });
    mk('<span class="festa-rot"><img src="icones/mandala-transparente-512.png" alt="">Local da festa</span>', 50, 50, 'center', 'festa-mk');
    (U.marcos || []).forEach(function (m) { mk('<span class="marco fixo">' + esc(m.nome) + '</span>', m.x, m.y, 'top', m.principal ? 'perto' : 'pertinho'); });
    U.palcos.forEach(function (p) { var q = posPalco(p), dj = tocandoEm(p.id, agora), meu = dj && D.meus[dj.id];
      mk('<button class="pin' + (p.id === D.sel ? ' sel' : '') + (p.confirmar && !D.pos[p.id] ? ' duvida' : '') + (meu ? ' ao-vivo' : '') + '" data-pin="' + p.id + '" style="--cor:' + p.cor + '"><span class="nome">' + esc(p.nome) + (dj ? ' · ' + esc(dj.nome) : '') + '</span><span class="bolha"><img src="' + p.foto + '" alt=""></span><span class="haste"></span><span class="ponta"></span></button>', q.x, q.y, 'bottom', 'medio' + (p.id === D.sel ? ' frente' : '')); });
    var cp = campingPos(); if (cp) mk('<button class="pin camping' + (D.sel === 'camping' ? ' sel' : '') + '" data-pin="camping"><span class="nome">Nosso camping</span><span class="bolha"><img src="' + U.fotoCamping + '" alt=""></span><span class="haste"></span><span class="ponta"></span></button>', cp.x, cp.y, 'bottom', 'medio');
    meusLugares().forEach(function (x) { if (x.tipo === 'camping') return; mk('<button class="marco lug-mk' + (x.tipo === 'encontro' ? ' encontro' : '') + '" data-lugar="' + x.id + '">' + LUG_IC[x.tipo] + ' ' + esc(x.nome) + '</button>', [x.lon, x.lat], 'center', 'medio'); });
    D.pinos.forEach(function (p, i) { if (p.tipo === 'barraca') return; mk('<button class="marco' + (p.tipo === 'encontro' ? ' encontro' : '') + '" data-marco="' + i + '">' + esc(p.nome) + '</button>', p.x, p.y, 'center', 'medio'); });
    patros().forEach(function (p) { if (p.lat != null) mk(patroPin(p), [p.lon, p.lat], 'bottom', 'patro-mk'); else if (p.x != null) mk(patroPin(p), p.x, p.y, 'bottom', 'patro-mk'); });
    (D.role || []).forEach(function (r) { if (r.tag && r.lat) mk('<button class="marco-foto" data-foto="' + r.id + '">' + TAGS[r.tag].split(' ')[0] + '</button>', [r.lon, r.lat], 'center', 'perto'); });
    Object.keys(D.posAmigos).forEach(function (n) { var a = D.posAmigos[n]; mk('<button class="amigo-pin" data-amigo-pos="' + esc(n) + '" style="--cor:' + corDe(n) + '"><b>' + esc(n) + '</b><small>' + haQuanto(a.t) + '</small></button>', [a.lon, a.lat], 'center'); });
    if (gps) { var m = geoParaMapa(gps.lat, gps.lon), pos = foraDoMapa(m) ? [gps.lon, gps.lat] : LL(m.x, m.y);
      mundo.eu = mk('<i class="precisao-mundo"></i><div class="eu">' + (bus.rumoCel !== null ? '<i class="cone"></i>' : '') + '</div>', pos, 'center', 'eu-mk'); ajustarCone(); }
    else mundo.eu = null;
    // longe da festa (outra cidade, outro estado): linha tracejada até lá e quanto falta
    var festa = LL(50, 50), longe = gps && U.mapa && U.mapa.geo ? distGeo(gps, U.mapa.geo.centro) : 0, meio = null;
    if (window.Mapa3D) meio = Mapa3D.viagem(mundo.map, longe > 3000 ? [gps.lon, gps.lat] : null, festa);
    enquadrarSeLonge();
    if (meio) mk('<span class="dist-festa">' + kmTexto(longe) + ' km até a festa</span>', meio, 'center', 'longe-so');
    botaoEu();
    zoomMundo();
  }
  function marcarGiro() { var v = $('#visor'); if (v && mundo.map) v.classList.toggle('girado', Math.abs(mundo.map.getBearing()) > 2); }
  function ajustarCone() { var e = mundo.eu && mundo.eu.querySelector('.cone'); if (e && bus.rumoCel !== null) e.style.setProperty('--h', (bus.rumoCel - mundo.map.getBearing()) + 'deg'); }
  function zoomMundo() {
    var z = mundo.map.getZoom(), v = $('#visor'); if (v) { v.classList.toggle('z-longe', z < 13); v.classList.toggle('z-perto', z >= 15.3); v.classList.toggle('z-perto2', z >= 17.2); v.classList.toggle('z-palco', !!U.cena3d && z >= 19.2); }
    if (mundo.eu && gps) { var mpp = 156543.03 * Math.cos(gps.lat * Math.PI / 180) / Math.pow(2, z), r = Math.min(200, Math.max(0, (gps.prec || 0) / mpp)); var c = mundo.eu.querySelector('.precisao-mundo'); if (c) { c.style.width = c.style.height = (2 * r) + 'px'; } }
  }
  function centrarMundo(x, y, zoom) { if (!mundo.map) return; var o = { center: LL(x, y), duration: 600 }; if (zoom) o.zoom = zoom; mundo.map.easeTo(o); }
  function verRota(qual) {
    var l = U.comoChegar.linhas, pts = [].concat(qual ? l[qual] : [].concat(l.norte, l.sul));
    if (qual === 'atalho') pts.push(LL(50, 50));
    fecharFolha(); if (D.aba !== 'mapa') irAba('mapa');
    // o mapa pode ainda estar carregando (primeira vez que abre): espera ele ficar pronto
    var tentativas = 0; (function enquadrar() {
      if (!window.maplibregl || !mundo.map || !mundo.map.isStyleLoaded()) { if (++tentativas < 60) setTimeout(enquadrar, 150); return; }
      var b = new maplibregl.LngLatBounds(pts[0], pts[0]); pts.forEach(function (p) { b.extend(p); });
      var v = $('#visor'); if (v) v.scrollIntoView({ block: 'center', behavior: 'smooth' }); mundo.map.fitBounds(b, { padding: 40, duration: 900, bearing: 0, pitch: 0 });
    })();
  }
  function folhaComoChegar() {
    var c = U.comoChegar, h = '<h2>' + esc(c.titulo) + '</h2>';
    h += '<div class="aviso-estrada"><b>' + esc(c.alerta.titulo) + '</b><p>' + c.alerta.texto + '</p>' + (c.alerta.tags ? '<div class="tags">' + c.alerta.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') + '</div>';
    c.caminhos.forEach(function (r) { h += '<div class="caminho"><div class="rot">' + esc(r.rotulo) + '</div><h3>' + esc(r.titulo) + '</h3><ol>' + r.passos.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ol><div class="km">' + esc(r.km) + '</div><div class="acoes"><button class="btn" data-ver-rota="' + r.id + '">Ver no mapa</button>' + (r.gmaps ? '<a class="btn claro" href="' + r.gmaps + '" target="_blank" rel="noopener">Google Maps (com sinal)</a>' : '') + '</div></div>'; });
    h += '<p class="dica">' + c.fecho + '</p><p class="cinza" style="font-size:11px">' + esc(c.fonte) + '</p>';
    abrirFolha(h);
  }
  function textoRota() {
    var sel = palco(D.sel), eu = ondeEstou();
    if (gps && U.mapa && U.mapa.geo && mapaPadrao()) { var mm = geoParaMapa(gps.lat, gps.lon); if (foraDoMapa(mm)) { var dd = distGeo(gps, U.mapa.geo.centro); return 'Você está a <b>' + (dd < 1000 ? Math.round(dd / 10) * 10 + ' m' : (dd / 1000).toFixed(1).replace('.', ',') + ' km') + '</b> da festa, ' + rumoNome(rumo(gps, U.mapa.geo.centro)) + ' · use a <b>Bússola</b>'; } }
    if (!eu) return 'Toque em <b>GPS</b> (ou marque o camping) para ver o caminho';
    var m = distanciaM(eu, posPalco(sel));
    return (eu.gps ? 'Você' : 'Camping') + ' → ' + esc(sel.nome) + (m ? ' · ~' + Math.round(m / 10) * 10 + ' m · ' + Math.max(1, Math.round(m / 70)) + ' min a pé' : '');
  }

  /* ---------- marés ---------- */
  function maresDoDia(dia) {
    var l = U.mares && U.mares.dias[dia]; if (!l || !l.length) return [];
    var hs = l.map(function (m) { return m[1]; }), meio = (Math.max.apply(null, hs) + Math.min.apply(null, hs)) / 2;
    return l.map(function (m) { return { t: data(dia, m[0]), h: m[1], alta: m[1] > meio }; });
  }
  function mFmt(h) { return String(h.toFixed(1)).replace('.', ',') + ' m'; }
  function proximaMare(agora) { if (!U.mares) return null; var ds = Object.keys(U.mares.dias).sort(); for (var i = 0; i < ds.length; i++) { var l = maresDoDia(ds[i]); for (var j = 0; j < l.length; j++) if (l[j].t > agora) return l[j]; } return null; }
  function linhaMare(dia) {
    var l = maresDoDia(dia); if (!l.length) return '';
    var agora = new Date(), prox = proximaMare(agora), hoje = isoDia(agora) === dia;
    return '<div class="mare-linha"><div class="mare-tit"><b>🌊 Maré</b>' + (hoje && prox ? '<span>' + (prox.alta ? 'subindo · cheia às ' : 'descendo · seca às ') + hhmm(prox.t) + '</span>' : '<span>' + esc(U.mares.local) + '</span>') + '</div><div class="mare-lista">' +
      l.map(function (m) { var foi = hoje && m.t < agora; return '<div class="mare-item' + (m.alta ? ' alta' : ' baixa') + (foi ? ' foi' : '') + '"><i>' + (m.alta ? '▲' : '▼') + '</i><b>' + hhmm(m.t) + '</b><small>' + (m.alta ? 'cheia' : 'seca') + ' · ' + mFmt(m.h) + '</small></div>'; }).join('') + '</div></div>';
  }

  /* ---------- telas ---------- */
  var T = {};
  T.inicio = function () {
    var agora = new Date(), pr = proximo(), meus = meusDJs(), h = '';
    h += '<div class="topo"><div class="marca"><button class="marca-btn" data-acao="festivais" aria-label="Meus festivais"><img class="logo-up" src="icones/mandala-192.png" alt="FestOff"><span><b class="marca-nome">FestOff</b><small>' + esc(U.naoOficial ? (U.nomeCurto || 'Festival') + ' · guia não oficial' : (U.nomeCompleto || U.festival || 'Festival')) + ' · trocar ▾</small></span></button></div>' +
      '<div style="display:flex;gap:8px"><button class="redondo" data-acao="buscar-dj" aria-label="Buscar DJ">' + ic('lupa') + '</button><button class="redondo" data-acao="tema" aria-label="Modo claro ou noturno">' + ic('lua') + '</button></div></div>';
    var sub = agora < INICIO ? (U.periodo || '27/12 a 04/01') + ' · faltam ' + conta(INICIO) : agora < VOLTA ? (TEM_VOLTA ? 'Você está no festival · ' + MODOS[D.viagem.modo].volta.toLowerCase() + ' em ' + conta(VOLTA) : 'Você está no festival · aproveita!') : 'Até a próxima!';
    h += '<h1 class="ola">Bora pro <span class="arco-txt">rolê!</span></h1><p class="sub">' + sub + '</p>';
    var hojeF = diaDeFesta(agora), sh = solDe(U.dias.indexOf(hojeF) >= 0 ? hojeF : U.dias[0]), sa = solDe(diaSeguinte(U.dias.indexOf(hojeF) >= 0 ? hojeF : U.dias[0]));
    h += '<div class="sol-linha"><span>🌅 Pôr do sol <b>' + hhmm(sh.por) + '</b></span><span>☀️ Nascer <b>' + hhmm(sa.nascer) + '</b></span><small>' + (U.dias.indexOf(hojeF) >= 0 ? 'hoje em ' + (U.cidade || 'Pratigi') : 'no 1º dia, em ' + (U.cidade || 'Pratigi')) + '</small></div>';
    h += linhaMare(U.dias.indexOf(hojeF) >= 0 ? hojeF : U.dias[0]); // tábua da maré do dia (hoje no festival; antes dele, o 1º dia)
    // Carrossel do início: 1º = guia (gradiente da logo); os outros levam a coisas diferentes, cada um com o seu ícone.
    var nFotoCard = 0; // festival com fotos próprias (ex.: Samsara): os cartões usam as fotos em vez da cor com ícone
    var cic = function (acao, extra, icone, cor, selo, titulo, sub) { if (U.fotosCartoes && U.fotosCartoes.length) return '<div class="slide" role="button" tabindex="0" data-acao="' + acao + '"' + extra + '><img src="' + U.fotosCartoes[nFotoCard++ % U.fotosCartoes.length] + '" alt=""><span class="selo">' + selo + '</span><div class="txt"><b>' + titulo + '</b><span>' + sub + '</span></div></div>'; return '<div class="slide slide-ic" role="button" tabindex="0" data-acao="' + acao + '"' + extra + ' style="--tint:' + cor + '"><img class="ic-slide" src="icones/festa/' + icone + '.png" alt=""><span class="selo">' + selo + '</span><div class="txt"><b>' + titulo + '</b><span>' + sub + '</span></div></div>'; };
    var slides = ['<div class="slide" role="button" tabindex="0" data-acao="guia"><img src="' + U.fotos[0] + '" alt=""><span class="selo">Guia do festival</span><div class="txt"><b>Tudo que você precisa saber</b><span>Regras, comida, banho, saúde e bateria · sem internet</span></div></div>'];
    avisosValidos().forEach(function (a) { slides.push(cic('ver-aviso', ' data-av="' + esc(a.id) + '"', 'sino', '#FFE1D6', D.avVistos[a.id] ? 'Aviso' : 'Aviso novo', esc(a.titulo), 'Toque para ler')); });
    if (U.comoChegar) slides.push(cic('como-chegar', '', 'caminho', '#D3F1EA', 'Como chegar', 'O caminho até a festa', esc(U.dicaRota || 'As rotas certas, funcionando sem internet')));
    var mvz = MODOS[D.viagem.modo], vida = D.viagem.ida ? dataISO(D.viagem.ida) : null;
    slides.push(cic('viagem', '', mvz ? mvz.ic : 'carro', '#FFEDC7', 'Viagem', mvz ? 'Sua viagem: ' + mvz.nome.toLowerCase() : 'Como você vai?', mvz ? (vida ? esc(mvz.ida) + ' · ' + diaCurto(isoDia(vida)) + ' ' + hhmm(vida) : 'Toque para pôr os horários') : 'Carro, excursão ou avião: monte a sua viagem'));
    var itOk = D.itens.filter(function (x) { return x.ok; }).length;
    slides.push(cic('ir-aba', ' data-aba-ir="itens"', 'o-que-levar', '#EFDDFF', 'Antes de ir', 'O que levar na mochila', itOk + ' de ' + D.itens.length + ' marcados'));
    slides.push(cic('ir-aba', ' data-aba-ir="amigos"', 'bussola', '#E1DBFF', 'Ninguém se perde', 'Ponto de encontro e bússola', 'Marque o camping e ache os amigos sem sinal'));
    patros().forEach(function (p, k) { var g = patroGeo(p);
      slides.splice(Math.min(1 + k * 3, slides.length), 0, '<div class="slide slide-patro" role="button" tabindex="0"' + (g ? ' data-acao="bussola" data-destino="s:' + esc(p.id) + '"' : '') + ' style="--cor:' + (p.cor || '#C13CFF') + '">' + (p.foto ? '<img src="' + p.foto + '" alt="">' : '') + '<span class="selo">Patrocinador</span><span class="patro-logo grande">' + patroSelo(p) + '</span><div class="txt"><b>' + esc(p.chamada || p.nome) + '</b><span>' + (g ? 'Toque e a bússola te leva até lá' : esc(p.texto || '')) + '</span></div></div>'); });
    h += '<div class="heroi" id="heroi">' + slides.join('') + '</div>';
    h += '<div class="pontos" id="pontos">' + slides.map(function (s, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>';
    h += cartaoPush();
    h += cartaoProximo(pr);
    h += '<button class="cartao-guia" data-acao="tutorial"><img src="icones/mandala-192.png" alt="" style="background:#fff;padding:6px;object-fit:contain"><span><b>Como usar o FestOff</b><small>Um passo a passo rápido de cada parte do app</small></span><i>' + ic('seta') + '</i></button>';
    h += '<div class="secao"><h2>Palcos</h2><button data-aba-ir="mapa">Ver no mapa</button></div><div class="trilho">' + U.palcos.map(function (p) {
      var n = todosDJs().filter(function (d) { return d.palco === p.id; }).length, m = meus.filter(function (d) { return d.palco === p.id; }).length;
      return '<button class="palco-card" data-palco="' + p.id + '"><img src="' + p.foto + '" alt=""><i class="cor" style="background:' + p.cor + '"></i><div class="txt"><b>' + esc(p.nome) + '</b><span>' + esc(p.estilo) + (m ? ' · ' + m + ' seu(s)' : n ? ' · ' + n + ' DJ(s)' : '') + '</span></div></button>';
    }).join('') + '</div>';
    var volta = VOLTA - agora;
    if (TEM_ONIBUS) { var mv = MODOS[D.viagem.modo], antes = agora < IDA && D.viagem.ida, q = antes ? IDA : VOLTA;
      h += '<button class="escuro" data-acao="viagem" style="display:block;width:100%;text-align:left;font-family:inherit"><div class="linha"><span class="redondo" style="background:rgba(255,255,255,.1);color:#fff;box-shadow:none;flex:none">' + ic(mv.ic) + '</span><div><div class="rot">' + (antes ? 'IDA' : 'VOLTA') + ' · ' + diaCurto(isoDia(q)).toUpperCase() + ' ' + hhmm(q) + '</div>' +
        '<h3 style="font-size:18px">' + (antes ? mv.ida + ' em ' + conta(IDA) : TEM_VOLTA && volta > 0 ? mv.volta + ' em ' + falta(volta) : 'Viagem concluída') + '</h3><div class="conta">Toque para ver e pôr alarmes</div></div></div></button>'; }
    return h;
  };
  function cartaoProximo(pr) {
    var agora = new Date();
    if (pr.tocando.length) { var d = pr.tocando[0], p = palco(d.palco); return '<div class="escuro agora"><div class="linha"><img class="miniatura" src="' + p.foto + '" alt=""><div><div class="rot">TOCANDO AGORA · ' + esc(p.nome.toUpperCase()) + '</div><h3>' + esc(d.nome) + '</h3><div class="conta">até <b>' + hhmm(d.fimData) + '</b></div></div></div><div class="acoes"><button class="btn branco" data-rota="' + d.palco + '">' + ic('pin') + 'Como chegar</button></div></div>'; }
    if (pr.prox) { var d2 = pr.prox, p2 = palco(d2.palco); return '<div class="escuro"><div class="linha"><img class="miniatura" src="' + p2.foto + '" alt=""><div><div class="rot">PRÓXIMO SET · ' + esc(p2.nome.toUpperCase()) + '</div><h3>' + esc(d2.nome) + '</h3><div class="conta">começa em <b>' + conta(d2.comeco) + '</b> · ' + diaCurto(isoDia(d2.comeco)) + ' ' + hhmm(d2.comeco) + '</div></div></div><div class="acoes"><button class="btn" data-rota="' + d2.palco + '">' + ic('pin') + 'Como chegar</button><button class="btn claro" data-palco="' + d2.palco + '">Ver palco</button></div></div>'; }
    var n = meusDJs().length;
    return '<div class="escuro"><div class="rot">PRÓXIMO SET</div><h3>' + (n ? 'Horários ainda não saíram' : 'Marque seus DJs') + '</h3><div class="conta">' + (n ? n + ' DJ(s) na sua lista esperando horário. Toque no DJ para colocar a hora.' : 'Abra um palco e toque na estrela.') + '</div><div class="acoes"><button class="btn" data-aba-ir="prog">Ver meu dia</button></div></div>';
  }

  var modo = null; // { tipo: 'pino'|'calib'|'posicao', ... }
  /* ---------- MEUS LUGARES: camping, encontro, carro e outros (com latitude/longitude, só no celular) ---------- */
  var LUG_IC = { camping: '⛺', encontro: '📍', carro: '🚗', outro: '⭐' }, LUG_NOME = { camping: 'Nosso camping', encontro: 'Ponto de encontro', carro: 'Carro', outro: 'Outro lugar' };
  var escolha = null; // escolhendo um ponto no mapa: { tipo, nome, id }
  function migrarPinos() { // pontos antigos (marcados com toque no mapa) viram lugares com GPS
    if (!D.pinos.length) return; var resto = [];
    D.pinos.forEach(function (p) { var g = mapaParaGeo(p.x, p.y); if (!g) return resto.push(p);
      if (p.tipo === 'barraca') { if (!D.campingGeo) D.campingGeo = { lat: g.lat, lon: g.lon }; }
      else if (p.tipo === 'encontro') { if (!D.encontroGeo) D.encontroGeo = { lat: g.lat, lon: g.lon }; }
      else D.lugares.push({ id: novoId(), tipo: 'outro', nome: p.nome, lat: g.lat, lon: g.lon, t: Date.now() }); });
    D.pinos = resto; gravar();
  }
  function meusLugares() {
    D.lugares = D.lugares || []; migrarPinos(); var l = [];
    if (D.campingGeo) l.push({ id: 'camping', tipo: 'camping', nome: D.campingNome || LUG_NOME.camping, lat: D.campingGeo.lat, lon: D.campingGeo.lon, t: D.campingGeo.t });
    if (D.encontroGeo) l.push({ id: 'encontro', tipo: 'encontro', nome: D.encontroNome || LUG_NOME.encontro, lat: D.encontroGeo.lat, lon: D.encontroGeo.lon, t: D.encontroGeo.t });
    D.lugares.forEach(function (x) { l.push({ id: 'l:' + x.id, tipo: x.tipo, nome: x.nome || LUG_NOME[x.tipo] || 'Lugar', lat: x.lat, lon: x.lon, t: x.t }); });
    return l;
  }
  function lugarPorId(id) { return meusLugares().filter(function (x) { return x.id === id; })[0]; }
  function salvarLugar(tipo, nome, g, id) {
    var pos = { lat: g.lat, lon: g.lon, t: Date.now() }; nome = (nome || '').trim();
    if (tipo === 'camping') { D.campingGeo = pos; if (nome || !id) D.campingNome = nome || null; D.pinos = D.pinos.filter(function (p) { return p.tipo !== 'barraca'; }); id = 'camping'; }
    else if (tipo === 'encontro') { D.encontroGeo = pos; if (nome || !id) D.encontroNome = nome || null; id = 'encontro'; }
    else { var x = id && D.lugares.filter(function (q) { return 'l:' + q.id === id; })[0];
      if (x) { x.lat = pos.lat; x.lon = pos.lon; x.t = pos.t; if (nome) x.nome = nome; } else { x = { id: novoId(), tipo: tipo, nome: nome || LUG_NOME[tipo], lat: pos.lat, lon: pos.lon, t: pos.t }; D.lugares.push(x); }
      id = 'l:' + x.id; }
    gravar(); return id;
  }
  function apagarLugar(id) {
    if (id === 'camping') { D.campingGeo = null; D.campingNome = null; D.pinos = D.pinos.filter(function (p) { return p.tipo !== 'barraca'; }); }
    else if (id === 'encontro') { D.encontroGeo = null; D.encontroNome = null; }
    else D.lugares = D.lugares.filter(function (q) { return 'l:' + q.id !== id; });
    gravar();
  }
  function palcoPerto(g) { var m = null, md = 400; U.palcos.forEach(function (p) { var q = posPalco(p), pg = mapaParaGeo(q.x, q.y); if (!pg) return; var d = distGeo(g, pg); if (d < md) { md = d; m = p; } }); return m; }
  function metrosTxt(d) { return d < 1000 ? Math.max(5, Math.round(d / 5) * 5) + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km'; }
  function htmlLugares() {
    var l = meusLugares();
    var h = '<div class="lugares"><div class="lug-tit"><b>Meus lugares</b><small>só no seu celular</small></div><button class="lug-add" data-acao="marcar-lugar">＋ Marcar um lugar</button>';
    if (!l.length) h += '<p class="lug-vazio">Marque o seu camping, o ponto de encontro ou onde deixou o carro. A bússola te leva de volta, mesmo sem internet.</p>';
    h += l.map(function (x) { var pp = palcoPerto(x), info = [];
      if (gps) info.push(metrosTxt(distGeo(gps, x)));
      if (pp) info.push('perto do ' + esc(pp.nome));
      return '<div class="lugar"><span class="lug-ic">' + LUG_IC[x.tipo] + '</span><span class="lug-t"><b>' + esc(x.nome) + '</b><small>' + (info.join(' · ') || 'marcado ' + (x.t ? diaCurto(isoDia(new Date(x.t))) + ' ' + hhmm(new Date(x.t)) : '')) + '</small></span>' +
        '<button class="lug-ir" data-acao="bussola" data-destino="' + x.id + '">🧭 Ir</button><button class="lug-mais" data-lugar="' + x.id + '" aria-label="Mudar ou apagar ' + esc(x.nome) + '">⋯</button></div>'; }).join('');
    return h + '</div>';
  }
  // fileira com o nome de cada palco (AO VIVO = tocando agora) e o cartãozinho do palco tocado
  var miniPalco = null;
  function chipsPalcos() {
    var agora = new Date();
    return '<div class="palco-chips" id="palco-chips">' + U.palcos.map(function (p) { var vivo = tocandoEm(p.id, agora);
      return '<button class="' + (p.id === miniPalco ? 'on' : '') + '" data-pchip="' + p.id + '"><i style="background:' + p.cor + '"></i>' + esc(p.nome) + (vivo ? '<b>AO VIVO</b>' : '') + '</button>'; }).join('') + '</div>';
  }
  function proximoSet(pid) { var t = new Date(); return todosDJs().filter(function (d) { return d.palco === pid && d.comeco && d.comeco > t; }).sort(function (a, b) { return a.comeco - b.comeco; })[0]; }
  function miniPalcoHtml() {
    if (!miniPalco || escolha) return ''; var p = palco(miniPalco); if (!p || p.id === 'camping') return '';
    var vivo = tocandoEm(p.id), prox = !vivo && proximoSet(p.id), q = posPalco(p), g = mapaParaGeo(q.x, q.y), dist = g && gps ? metrosTxt(distGeo(gps, g)) : '';
    var linha = vivo ? '<em>● Tocando agora:</em> ' + esc(vivo.nome) + ' · até ' + hhmm(vivo.fimData) : prox ? 'Próximo: ' + esc(prox.nome) + ' · ' + diaCurto(isoDia(prox.comeco)) + ' ' + hhmm(prox.comeco) : 'Horários ainda não saíram';
    return '<div class="mini-palco"><div class="mp-top"><img src="' + p.foto + '" alt=""><div class="mp-t"><b>' + esc(p.nome) + '</b><small>' + linha + '</small><small>' + esc(p.estilo || '') + (p.confirmar ? ' · local a confirmar' : '') + (dist ? ' · ' + dist + ' de você' : '') + '</small></div><button class="mp-x" data-acao="fechar-mini" aria-label="Fechar">✕</button></div>' +
      '<div class="mp-bts">' + (g ? '<button class="f" data-acao="bussola" data-destino="p:' + p.id + '">🧭 Ir</button>' : '') + '<button data-palco="' + p.id + '">🎧 Ver DJs</button><button data-rota="' + p.id + '">🛣️ Chegar</button></div></div>';
  }
  function focarPalco(id) {
    D.sel = id; miniPalco = id; gravar(); redesenhar();
    var q = posPalco(palco(id)); if (mundo.map) mundo.map.easeTo({ center: LL(q.x, q.y), zoom: Math.max(mundo.map.getZoom(), 16), offset: [0, -50], duration: 600 }); else centrarMapa();
    var c = document.querySelector('[data-pchip="' + id + '"]'); if (c) c.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  var ml = { tipo: 'camping' };
  function folhaMarcarLugar(tipo) {
    ml = { tipo: tipo || (D.campingGeo ? (D.encontroGeo ? 'carro' : 'encontro') : 'camping') };
    abrirFolha('<h2>Marcar um lugar</h2><p>O que você quer marcar?</p><div class="lug-tipos">' + ['camping', 'encontro', 'carro', 'outro'].map(function (k) { return '<button data-ml-tipo="' + k + '"><i>' + LUG_IC[k] + '</i>' + (k === 'camping' ? 'Camping' : k === 'encontro' ? 'Encontro' : k === 'carro' ? 'Carro' : 'Outro') + '</button>'; }).join('') + '</div>' +
      '<label class="campo"><input type="text" id="ml-nome" maxlength="40" placeholder="Nome (opcional): ex. barraca azul"></label><p class="ml-nota" id="ml-nota"></p><p style="margin:2px 0 10px">Onde fica?</p>' +
      '<button class="lug-onde f" data-acao="ml-aqui"><i>📡</i><span><b>Onde eu estou agora</b><small>Use parado no lugar, pelo GPS</small></span></button>' +
      '<button class="lug-onde" data-acao="ml-mapa"><i>🗺️</i><span><b>Escolher no mapa</b><small>Arraste o mapa até o ponto</small></span></button>');
    desenharML();
  }
  function desenharML() {
    [].forEach.call(document.querySelectorAll('[data-ml-tipo]'), function (b) { b.classList.toggle('on', b.dataset.mlTipo === ml.tipo); });
    var n = $('#ml-nota'); if (!n) return; var ja = (ml.tipo === 'camping' && D.campingGeo) || (ml.tipo === 'encontro' && D.encontroGeo);
    n.textContent = ja ? 'Você já tem um ' + (ml.tipo === 'camping' ? 'camping' : 'ponto de encontro') + ' marcado: marcar de novo troca o antigo.' : ''; n.hidden = !ja;
  }
  function folhaLugar(id) {
    var x = lugarPorId(id); if (!x) return;
    abrirFolha('<h2>' + LUG_IC[x.tipo] + ' ' + esc(x.nome) + '</h2><p>' + (x.t ? 'Marcado ' + diaCurto(isoDia(new Date(x.t))) + ' às ' + hhmm(new Date(x.t)) : 'Marcado por você') + (gps ? ' · ' + metrosTxt(distGeo(gps, x)) + ' de você' : '') + '</p><div class="lug-acoes">' +
      '<button data-acao="bussola" data-destino="' + x.id + '"><i>🧭</i>Levar até lá (bússola)</button><button data-lug-nome="' + x.id + '"><i>✏️</i>Mudar o nome</button>' +
      '<button data-lug-aqui="' + x.id + '"><i>📡</i>Mudar para onde estou agora</button><button data-lug-mapa="' + x.id + '"><i>🗺️</i>Mudar no mapa</button><button class="ap" data-lug-apagar="' + x.id + '"><i>🗑️</i>Apagar este lugar</button></div>');
  }
  function definirCheio(sim) {
    if (!!sim === !!mapaCheio) return; setTimeout(sincronizarHistorico, 0); mapaCheio = !!sim; corBarra(); document.body.classList.toggle('mapa-cheio', mapaCheio); travarRolagem(mapaCheio);
  }
  function escolherNoMapa(tipo, nome, id) {
    fecharFolha();
    if (!temMundo()) { // mapa sem GPS do mundo: marca com um toque, como antes
      var sub = tipo === 'camping' ? 'barraca' : tipo === 'encontro' ? 'encontro' : 'outro', nm = nome || LUG_NOME[tipo];
      modo = { tipo: 'pino', sub: sub, nome: nm, texto: 'Toque no mapa onde fica: <b>' + esc(nm) + '</b>' }; if (D.aba !== 'mapa') irAba('mapa'); return redesenhar();
    }
    escolha = { tipo: tipo, nome: nome, id: id }; if (D.aba !== 'mapa') irAba('mapa'); definirCheio(true); redesenhar();
    var x = id && lugarPorId(id), q = posPalco(palco(D.sel)), ini = x ? [x.lon, x.lat] : gps && U.mapa && U.mapa.geo && distGeo(gps, U.mapa.geo.centro) < 3000 ? [gps.lon, gps.lat] : LL(q.x, q.y);
    (function esperar(n) { if (!mundo.map || !mundo.map.isStyleLoaded()) { if (n < 60) setTimeout(function () { esperar(n + 1); }, 150); return; } mundo.map.resize(); mundo.map.jumpTo({ center: ini, zoom: Math.max(mundo.map.getZoom(), 17), pitch: 0 }); })(0);
  }
  function sairEscolha() { escolha = null; definirCheio(false); redesenhar(); setTimeout(function () { if (mundo.map) mundo.map.resize(); var v = $('#visor'); if (v) v.scrollIntoView({ block: 'center' }); }, 60); }
  // modo organizador: só quem tem a senha vê mover palco, trocar mapa e encaixar GPS
  function hashTxt(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return h.toString(36); }
  var SENHA_ORG = '1kmm8lb';
  T.mapa = function () {
    var sel = palco(D.sel), h = '<div class="mapa-tela">';
    h += '<div class="topo"><div><h1 class="ola" style="font-size:26px;margin:6px 0">Mapa do festival</h1></div>' +
      '<button class="redondo" data-acao="gps" aria-label="Minha localização">' + ic('gps') + '</button></div>';
    h += chipsPalcos();
    if (temMundo()) h += '<div class="visor mundo' + (ehNoite() ? ' noite' : '') + (mapaCheio ? ' cheio' : '') + (escolha ? ' escolhendo' : '') + '" id="visor"><div id="mundo-vaga"><p class="carregando-mapa">Abrindo o mapa…</p></div>' +
      '<button class="btn-cheio" data-acao="tela-cheia" aria-label="' + (mapaCheio ? 'Sair da tela cheia' : 'Mapa em tela cheia') + '">' + (mapaCheio ? '✕' : '⤢') + '</button><div class="zoom"><button data-zoom="1" aria-label="Aproximar">+</button><button data-zoom="-1" aria-label="Afastar">−</button><button data-noite="1" aria-label="Modo noite">' + (ehNoite() ? '☀︎' : '☾') + '</button>' + (U.cena3d ? '<button data-acao="ver-palco" aria-label="Ver o palco de perto" class="ver-palco">' + ic('olho') + '</button>' : '') + '</div>' +
      miniPalcoHtml() + (escolha ? '<div class="mira-topo"><b>Arraste o mapa até ' + (escolha.tipo === 'camping' ? 'o camping' : escolha.tipo === 'encontro' ? 'o ponto de encontro' : escolha.tipo === 'carro' ? 'o carro' : 'o lugar') + '</b>O alfinete marca o meio da tela. Dá zoom com dois dedos.</div><div class="mira"><span>' + LUG_IC[escolha.tipo] + ' ' + esc(escolha.nome || LUG_NOME[escolha.tipo]) + '</span><i>📍</i></div><div class="mira-bts"><button data-acao="mira-cancelar">Cancelar</button><button data-acao="mira-salvar">Salvar aqui</button></div>' : '') + '</div>';
    else h += '<div class="visor" id="visor"><div id="caixa-mapa">' + htmlMapa() + '</div>' + miniPalcoHtml() + '<div class="zoom"><button data-zoom="1" aria-label="Aproximar">+</button><button data-zoom="-1" aria-label="Afastar">−</button><button data-girar="1" aria-label="Girar">⟳</button></div></div>';
    if (modo) h += '<p class="dica">' + modo.texto + ' · <button data-acao="cancelar" style="color:var(--amarelo);font-weight:600">cancelar</button></p>';
    // meus lugares (camping, encontro, carro…): lista com ir, mudar e apagar
    h += htmlLugares();
    // ferramentas do público; as do organizador só aparecem com a senha
    var ferr = [['seguir', 'seta', D.seguir ? 'Seguindo' : 'Seguir']];
    if (U.comoChegar) ferr.push(['como-chegar', 'caminho', 'Como chegar']);
    ferr.push(['ajuda-gps', 'ajuda', 'Como funciona']);
    h += '<div class="ferr-grade tres">' + ferr.map(function (f) { return '<button type="button" data-acao="' + f[0] + '"' + (f[0] === 'seguir' && D.seguir ? ' class="on"' : '') + '>' + ic(f[1]) + '<span>' + f[2] + '</span></button>'; }).join('') + '</div>';
    if (D.org) { var fo = [['calibrar', 'gps', mapaPadrao() ? 'Acertar GPS' + (D.ajusteGPS ? ' ✓' : '') : 'Encaixar GPS' + (transf() ? ' ✓' : '')], ['foto-mapa', 'imagem', 'Trocar mapa'], ['mover-palco', 'pin', 'Mover palco']];
      h += '<div class="org-bloco"><div class="org-tit">Modo organizador <button data-acao="org">sair</button></div><div class="ferr-grade tres">' + fo.map(function (f) { return '<button type="button" data-acao="' + f[0] + '">' + ic(f[1]) + '<span>' + f[2] + '</span></button>'; }).join('') + '</div></div>'; }
    h += '<input type="file" accept="image/*" id="foto-mapa" hidden>';
    h += '<label class="campo" style="margin-top:8px"><span style="color:#AFC0E8">COMBINADO COM OS AMIGOS SE ALGUÉM SE PERDER</span><textarea id="combinado" style="min-height:80px;background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.15);color:#fff" placeholder="Ex.: encontro no ponto vermelho nas horas cheias.">' + esc(D.combinado) + '</textarea></label>';
    return h + '</div>';
  };
  function atualizarMapa() { if (mundo.map && $('#mundo-vaga')) { marcadoresMundo(); var r0 = $('#rota-txt'); if (r0) r0.innerHTML = textoRota(); return; } var c = $('#caixa-mapa'); if (c) { c.innerHTML = htmlMapa(); vis.aplicar(); } var r = $('#rota-txt'); if (r) r.innerHTML = textoRota(); }
  /* ---------- visor do mapa: arrastar, pinça (zoom) e girar com dois dedos ---------- */
  var vis = { s: 2.2, r: 0, tx: 0, ty: 0, W: 0, H: 0, arrastou: false,
    caixa: function () { return $('#caixa-mapa'); }, visor: function () { return $('#visor'); },
    medir: function () { var v = this.visor(), c = this.caixa(); if (!v || !c) return false; this.W = v.clientWidth; this.H = this.W * 1.5; c.style.width = this.W + 'px'; c.style.height = this.H + 'px'; return true; },
    aplicar: function () { var c = this.caixa(); if (!c) return; c.style.transform = 'translate(' + this.tx + 'px,' + this.ty + 'px) rotate(' + this.r + 'deg) scale(' + this.s + ')'; c.style.setProperty('--s', this.s); c.style.setProperty('--r', this.r + 'deg'); var n = $('#btn-norte'); if (n) n.style.transform = 'rotate(' + this.r + 'deg)'; },
    // ponto do mapa (px locais) -> tela do visor
    paraTela: function (lx, ly) { var a = this.r * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a); return { x: this.tx + this.s * (c * lx - sn * ly), y: this.ty + this.s * (sn * lx + c * ly) }; },
    paraMapa: function (px, py) { var a = -this.r * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), dx = (px - this.tx) / this.s, dy = (py - this.ty) / this.s; return { x: c * dx - sn * dy, y: sn * dx + c * dy }; },
    centrar: function (u, v) { if (mundo.map && $('#mundo-vaga')) return centrarMundo(u, v); if (!this.medir()) return; var vz = this.visor(), lx = u / 100 * this.W, ly = v / 100 * this.H, a = this.r * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
      this.tx = vz.clientWidth / 2 - this.s * (c * lx - sn * ly); this.ty = vz.clientHeight / 2 - this.s * (sn * lx + c * ly); this.aplicar(); },
    // gira/amplia em volta de um ponto da tela, mantendo esse ponto parado
    mexer: function (px, py, fator, giro) { var m = this.paraMapa(px, py); this.s = Math.max(.8, Math.min(5, this.s * fator)); this.r = (this.r + giro) % 360; var t = this.paraTela(m.x, m.y); this.tx += px - t.x; this.ty += py - t.y; this.aplicar(); }
  };
  function centrarMapa() { var q = posPalco(palco(D.sel)); vis.centrar(q.x, q.y); }
  function ligarVisor() {
    var v = vis.visor(); if (!v || v.dataset.ligado) return; v.dataset.ligado = 1;
    var dedos = {}, ant = null, inicio = null;
    function estado() { var ids = Object.keys(dedos), r = v.getBoundingClientRect(); if (!ids.length) return null;
      if (ids.length === 1) { var a = dedos[ids[0]]; return { n: 1, x: a.x - r.left, y: a.y - r.top }; }
      var p1 = dedos[ids[0]], p2 = dedos[ids[1]];
      return { n: 2, x: (p1.x + p2.x) / 2 - r.left, y: (p1.y + p2.y) / 2 - r.top, d: Math.hypot(p2.x - p1.x, p2.y - p1.y), a: Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180 / Math.PI }; }
    v.addEventListener('pointerdown', function (e) { if (e.target.closest('.zoom')) return; dedos[e.pointerId] = { x: e.clientX, y: e.clientY }; ant = estado(); if (Object.keys(dedos).length === 1) { inicio = { x: e.clientX, y: e.clientY }; vis.arrastou = false; } });
    v.addEventListener('pointermove', function (e) {
      if (!dedos[e.pointerId]) return; if (e.pointerType === 'mouse' && !e.buttons) { soltar(e); return; } dedos[e.pointerId] = { x: e.clientX, y: e.clientY };
      var agora = estado(); if (!agora) return; if (!ant || agora.n !== ant.n) { ant = agora; return; }
      if (inicio && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 8) vis.arrastou = true;
      vis.tx += agora.x - ant.x; vis.ty += agora.y - ant.y;
      if (agora.n === 2) { var dg = agora.a - ant.a; if (dg > 180) dg -= 360; if (dg < -180) dg += 360; vis.mexer(agora.x, agora.y, agora.d / ant.d, dg); vis.arrastou = true; } else vis.aplicar();
      ant = agora; e.preventDefault();
    }, { passive: false });
    function soltar(e) { delete dedos[e.pointerId]; ant = estado(); if (!Object.keys(dedos).length) setTimeout(function () { vis.arrastou = false; }, 60); }
    v.addEventListener('pointerup', soltar); v.addEventListener('pointercancel', soltar); v.addEventListener('pointerleave', soltar);
    v.addEventListener('wheel', function (e) { e.preventDefault(); var r = v.getBoundingClientRect(); vis.mexer(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.15 : 1 / 1.15, 0); }, { passive: false });
  }

  T.prog = function () {
    var meus = meusDJs(), c = conflitos(meus), hoje = diaDeFesta(new Date()), nc = Object.keys(c).length;
    if (!D.dia) D.dia = U.dias.indexOf(hoje) >= 0 ? hoje : U.dias[0];
    var h = '<div class="topo"><div><h1 class="ola" style="font-size:26px">Minha programação</h1><p class="sub" style="margin:0">' + meus.length + ' DJ(s) na lista' + (nc ? ' · <b style="color:#B86A00">' + nc + ' com choque</b>' : '') + '</p></div></div>';
    var futuros = meus.filter(function (d) { return d.comeco && d.comeco > new Date(); }).length;
    var semAl = meus.filter(function (d) { return d.comeco && d.fimData > new Date() && !D.alarmes[d.id]; }).length;
    if (futuros) h += '<div class="botoes" style="margin:4px 0 14px"><button class="btn largo" data-acao="alarmes-todos"' + (futuros ? '' : ' disabled') + '>' + ic('sino') + (semAl ? 'Pôr alarme nos ' + semAl + ' que faltam' : 'Pôr de novo os ' + futuros + ' alarme(s) na agenda') + '</button></div>';
    h += cartaoProximo(proximo());
    h += '<div class="busca"><input type="text" id="busca" placeholder="Buscar DJ no line-up (' + todosDJs().length + ' artistas)…" autocomplete="off" enterkeyhint="search"></div><div id="resultado"></div>';
    h += '<div class="chips">' + U.dias.map(function (x) {
      var n = meus.filter(function (d) { return d.comeco && diaDeFesta(d.comeco) === x; }).length;
      return '<button class="chip' + (x === D.dia ? ' on' : '') + '" data-dia="' + x + '">' + diaCurto(x) + (n ? ' <small>' + n + '</small>' : '') + '</button>';
    }).join('') + '</div>';
    var solD = solDe(D.dia), solN = solDe(diaSeguinte(D.dia));
    var ev = meus.filter(function (d) { return d.comeco && diaDeFesta(d.comeco) === D.dia; }).map(function (d) { return { t: d.comeco, fim: d.fimData, dj: d }; });
    var deles = {}; Object.keys(D.listas).forEach(function (n) { D.listas[n].ids.forEach(function (id) { if (!D.meus[id]) (deles[id] = deles[id] || []).push(n); }); });
    todosDJs().forEach(function (d) { if (deles[d.id] && d.comeco && diaDeFesta(d.comeco) === D.dia) ev.push({ t: d.comeco, fim: d.comeco, amigo: d, quem: deles[d.id] }); });
    // pôr e nascer do sol ficam só no início (não repetem aqui)
    viagemLista().forEach(function (v) { var q = dataISO(v.quando); if (diaDeFesta(q) === D.dia) ev.push({ t: q, fim: q, v: v }); });
    ev.sort(function (a, b) { return a.t - b.t; });
    if (!ev.some(function (e) { return !e.sol; })) {
      var saiuHorario = todosDJs().some(function (d) { return d.comeco; });
      h += '<div class="vazio" style="margin-bottom:12px">' + (saiuHorario
        ? '<b>Nenhum DJ seu neste dia</b>Tem som 24 horas nos ' + U.palcos.length + ' palcos: abra um palco e marque os seus.'
        : '<b>Horários ainda não saíram</b>Quando a programação sair, os seus DJs aparecem aqui, na ordem.') + '</div>';
    }
    {
      h += '<div class="tempo">'; var ult = null;
      ev.forEach(function (e) {
        if (e.sol) { h += '<div class="passo sol"><div class="hora">' + hhmm(e.t) + '</div><div class="item"><span class="redondo" style="flex:none;font-size:20px">' + (e.sol === 'por' ? '🌅' : '☀️') + '</span><div class="corpo"><div class="nome">' + (e.sol === 'por' ? 'Pôr do sol' : 'Nascer do sol') + '</div><div class="info">' + (e.sol === 'por' ? 'Luz boa para fotos' : 'O sol já esquenta a barraca') + '</div></div></div></div>'; return; }
        if (e.amigo) { var pa = palco(e.amigo.palco); h += '<div class="passo amigo"><div class="hora">' + hhmm(e.t) + '</div><div class="linha-amigo">👥 <b>' + esc(e.quem.join(', ')) + '</b> → ' + esc(e.amigo.nome) + ' · ' + esc(pa.nome) + '</div></div>'; return; }
        if (ult && e.t - ult >= 30 * 60000) h += '<div class="passo livre">livre ' + falta(e.t - ult) + ' · comer, água, trocar de palco</div>';
        if (e.v) h += '<div class="passo viagem"><div class="hora">' + hhmm(e.t) + '</div><div class="item"><span class="redondo" style="background:rgba(255,255,255,.12);color:#fff;box-shadow:none;width:48px;height:48px">' + ic(MODOS[D.viagem.modo] ? MODOS[D.viagem.modo].ic : 'onibus') + '</span><div class="corpo"><div class="nome">' + esc(e.v.titulo) + '</div><div class="info">Esteja no ônibus no horário</div></div></div></div>';
        else h += '<div class="passo"><div class="hora">' + hhmm(e.t) + '<small>' + hhmm(e.fim) + '</small></div>' + linhaDJ(e.dj, c, true) + '</div>';
        if (!ult || e.fim > ult) ult = e.fim;
      });
      h += '</div>';
    }
    var sem = meus.filter(function (d) { return !d.comeco; });
    if (sem.length) h += '<div class="secao" style="margin-top:18px"><h2>Sem horário ainda</h2></div><div class="lista">' + sem.map(function (d) { return linhaDJ(d, c, true); }).join('') + '</div>';
    h += '<p class="dica">Toda vez que você marca um DJ, ele entra aqui e vai pra <b>agenda do celular com um alarme 30 min antes</b>, dizendo o palco: é só tocar em “Adicionar”. A agenda toca mesmo sem internet. Na hora de começar, o app só mostra um aviso, sem alarme. Tirou o DJ? O app manda tirar o alarme também.</p>';
    return h;
  };
  /* ---------- avatar do DJ (sem foto): cor do palco + desenho do estilo + iniciais ---------- */
  var nAv = 0;
  function iniciais(nome) {
    var ps = String(nome || '?').replace(/\(.*?\)/g, ' ').split(/[\s&+\/-]+/).filter(function (w) { return w && !/^(b2b|vs|x|e|and|feat|ft|dj|the|de|da|do)$/i.test(w); });
    if (!ps.length) return '?'; if (ps.length === 1) return ps[0].slice(0, 2).toUpperCase(); return (ps[0][0] + ps[1][0]).toUpperCase();
  }
  function avatarDJ(d) {
    var p = palco(d.palco), cor = p.cor || '#7B5CFF', est = ((p.nome || '') + ' ' + (p.estilo || '')).toLowerCase(), id = 'av' + (++nAv), des = '';
    if (/chill|ambient/.test(est)) { for (var k = 0; k < 4; k++) { var y = 12 + k * 9; des += '<path d="M-2 ' + y + ' q6 -5 12 0 t12 0 t12 0 t12 0" fill="none" stroke="#fff" stroke-width="2" opacity=".28"/>'; } }
    else if (/psy|trance/.test(est)) { for (var a = 0; a < 8; a++) des += '<path d="M24 24 C27 17 27 9 24 2 C21 9 21 17 24 24Z" fill="#fff" opacity=".22" transform="rotate(' + (a * 45) + ' 24 24)"/>'; }
    else if (/house|techno|progress/.test(est)) { [20, 14, 8].forEach(function (r) { des += '<circle cx="24" cy="24" r="' + r + '" fill="none" stroke="#fff" stroke-width="2.4" opacity=".25"/>'; }); }
    else { for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) des += '<circle cx="' + (6 + i * 12) + '" cy="' + (6 + j * 12) + '" r="2" fill="#fff" opacity=".3"/>'; }
    return '<svg class="foto avatar" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>' +
      '<rect width="48" height="48" rx="14" fill="' + cor + '"/>' + des + '<rect width="48" height="48" rx="14" fill="url(#' + id + ')"/>' +
      '<text x="24" y="25" text-anchor="middle" dominant-baseline="central" font-family="Poppins,sans-serif" font-weight="800" font-size="' + (iniciais(d.nome).length > 1 ? 17 : 20) + '" fill="#fff">' + esc(iniciais(d.nome)) + '</text></svg>';
  }
  function linhaDJ(d, c, comFoto) {
    var p = palco(d.palco), on = !!D.meus[d.id], agora = new Date(), cls = 'item' + (c && c[d.id] ? ' conflito' : '') + (d.fimData && d.fimData < agora ? ' passou' : '');
    var info = (comFoto ? esc(p.nome) + ' · ' : '') + (d.sub ? esc(d.sub) + ' · ' : '') + horaTxt(d);
    var qm = quemMarcou(d.id); if (qm.length) info += '<br><span class="tag verde">👥 ' + (D.meus[d.id] ? 'junto com ' : '') + esc(qm.join(', ')) + '</span>';
    if (on && D.alarmes[d.id] && d.comeco && d.fimData > agora) info += ' <span class="tag verde">⏰ alarme</span>';
    if (c && c[d.id]) info += '<br><span class="tag">choque com ' + esc(c[d.id].join(', ')) + '</span>';
    if (TEM_VOLTA && d.comeco && d.comeco >= VOLTA) info += '<br><span class="tag coral">depois da sua volta</span>';
    return '<div class="' + cls + '">' + avatarDJ(d) + '<button class="corpo" data-editar="' + d.id + '"><div class="nome">' + esc(d.nome) + '</div><div class="info">' + info + '</div></button>' +
      '<button class="estrela' + (on ? ' on' : '') + '" data-marcar="' + d.id + '" aria-label="' + (on ? 'Tirar da' : 'Pôr na') + ' minha lista">' + ic('estrela') + '</button></div>';
  }

  function semAcento(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function buscar(q) {
    var el = $('#resultado'); if (!el) return;
    q = semAcento(q.trim());
    if (q.length < 2) { el.innerHTML = ''; return; }
    var c = conflitos(meusDJs()), achados = todosDJs().filter(function (d) { return semAcento(d.nome).indexOf(q) >= 0; }).slice(0, 30);
    el.innerHTML = '<div class="lista" style="margin-bottom:16px">' + (achados.length ? achados.map(function (d) { return linhaDJ(d, c, true); }).join('') : '<div class="vazio">Nenhum DJ com esse nome</div>') + '</div>';
  }
  function listaChecavel(nome, rot, extra) {
    var arr = D[nome], ok = arr.filter(function (x) { return x.ok; }).length, pc = arr.length ? Math.round(ok / arr.length * 100) : 0;
    var h = '<div class="progresso"><div class="num"><b>' + ok + '<span class="cinza" style="font-size:16px;font-weight:500">/' + arr.length + '</span></b><span class="cinza">' + rot + '</span></div><div class="barra"><i style="width:' + pc + '%"></i></div></div>';
    h += '<div class="add"><input type="text" id="novo-' + nome + '" placeholder="Adicionar…" enterkeyhint="done"><button class="btn" data-add="' + nome + '" aria-label="Adicionar">+</button></div>';
    return h + '<div class="lista">' + arr.map(function (x, i) {
      return '<div class="item' + (x.ok ? ' feito' : '') + '"><button class="check' + (x.ok ? ' on' : '') + '" data-check="' + nome + ':' + i + '" aria-label="Marcar">' + (x.ok ? ic('check') : '') + '</button>' +
        '<div class="corpo"><div class="nome" style="font-weight:500">' + esc(x.t) + '</div>' + (extra ? extra(x, i) : '') + '</div><button class="apagar" data-del="' + nome + ':' + i + '" aria-label="Apagar">✕</button></div>';
    }).join('') + '</div>';
  }
  /* ---------- Itens: mochila que enche + grupos (Essenciais, Camping, Roupas, Higiene, Extras) ---------- */
  var ITENS_G = { essenciais: ['Essenciais', 'pulseira'], camping: ['Camping', 'barraca'], roupas: ['Roupas', 'camiseta'], higiene: ['Higiene', 'higiene'], extras: ['Extras', 'lanterna'] };
  var ITENS_MODO = { acampar: ['Vou acampar', 'barraca', ['Estacas e martelo de borracha', 'Lona pra frente da barraca', 'Travesseiro inflável']],
    carro: ['Vou de carro', 'carro', ['CNH e documento do carro', 'Água e lanche pra estrada', 'Carregador de carro']],
    excursao: ['Excursão', 'onibus', ['Comprovante da excursão', 'Travesseiro de pescoço', 'Fone de ouvido']] };
  function grupoItem(t) {
    var x = semAcento(t);
    if (/ingresso|pulseira|documento|cartao|dinheiro|celular e carregador|power ?bank|remedio|cnh|comprovante/.test(x)) return 'essenciais';
    if (/barraca|saco de dormir|colchonete|lanterna|cadeado|estaca|lona|travesseiro inflavel|garrafa|cadeira|rede\b/.test(x)) return 'camping';
    if (/roupa|casaco|capa de chuva|chinelo|tenis|bone|chapeu|oculos|pochete|biquini|sunga|meia|bermuda|camis/.test(x)) return 'roupas';
    if (/protetor solar|repelente|escova|pasta|banho|toalha|lenco|papel|higien|necessaire|shampoo|sabonete|desodorante/.test(x)) return 'higiene';
    return 'extras';
  }
  function itemEssencial(x) { return /ingresso|documento com foto/.test(semAcento(x.t)); }
  D.itens.forEach(function (x) { if (!ITENS_G[x.g]) x.g = grupoItem(x.t); });
  D.itensModo = D.itensModo || {};
  var itensGrupo = null, desfazItem = null;
  function naoPodeItens() {
    return '<div class="it-nao"><b><img src="icones/festa/proibido.png" alt="">Não pode levar</b><div><span>Bebida alcoólica</span><span>Água fora de plástico transparente</span></div>' +
      '<p>Só entra 1 espumante pra virada. Água: recipiente plástico transparente, até 15 litros.</p></div>';
  }
  function visaoItens() {
    var arr = D.itens, ok = arr.filter(function (x) { return x.ok; }).length, falta = arr.length - ok;
    var essF = arr.filter(function (x) { return itemEssencial(x) && !x.ok; }), pc = arr.length ? ok / arr.length : 0;
    var h = '<div class="topo"><div><h1 class="ola" style="font-size:26px">Itens</h1><p class="sub" style="margin:0">O que levar pro festival</p></div></div>';
    h += '<div class="it-moch"><div class="it-bag"><img class="cinza" src="icones/festa/o-que-levar.png" alt=""><img src="icones/festa/o-que-levar.png" alt="" style="clip-path:inset(' + Math.round((1 - pc) * 100) + '% 0 0 0)"></div>' +
      '<div><div class="k">Na mochila</div><div class="v">' + ok + ' <small>de ' + arr.length + '</small></div><div class="f">' +
      (falta ? 'Faltam ' + falta + (falta === 1 ? ' item' : ' itens') + (essF.length ? ' · ' + essF.length + (essF.length === 1 ? ' essencial' : ' essenciais') : '') : 'Tudo na mochila. Boa festa!') + '</div></div></div>';
    if (essF.length) h += '<button class="it-falta" data-itens-grupo="essenciais"><img src="icones/festa/pulseira.png" alt=""><span><b>Não esquece: ' +
      esc(essF.map(function (x) { return x.t.split(' / ')[0].toLowerCase(); }).join(' e ')) + '</b>Isso não dá pra resolver lá</span></button>';
    h += '<div class="it-chips">' + Object.keys(ITENS_MODO).map(function (k) { var m = ITENS_MODO[k];
      return '<button class="it-chip' + (D.itensModo[k] ? ' on' : '') + '" data-itens-modo="' + k + '" aria-pressed="' + !!D.itensModo[k] + '"><img src="icones/festa/' + m[1] + '.png" alt="">' + m[0] + '</button>'; }).join('') + '</div>';
    h += '<h3 class="it-h3">Seus grupos <small>toque pra abrir</small></h3><div class="it-grade">';
    Object.keys(ITENS_G).forEach(function (g) {
      var l = arr.filter(function (x) { return x.g === g; }); if (!l.length && g !== 'essenciais') return;
      var o = l.filter(function (x) { return x.ok; }).length, cheio = l.length && o === l.length, alerta = l.some(function (x) { return itemEssencial(x) && !x.ok; });
      var pts = l.slice().sort(function (a, b) { return b.ok - a.ok; }).slice(0, 14).map(function (x) { return '<i' + (x.ok ? ' class="on"' : '') + '></i>'; }).join('');
      h += '<button class="it-g' + (cheio ? ' ok' : '') + (alerta ? ' al' : '') + '" data-itens-grupo="' + g + '"><small>' + (cheio ? '✓ ' : '') + o + '/' + l.length + '</small>' +
        '<img src="icones/festa/' + ITENS_G[g][1] + '.png" alt=""><b>' + ITENS_G[g][0] + '</b><span class="it-pts">' + pts + '</span></button>';
    });
    return h + '</div>' + naoPodeItens();
  }
  function telaGrupoItens(g) {
    var G = ITENS_G[g], idx = [];
    D.itens.forEach(function (x, i) { if (x.g === g) idx.push(i); });
    idx.sort(function (a, b) { var A = D.itens[a], B = D.itens[b]; return (A.ok - B.ok) || ((itemEssencial(B) ? 1 : 0) - (itemEssencial(A) ? 1 : 0)) || a - b; });
    var ok = idx.filter(function (i) { return D.itens[i].ok; }).length;
    var h = '<button class="it-voltar" data-acao="itens-voltar"><span>' + ic('voltar') + '</span>Itens</button>' +
      '<div class="it-ghead"><img src="icones/festa/' + G[1] + '.png" alt=""><span><b>' + G[0] + '</b><small>' + ok + ' de ' + idx.length + ' na mochila</small></span></div>';
    h += '<div class="it-lista">' + idx.map(function (i) { var x = D.itens[i];
      return '<div class="it-ck' + (x.ok ? ' ok' : '') + '" data-item="' + i + '"><button class="it-c" data-check="itens:' + i + '" aria-label="' + (x.ok ? 'Desmarcar' : 'Marcar') + ' ' + esc(x.t) + '"><span class="it-bola">' + (x.ok ? ic('check') : '') + '</span><span class="it-t">' + esc(x.t) + '</span>' +
        (itemEssencial(x) && !x.ok ? '<em>não esquece</em>' : '') + '</button><button class="it-x" data-del="itens:' + i + '" aria-label="Apagar ' + esc(x.t) + '">✕</button></div>'; }).join('') + '</div>';
    if (!idx.length) h += '<div class="vazio">Nada aqui ainda. Adicione abaixo.</div>';
    h += '<div class="add it-add"><input type="text" id="novo-itens" placeholder="Adicionar em ' + G[0] + '…" enterkeyhint="done"><button class="btn" data-add="itens" aria-label="Adicionar">+</button></div>';
    if (idx.length) h += '<p class="it-dica">Arraste um item pro lado para apagar.</p>';
    if (g === 'essenciais') h += naoPodeItens();
    return h;
  }
  T.itens = function () { if (itensGrupo && !ITENS_G[itensGrupo]) itensGrupo = null; return itensGrupo ? telaGrupoItens(itensGrupo) : visaoItens(); };
  function abrirGrupoItens(g) { itensGrupo = g || null; redesenhar(); window.scrollTo(0, 0); sincronizarHistorico(); }
  function trocarModoItens(k) {
    var m = ITENS_MODO[k]; if (!m) return;
    if (D.itensModo[k]) { delete D.itensModo[k]; D.itens = D.itens.filter(function (x) { return x.m !== k || x.ok; }); aviso('Tirei da lista o que era só pra ' + m[0].toLowerCase().replace('vou ', '')); }
    else { D.itensModo[k] = true; var n = 0; m[2].forEach(function (t) { if (!D.itens.some(function (x) { return semAcento(x.t) === semAcento(t); })) { D.itens.push({ t: t, ok: false, g: grupoItem(t), m: k }); n++; } });
      aviso(n ? '+' + n + (n === 1 ? ' item' : ' itens') + ' na lista' : 'Já estava tudo na lista'); }
    gravar(); redesenhar();
  }
  function apagarItem(i) {
    var x = D.itens[i]; if (!x) return; D.itens.splice(i, 1); gravar(); redesenhar(); desfazItem = { x: x, i: i };
    aviso('"' + x.t + '" apagado · toque pra desfazer'); var a = $('#aviso'); a.classList.add('com-acao');
    clearTimeout(tAviso); tAviso = setTimeout(function () { a.hidden = true; a.classList.remove('com-acao'); desfazItem = null; }, 5000);
  }
  // arrastar um item pro lado apaga (com "desfazer")
  (function () {
    var el = null, x0 = 0, y0 = 0, dx = 0, lado = null;
    document.addEventListener('touchstart', function (e) { el = e.target.closest('.it-ck'); if (!el) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; lado = null; }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!el) return; var mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
      if (lado === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) lado = Math.abs(mx) > Math.abs(my) * 1.3;
      if (!lado) return; dx = mx; el.style.transition = 'none'; el.style.transform = 'translateX(' + dx + 'px)'; el.style.opacity = Math.max(.25, 1 - Math.abs(dx) / 260);
    }, { passive: true });
    document.addEventListener('touchend', function () {
      if (!el) return; var a = el; el = null; if (!lado) return;
      if (Math.abs(dx) > 110) { a.style.transition = 'transform .18s,opacity .18s'; a.style.transform = 'translateX(' + (dx > 0 ? 120 : -120) + '%)'; a.style.opacity = 0; a.dataset.arrastou = '1'; setTimeout(function () { apagarItem(+a.dataset.item); }, 170); }
      else { a.style.transition = 'transform .2s,opacity .2s'; a.style.transform = ''; a.style.opacity = ''; if (Math.abs(dx) > 8) { a.dataset.arrastou = '1'; setTimeout(function () { delete a.dataset.arrastou; }, 350); } }
    });
  })();
  /* ---------- Meu rolê: fotos que guardam o lugar e a hora (tudo no celular, sem internet) ---------- */
  D.role = D.role || [];
  var FDB = null;
  function fotosDB(cb) {
    if (FDB) return cb(FDB); if (!window.indexedDB) return cb(null);
    var r = indexedDB.open('festoff-fotos', 1);
    r.onupgradeneeded = function () { r.result.createObjectStore('fotos'); };
    r.onsuccess = function () { FDB = r.result; cb(FDB); }; r.onerror = function () { cb(null); };
  }
  function fotoGuardar(id, dados, cb) { fotosDB(function (db) { if (!db) return cb && cb(false); var tx = db.transaction('fotos', 'readwrite'); tx.objectStore('fotos').put(dados, id); tx.oncomplete = function () { cb && cb(true); }; tx.onerror = function () { cb && cb(false); }; }); }
  function fotoLer(id, cb) { fotosDB(function (db) { if (!db) return cb(null); var q = db.transaction('fotos').objectStore('fotos').get(id); q.onsuccess = function () { cb(q.result || null); }; q.onerror = function () { cb(null); }; }); }
  function fotoApagar(id) { fotosDB(function (db) { if (db) db.transaction('fotos', 'readwrite').objectStore('fotos').delete(id); }); }
  var TAGS = { barraca: '⛺ Barraca', carro: '🚗 Carro', encontro: '📍 Encontro' };
  var roleTag = '';
  function reduzir(img, max, q, cb) {
    var w = img.width, h = img.height, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(cb, 'image/jpeg', q);
  }
  function novaFoto(file) {
    if (!file) return; var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      reduzir(img, 1600, .82, function (grande) { reduzir(img, 360, .72, function (mini) {
        URL.revokeObjectURL(url);
        var id = 'f' + novoId(), agora = Date.now(), reg = { id: id, t: agora, tag: roleTag || '' };
        var p = gps && agora - gps.t < 60000 ? gps : null; if (p) { reg.lat = p.lat; reg.lon = p.lon; }
        var perto = p ? palcoMaisPerto() : null; if (perto) { reg.palco = perto.id; var dj = tocandoEm(perto.id, new Date(agora)); if (dj) reg.dj = dj.nome; }
        fotoGuardar(id, { grande: grande, mini: mini }, function (ok) {
          if (!ok) return aviso('Não consegui guardar a foto (memória cheia?)');
          D.role.push(reg); gravar(); roleTag = ''; redesenhar(); aviso(reg.lat ? 'Foto guardada com o lugar ✓' : 'Foto guardada · procurando o GPS…');
          if (D.fotoEnvio === undefined) setTimeout(perguntarEnvio, 1200); else enviarFotosLogo();
          if (!reg.lat && navigator.geolocation) navigator.geolocation.getCurrentPosition(function (g) {
            gps = { lat: g.coords.latitude, lon: g.coords.longitude, prec: g.coords.accuracy, t: Date.now() };
            reg.lat = gps.lat; reg.lon = gps.lon; var pp = palcoMaisPerto(); if (pp) { reg.palco = pp.id; var d2 = tocandoEm(pp.id, new Date(reg.t)); if (d2) reg.dj = d2.nome; }
            gravar(); if (D.aba === 'videos') redesenhar();
          }, function () {}, { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 });
        });
      }); });
    };
    img.onerror = function () { URL.revokeObjectURL(url); aviso('Não consegui abrir essa foto'); };
    img.src = url;
  }
  // envio das fotos pro FestOff: só com autorização, quando o celular pegar internet (sem GPS, sem nome)
  // Boas-vindas na primeira vez: avisos → GPS → fotos → tutorial (cada pergunta só aparece uma vez)
  function perguntarGPS() {
    if (DEMO || D.gpsPerguntado || !navigator.geolocation || !$('#pagina').hidden || !$('#folha').hidden) return false;
    var pg = $('#pagina'); pg.className = 'pagina tela-aviso';
    pg.innerHTML = '<div class="aviso-tela"><img class="aviso-marca" src="icones/festa/bussola.png" alt=""><p class="aviso-rot">Mapa e bússola</p><h1>Libera sua localização?</h1>' +
      '<p class="aviso-txt">Com o GPS, o mapa mostra onde você está, a bússola te leva até o palco, a barraca ou os amigos, e você vê quanto falta até a festa.<br><br>Funciona sem internet, e a sua localização fica só no seu celular: o FestOff não envia para ninguém.</p>' +
      '<button class="btn largo" data-acao="gps-sim">Liberar localização</button><button class="btn largo contorno-escuro" data-acao="gps-nao">Agora não</button></div>';
    pg.hidden = false; return true;
  }
  // Uma tela só com as 3 permissões (avisos, localização, fotos), cada uma com chave para desligar
  // computador (mouse, sem toque): não pede nada ao abrir; o GPS dá pra ligar no mapa
  var ehComputador = !!(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches) && !(navigator.maxTouchPoints > 0) && !/Android|iP(hone|ad|od)/.test(navigator.userAgent);
  function precisaPedirDirecao() { return !!(ehIOS && window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function'); } // só o iPhone pergunta; no Android já vem liberado
  function pendentes() {
    var l = [];
    if (ehComputador) return l;
    if (!DEMO && U.id && !D.pushOk && !D.pushPerguntado && pushPossivel() && Notification.permission === 'default' && !(ehIOS && !instalado)) l.push(['push', 'sino', 'Avisos antes do festival', 'Horários, line-up e como chegar, direto no celular.']);
    if (!DEMO && !D.gpsPerguntado && navigator.geolocation) l.push(['gps', 'bussola', 'Sua localização', 'Para o mapa e a bússola. Fica só no seu celular.']);
    if (!DEMO && l.length && precisaPedirDirecao() && !D.dirPerguntado && !D.dirOk) l.push(['dir', 'caminho', 'Direção da bússola', 'Para a seta apontar para onde você está virado.']);
    return l;
  }
  function perguntarTudo() {
    var l = pendentes(); if (!l.length || !$('#pagina').hidden || !$('#folha').hidden) return false;
    var pg = $('#pagina'); pg.className = 'pagina tela-aviso';
    pg.innerHTML = '<div class="aviso-tela perm-tela"><img class="aviso-marca" src="icones/mandala-192.png" alt=""><p class="aviso-rot">Bem-vindo ao FestOff</p><h1>Pra funcionar direitinho</h1>' +
      '<p class="aviso-txt" style="margin-bottom:4px">O app vai pedir:</p><div class="perm-lista">' +
      l.map(function (x) { return '<div class="perm"><img src="icones/festa/' + x[1] + '.png" alt=""><span><b>' + x[2] + '</b><small>' + x[3] + '</small></span></div>'; }).join('') +
      '</div><button class="btn largo" data-acao="perm-sim">Permitir</button><button class="perm-depois" data-acao="perm-nao">Agora não</button></div>';
    pg.hidden = false; return true;
  }
  function permitirTudo() {
    var quer = {}; pendentes().forEach(function (x) { quer[x[0]] = true; });
    if (quer.push) D.pushPerguntado = true;
    if (quer.gps) D.gpsPerguntado = true;
    if (quer.dir) { D.dirPerguntado = true; ligarBussola(true); } // o iPhone só deixa pedir no toque: pede antes de tudo
    gravar(); fecharEspecial(); redesenhar();
    // pede na ordem: avisos (precisa ser no toque) → localização; o celular mostra um pedido de cada vez
    var p1 = quer.push ? ativarPush() : Promise.resolve();
    (p1 || Promise.resolve()).catch(function () {}).then(function () {
      if (!quer.gps) return proximaPergunta(600);
      navigator.geolocation.getCurrentPosition(function (g) { gps = { lat: g.coords.latitude, lon: g.coords.longitude, prec: g.coords.accuracy, t: Date.now() }; D.gpsLigado = true; gravar(); proximaPergunta(900); },
        function () { aviso('Sem localização por enquanto: dá pra liberar depois no mapa'); proximaPergunta(1500); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 });
    });
  }
  function proximaPergunta(espera) {
    setTimeout(function () {
      if (!$('#pagina').hidden) return;
      if (perguntarTudo()) return;
      if (/[?&]pesquisa=1/.test(location.search)) { mostrarPesquisa(true); } else if (!D.tourVisto) perguntarTour(); else if (avisosNovos().length) mostrarAvisos(); else if (pesquisaHora()) mostrarPesquisa();
    }, espera || 300);
  }
  function perguntarEnvio(boasVindas) {
    if (D.fotoEnvio !== undefined || !$('#pagina').hidden || (boasVindas && DEMO)) return false;
    clearTimeout(tAviso); $('#aviso').hidden = true;
    var pg = $('#pagina'); pg.className = 'pagina tela-aviso';
    pg.innerHTML = '<div class="aviso-tela"><img class="aviso-marca" src="icones/mandala-192.png" alt=""><p class="aviso-rot">Meu rolê</p><h1>Manda suas fotos pro FestOff?</h1>' +
      '<p class="aviso-txt">Quando o seu celular pegar internet, as fotos que você tirar no Meu rolê vão sozinhas para o FestOff, com o dia, a hora e o palco. Sem o seu nome e sem a sua localização. A gente pode repostar no @festoff.app e usar na divulgação.<br><br>Dá para desligar quando quiser, aqui no Meu rolê.</p>' +
      '<button class="btn largo" data-acao="envio-sim">Pode mandar</button><button class="btn largo contorno-escuro" data-acao="envio-nao">Não mandar</button></div>';
    pg.hidden = false; return true;
  }
  var enviando = false, envioTimer = null;
  function enviarFotosLogo() { clearTimeout(envioTimer); envioTimer = setTimeout(enviarFotos, 4000); }
  function enviarFotos() {
    if (DEMO || !U.id || !window.fetch || navigator.onLine === false || enviando) return;
    var a = aparelho(); if (!a) return;
    var apagar = (D.fotoApagarPend || [])[0];
    if (apagar) { enviando = true; fetch(RELATORIO + '/foto-apagar?f=' + encodeURIComponent(U.id) + '&a=' + a + '&id=' + apagar, { method: 'POST' }).then(function (r) { enviando = false; if (r.ok) { D.fotoApagarPend.shift(); gravar(); enviarFotos(); } }).catch(function () { enviando = false; }); return; }
    if (!D.fotoEnvio) return;
    var r = D.role.filter(function (x) { return !x.env; })[0]; if (!r) return;
    enviando = true;
    fotoLer(r.id, function (f) {
      if (!f || !f.grande || !f.mini) { r.env = 'sem'; gravar(); enviando = false; return enviarFotos(); }
      var cab = new Uint8Array(4); new DataView(cab.buffer).setUint32(0, f.mini.size);
      var pl = r.palco ? palco(r.palco) : null, q = '?f=' + encodeURIComponent(U.id) + '&a=' + a + '&id=' + r.id + '&t=' + r.t + '&tag=' + (r.tag || '') + '&palco=' + encodeURIComponent(pl && pl.nome || '') + '&dj=' + encodeURIComponent(r.dj || '');
      fetch(RELATORIO + '/foto' + q, { method: 'POST', body: new Blob([cab, f.mini, f.grande], { type: 'application/octet-stream' }) }).then(function (res) {
        enviando = false; if (res.ok) r.env = true; else if (res.status === 507 || res.status === 400 || res.status === 413) r.env = 'nao'; else return;
        gravar(); if (D.aba === 'videos' && $('#pagina').hidden) redesenhar(); enviarFotos();
      }).catch(function () { enviando = false; });
    });
  }
  function tirarFoto(tag) {
    roleTag = tag || ''; var inp = $('#role-cam');
    if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment'); inp.id = 'role-cam'; inp.hidden = true; document.body.appendChild(inp);
      inp.addEventListener('change', function () { novaFoto(inp.files[0]); inp.value = ''; }); }
    if (navigator.geolocation && !(gps && Date.now() - gps.t < 60000)) navigator.geolocation.getCurrentPosition(function (g) { gps = { lat: g.coords.latitude, lon: g.coords.longitude, prec: g.coords.accuracy, t: Date.now() }; }, function () {}, { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 });
    inp.click();
  }
  function encherMinis() {
    [].forEach.call(document.querySelectorAll('[data-mini]'), function (el) { fotoLer(el.dataset.mini, function (f) { if (f && f.mini) el.style.backgroundImage = 'url(' + URL.createObjectURL(f.mini) + ')'; }); });
  }
  function rotuloFoto(r) { var q = new Date(r.t); return r.tag ? TAGS[r.tag] : hhmm(q) + (r.palco ? ' · ' + esc(palco(r.palco).nome.split(' ')[0]) : ''); }
  T.videos = function () {
    var h = '<div class="topo"><div><h1 class="ola" style="font-size:26px">Meu rolê</h1><p class="sub" style="margin:0">Fotos que guardam o lugar e a hora · tudo no celular, sem internet</p></div></div>';
    h += '<button class="btn largo laranja" data-acao="role-foto" style="height:58px;font-size:16px;margin:4px 0 10px">📷 Tirar foto do momento</button>';
    h += '<div class="role-tags">' + Object.keys(TAGS).map(function (k) { return '<button class="chip" data-role-tag="' + k + '">' + TAGS[k] + '</button>'; }).join('') + '</div>';
    if (D.fotoEnvio !== undefined) { var nEnv = D.role.filter(function (x) { return x.env === true; }).length, nFalta = D.role.filter(function (x) { return !x.env; }).length;
      h += '<button class="role-envio" data-acao="envio-mudar"><span>' + (D.fotoEnvio ? (nFalta ? '⏳ ' + nFalta + (nFalta > 1 ? ' fotos esperando' : ' foto esperando') + ' internet para ir pro FestOff' : '✓ Suas fotos vão pro FestOff' + (nEnv ? ' · ' + nEnv + ' enviada' + (nEnv > 1 ? 's' : '') : '')) : 'Envio de fotos pro FestOff desligado') + '</span><u>' + (D.fotoEnvio ? 'Desligar' : 'Ligar') + '</u></button>'; }
    h += '<button class="role-insta" data-acao="role-insta"><img src="icones/festa/sino.png" alt=""><span><b>Posta e marca o @festoff.app</b><small>Mostrou o app no story? Marca a gente que a gente reposta.</small></span></button>';
    if (!D.role.length) h += '<div class="secao"><h2>Suas fotos aparecem aqui</h2><span class="cinza" style="font-size:12px">toque para tirar</span></div><div class="grade-f exemplo">' +
      [['palco-main', '', 'Palco'], ['arte-3', 'barraca', TAGS.barraca], ['palco-303', '', 'Set favorito'], ['arte-5', 'encontro', TAGS.encontro], ['palco-beach', 'carro', TAGS.carro], ['arte-8', '', 'Pôr do sol']].map(function (e) {
        return '<button class="foto-r" ' + (e[1] ? 'data-role-tag="' + e[1] + '"' : 'data-acao="role-foto"') + ' style="background-image:url(artes/' + e[0] + '.jpg)"><i>' + e[2] + '</i></button>'; }).join('') + '</div>';
    else {
      var dias = {}; D.role.slice().reverse().forEach(function (r) { var k = isoDia(new Date(r.t)); (dias[k] = dias[k] || []).push(r); });
      Object.keys(dias).sort().reverse().forEach(function (k) {
        var dc = diaCurto(k); h += '<div class="secao"><h2>' + dc.charAt(0).toUpperCase() + dc.slice(1) + '</h2><span class="cinza" style="font-size:12px">' + dias[k].length + (dias[k].length > 1 ? ' fotos' : ' foto') + '</span></div><div class="grade-f">' +
          dias[k].map(function (r) { return '<button class="foto-r" data-foto="' + r.id + '" data-mini="' + r.id + '"><i>' + rotuloFoto(r) + '</i></button>'; }).join('') + '</div>';
      });
    }
    h += '<button class="role-retro" data-acao="retrospectiva"><span><b>Sua retrospectiva</b><small>Um card pro story com o seu festival</small></span><em>✨</em></button>';
    setTimeout(encherMinis, 0);
    return h;
  };
  function folhaFoto(id) {
    var r = D.role.filter(function (x) { return x.id === id; })[0]; if (!r) return; var q = new Date(r.t), dc = diaCurto(isoDia(q));
    var dist = gps && r.lat ? distGeo(gps, r) : null; fecharFolha();
    var pg = $('#pagina'); pg.className = 'pagina tela-foto';
    pg.innerHTML = '<div class="foto-topo" id="foto-g"><button class="redondo voltar" data-acao="fechar-especial" aria-label="Voltar">' + ic('voltar') + '</button></div><div class="foto-corpo">' +
      '<h2>' + dc.charAt(0).toUpperCase() + dc.slice(1) + ' · ' + hhmm(q) + '</h2>' +
      '<p class="cinza">' + (r.tag ? TAGS[r.tag] + (r.palco ? ' · ' : '') : '') + (r.palco ? esc(palco(r.palco).nome) + (r.dj ? ' · tocando: ' + esc(r.dj) : '') : (r.tag ? '' : (r.lat ? 'Lugar guardado' : 'Sem GPS nessa foto'))) + '</p>' +
      (r.lat ? '<button class="btn largo laranja" data-acao="bussola" data-destino="f:' + r.id + '">' + ic('seta') + 'Bússola até aqui' + (dist !== null ? ' · ' + (dist < 1000 ? Math.round(dist / 5) * 5 + ' m' : (dist / 1000).toFixed(1) + ' km') : '') + '</button>' +
        '<button class="btn largo branco" data-ver-foto="' + r.id + '">Ver no mapa</button>' : '') +
      '<button class="btn largo contorno" data-apagar-foto="' + r.id + '">Apagar foto</button></div>';
    pg.hidden = false; pg.scrollTop = 0;
    fotoLer(id, function (f) { var el = $('#foto-g'); if (f && f.grande && el) el.style.backgroundImage = 'url(' + URL.createObjectURL(f.grande) + ')'; });
  }
  // retrospectiva: imagem 1080×1920 para o story, com as cores e o nome do FestOff
  function retrospectiva() {
    aviso('Montando a sua retrospectiva…');
    var W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
    g.fillStyle = '#0E0B1C'; g.fillRect(0, 0, W, H);
    var cg = g.createConicGradient ? g.createConicGradient(-67.5 * Math.PI / 180, W * .5, H * .52) : null;
    if (cg) { ['#C13CFF', '#7B5CFF', '#00C2A8', '#FFB703', '#FF5E3A', '#C13CFF', '#7B5CFF', '#00C2A8', '#FFB703', '#FF5E3A', '#C13CFF'].forEach(function (c2, k, a) { cg.addColorStop(k / (a.length - 1), c2); });
      g.save(); try { g.filter = 'blur(120px)'; } catch (e) {} g.globalAlpha = .5; g.fillStyle = cg; g.fillRect(-200, -200, W + 400, H + 400); g.restore(); }
    var vel = g.createLinearGradient(0, 0, W, H); vel.addColorStop(0, 'rgba(14,11,28,.15)'); vel.addColorStop(1, 'rgba(14,11,28,.35)'); g.fillStyle = vel; g.fillRect(0, 0, W, H);
    var dias = Object.keys(D.uso || {}).filter(function (k) { return U.dias.indexOf(k) >= 0; }).length || new Set(D.role.map(function (r) { return isoDia(new Date(r.t)); })).size || 1;
    var sets = Object.keys(D.meus).length, fotos = D.role.length;
    var fim = function (logo, nome, minis) {
      g.drawImage(logo, W / 2 - 110, 150, 220, 220);
      g.fillStyle = 'rgba(255,255,255,.8)'; g.textAlign = 'center'; g.font = '600 38px Poppins, sans-serif'; g.fillText('M E U   R O L Ê   N O', W / 2, 460);
      g.fillStyle = '#fff'; g.font = '800 120px Poppins, sans-serif'; g.fillText('Festival', W / 2, 590);
      [[dias, 'dias'], [sets, 'sets'], [fotos, 'fotos']].forEach(function (n, k) { var x = 110 + k * 300; g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(x, 660, 260, 220, 40); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#fff'; g.font = '800 96px Poppins, sans-serif'; g.fillText(String(n[0]), x + 130, 790); g.font = '500 36px Poppins, sans-serif'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(n[1], x + 130, 845); });
      minis.slice(0, 4).forEach(function (im, k) { var s = 380, x = 150 + (k % 2) * 400, y = 930 + Math.floor(k / 2) * 400; g.save(); g.beginPath(); g.roundRect(x, y, s, s, 44); g.clip(); var sc = Math.max(s / im.width, s / im.height); g.drawImage(im, x + (s - im.width * sc) / 2, y + (s - im.height * sc) / 2, im.width * sc, im.height * sc); g.restore(); });
      var ny = minis.length > 2 ? 1835 : minis.length ? 1435 : 1050; g.drawImage(nome, W / 2 - 230, ny - 120, 460, 115); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '500 40px Poppins, sans-serif'; g.fillText('festoff.com.br', W / 2, ny + 40);
      c.toBlob(function (b) {
        var arq = new File([b], 'meu-role-festoff.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [arq] })) navigator.share({ files: [arq], title: 'Meu rolê · FestOff' }).catch(function () {});
        else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'meu-role-festoff.png'; document.body.appendChild(a); a.click(); a.remove(); aviso('Imagem salva'); }
      }, 'image/png');
    };
    var carregar = function (src, cb) { var im = new Image(); im.onload = function () { cb(im); }; im.onerror = function () { cb(null); }; im.src = src; };
    carregar('icones/mandala-transparente-512.png', function (logo) { carregar('icones/nome-gradiente.png', function (nome) {
      var ids = D.role.slice().reverse().slice(0, 4).map(function (r) { return r.id; }), minis = [], n = 0;
      if (!ids.length) return fim(logo, nome, []);
      ids.forEach(function (id) { fotoLer(id, function (f) { if (f && f.grande) carregar(URL.createObjectURL(f.grande), function (im) { if (im) minis.push(im); if (++n === ids.length) fim(logo, nome, minis); }); else if (++n === ids.length) fim(logo, nome, minis); }); });
    }); });
  }


  // Cálculo do nascer/pôr do sol (algoritmo da NOAA). Retorna instantes (Date) absolutos.
  function solDoDia(ano, mes, dia, lat, lon) {
    var rad = Math.PI / 180, z = 90.833;
    function calc(nascer) {
      var N1 = Math.floor(275 * mes / 9), N2 = Math.floor((mes + 9) / 12), N3 = (1 + Math.floor((ano - 4 * Math.floor(ano / 4) + 2) / 3)), N = N1 - (N2 * N3) + dia - 30;
      var lngH = lon / 15, t = N + ((nascer ? 6 : 18) - lngH) / 24;
      var M = (0.9856 * t) - 3.289;
      var L = M + (1.916 * Math.sin(M * rad)) + (0.020 * Math.sin(2 * M * rad)) + 282.634; L = (L + 360) % 360;
      var RA = Math.atan(0.91764 * Math.tan(L * rad)) / rad; RA = (RA + 360) % 360;
      RA = RA + (Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90); RA = RA / 15;
      var sinDec = 0.39782 * Math.sin(L * rad), cosDec = Math.cos(Math.asin(sinDec));
      var cosH = (Math.cos(z * rad) - (sinDec * Math.sin(lat * rad))) / (cosDec * Math.cos(lat * rad));
      if (cosH > 1 || cosH < -1) return null;
      var H = nascer ? 360 - Math.acos(cosH) / rad : Math.acos(cosH) / rad; H = H / 15;
      var T = H + RA - (0.06571 * t) - 6.622, UT = ((T - lngH) % 24 + 24) % 24;
      var d = new Date(Date.UTC(ano, mes - 1, dia, 0, 0, 0)); return new Date(d.getTime() + UT * 3600000);
    }
    return { nascer: calc(true), por: calc(false) };
  }

  var LAT = U.coords ? U.coords.lat : -13.714, LON = U.coords ? U.coords.lon : -38.993; // Pratigi (coordenadas do site oficial)
  function solDe(isoD) { var p = isoD.split('-'); return solDoDia(+p[0], +p[1], +p[2], LAT, LON); }
  function diaSeguinte(isoD) { var d = data(isoD, '12:00'); d.setDate(d.getDate() + 1); return isoDia(d); }

  /* ---------- guia rápido (sem internet) ---------- */
  function abrirGuia(sec) {
    sec = sec == null ? 0 : +sec;
    var pg = $('#pagina'); pg.classList.add('tela-guia');
    pg.innerHTML = '<div class="capa" style="height:30vh;min-height:200px"><img src="' + U.fotos[1] + '" alt=""><button class="redondo voltar" data-acao="fechar-especial" aria-label="Voltar">' + ic('voltar') + '</button></div><div class="corpo-pag">' +
      '<h1>Guia rápido</h1><p class="sobre">' + (U.naoOficial ? '<b>Guia não oficial, feito pelo FestOff.</b> Informações públicas do site do festival' : 'Informações oficiais do festival') + ', guardadas no celular para ler sem sinal.</p>' +
      (U.guia || []).map(function (g, i) {
        return '<details class="guia" id="guia-' + i + '"' + (i === sec ? ' open' : '') + '><summary>' + esc(g.titulo) + '</summary><ul>' + g.itens.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></details>';
      }).join('') + '<p class="cinza" style="font-size:11px">Fonte: universoparalello.org (guia da edição). Confira mudanças no Info Point.</p><p class="cinza" style="font-size:11px">Privacidade: o FestOff conta de forma anônima quantas pessoas usam cada parte do app (sem nome, telefone ou localização), para melhorar o app e mostrar ao festival.</p></div>';
    pg.hidden = false; pg.scrollTop = 0;
    if (sec > 0) { var alvo = $('#guia-' + sec); if (alvo) setTimeout(function () { alvo.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); }
  }

  /* ---------- sons suaves (feitos no próprio app, sem arquivo): toque, passo do tour, fim, estrela ---------- */
  var SOM = { ctx: null, ult: 0 };
  function somCtx() { if (!SOM.ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; SOM.ctx = new A(); } if (SOM.ctx.state === 'suspended') SOM.ctx.resume(); return SOM.ctx; }
  function nota(f, dur, vol, depois) {
    var c = somCtx(); if (!c) return; var t = c.currentTime + (depois || 0) + .005;
    var o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 3500; o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(lp); lp.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .03);
  }
  // som de aviso do FestOff (na hora do DJ começar): sino suave em 4 notas subindo (mi, sol, si, mi), com um grave de fundo e um eco leve
  function somAviso(c, t0, saida) {
    var eco = c.createDelay(); eco.delayTime.value = .19; var fb = c.createGain(); fb.gain.value = .28; var ef = c.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 2200;
    eco.connect(fb); fb.connect(ef); ef.connect(eco); var ev = c.createGain(); ev.gain.value = .35; ef.connect(ev); ev.connect(saida);
    function sino(f, t, dur, vol) {
      [[1, 1], [2.01, .32], [3.02, .12]].forEach(function (p) {
        var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f * p[0];
        var d = dur / (p[0] * .9);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * p[1], t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(g); g.connect(saida); g.connect(eco); o.start(t); o.stop(t + d + .05);
      });
    }
    // grave suave de fundo
    var o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; o.type = 'triangle'; o.frequency.value = 164.8;
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.05, t0 + .08); g.gain.exponentialRampToValueAtTime(.0001, t0 + 1.3);
    o.connect(lp); lp.connect(g); g.connect(saida); o.start(t0); o.stop(t0 + 1.4);
    sino(659.3, t0, .55, .07); sino(784, t0 + .11, .55, .07); sino(987.8, t0 + .22, .6, .07); sino(1318.5, t0 + .36, 1.1, .08);
  }
  function som(tipo) {
    if (D.semSom) return;
    try {
      if (tipo === 'toque') nota(698, .12, .045);
      else if (tipo === 'passo') nota(523, .26, .06);
      else if (tipo === 'fim') { nota(523, .18, .055); nota(784, .45, .055, .16); }
      else if (tipo === 'estrela') { nota(659, .09, .045); nota(880, .2, .045, .08); }
      else if (tipo === 'aviso') { var c = somCtx(); if (c) somAviso(c, c.currentTime + .02, c.destination); }
    } catch (e) {}
  }
  document.addEventListener('touchstart', function liga() { try { somCtx(); } catch (e) {} document.removeEventListener('touchstart', liga); }, { passive: true });
  // só no clique de verdade (arrastar a tela não conta como clique, então não faz som)
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('button, a, .slide[data-acao]'); if (!t || ev.target.closest('#tour')) return;
    var agora = Date.now(); if (agora - SOM.ult < 80) return; SOM.ult = agora;
    som(t.dataset.marcar ? 'estrela' : 'toque');
  }, true);

  /* ---------- tour guiado: tela escurece, acende uma parte, explica e passa sozinho ---------- */
  var TOUR = [
    { alvo: null, aba: 'inicio', t: 'Bem-vindo ao FestOff!', x: 'Rapidinho eu te mostro como o app funciona. Ele foi feito para funcionar <b>sem internet</b> lá dentro.' },
    { alvo: '#heroi', aba: 'inicio', t: 'Guia e avisos', x: 'Deslize para o lado: o guia do festival, como chegar e os avisos da organização.' },
    { alvo: '.abas [data-aba="prog"]', aba: 'prog', t: 'Meu dia', x: 'Toque na <b>⭐</b> dos DJs que quer ver. Aqui aparece a sua programação, e o app avisa se dois shows batem.' },
    { alvo: '.abas [data-aba="mapa"]', aba: 'prog', t: 'Mapa', x: 'O <b>GPS funciona sem internet</b>. Veja os palcos, marque o seu camping e use a bússola.' },
    { alvo: '.abas [data-aba="amigos"]', aba: 'amigos', t: 'Amigos', x: 'Mande a sua posição por <b>SMS</b> e combine o ponto de encontro. A bússola te leva até eles.' },
    { alvo: '.abas [data-aba="gastos"]', aba: 'gastos', t: 'Gastos', x: 'Anote o que comprou e veja <b>quanto sobrou na pulseira</b>.' },
    { alvo: '.abas [data-aba="itens"]', aba: 'itens', t: 'Itens', x: 'A lista do que levar: <b>marque enquanto arruma a mochila</b>.' },
    { alvo: '.abas [data-aba="videos"]', aba: 'videos', t: 'Meu rolê', x: 'Tire foto da <b>barraca, do carro ou do ponto de encontro</b>: ela guarda o lugar, e a bússola te leva de volta. No fim, sua retrospectiva pro story.' },
    { alvo: null, aba: 'inicio', t: 'Tudo pronto!', x: 'Antes de viajar, <b>abra o app uma vez com internet</b>. Depois é só curtir. Bora pro rolê!', fim: true }];
  var tour = { i: 0, t: null };
  var TEMPO_TOUR = 6000;
  // antes do tour: pergunta se a pessoa quer (tem gente que prefere explorar primeiro)
  function perguntarTour() {
    fecharEspecial(); fecharFolha();
    var el = $('#tour'); if (!el) { el = document.createElement('div'); el.id = 'tour'; document.body.appendChild(el); }
    el.hidden = false;
    el.innerHTML = '<div class="tour-luz tour-sem"></div><div class="tour-balao tour-pergunta" style="top:50%;transform:translateY(-50%)"><img src="icones/mandala-192.png" alt=""><b>Quer um tour rapidinho?</b><p>Leva 1 minuto: eu te mostro onde fica cada coisa do app.</p>' +
      '<div class="tour-bt"><button class="tour-pular" data-tour="nao-tour">Agora não, quero explorar</button><button class="btn" data-tour="sim-tour">Sim, me mostra</button></div></div>';
  }
  // disse "agora não": mostra onde fica o tutorial para quando quiser
  function mostrarOndeTour() {
    D.tourVisto = true; D.aba = 'inicio'; gravar(); redesenhar();
    var el = $('#tour'), alvo = document.querySelector('[data-acao="tutorial"].cartao-guia') || document.querySelector('[data-acao="guia"].redondo');
    if (!alvo) { el.hidden = true; el.innerHTML = ''; return; }
    alvo.scrollIntoView({ block: 'center' });
    setTimeout(function () {
      var r = alvo.getBoundingClientRect(), m = 8, embaixo = r.top < innerHeight / 2;
      el.innerHTML = '<div class="tour-luz" style="left:' + (r.left - m) + 'px;top:' + (r.top - m) + 'px;width:' + (r.width + 2 * m) + 'px;height:' + (r.height + 2 * m) + 'px"></div>' +
        '<div class="tour-balao" style="' + (embaixo ? 'top:' + (r.bottom + m + 14) : 'bottom:' + (innerHeight - r.top + m + 14)) + 'px"><b>O tutorial fica aqui</b><p>Quando quiser, é só tocar em <b>Como usar o FestOff</b>.</p><div class="tour-bt"><span></span><button class="btn" data-tour="ok-onde">Entendi</button></div></div>';
    }, 350);
  }
  function abrirTour() {
    fecharEspecial(); fecharFolha(); tour.i = 0; tour.hist = [];
    var el = $('#tour'); if (!el) { el = document.createElement('div'); el.id = 'tour'; document.body.appendChild(el); }
    el.hidden = false; passoTour();
  }
  function passoTour() {
    clearTimeout(tour.t); var p = TOUR[tour.i], el = $('#tour'); if (!p || !el) return fimTour();
    // festival que não tem essa aba/parte: pula o passo (o tour serve pra qualquer festival)
    if (p.alvo && p.aba && !document.querySelector('.abas [data-aba="' + p.aba + '"]') && /abas/.test(p.alvo)) { tour.i++; return passoTour(); }
    if (p.aba && D.aba !== p.aba) { D.aba = p.aba; modo = null; redesenhar(); window.scrollTo(0, 0); }
    if (tour.i > 0) som('passo'); tour.hist = tour.hist || []; if (tour.hist[tour.hist.length - 1] !== tour.i) tour.hist.push(tour.i); tour.voltando = false;
    var alvo = p.alvo ? document.querySelector(p.alvo) : null, r = alvo ? alvo.getBoundingClientRect() : null, m = 8;
    if (p.alvo && !alvo) { tour.i++; return passoTour(); }
    var luz = r ? '<div class="tour-luz" style="left:' + (r.left - m) + 'px;top:' + (r.top - m) + 'px;width:' + (r.width + 2 * m) + 'px;height:' + (r.height + 2 * m) + 'px"></div>' : '<div class="tour-luz tour-sem"></div>';
    var embaixo = r && r.top < innerHeight / 2, pos = !r ? 'top:50%;transform:translateY(-50%)' : embaixo ? 'top:' + (r.bottom + m + 14) + 'px' : 'bottom:' + (innerHeight - r.top + m + 14) + 'px';
    // tela larga: o balão fica perto do que está aceso (ao lado, se couber), e não solto no meio
    if (r && innerWidth >= 1000) {
      var bw = 420, bh = 210, xx, yy;
      if (r.right + m + 20 + bw < innerWidth - 16) { xx = r.right + m + 20; yy = Math.max(16, Math.min(r.top + r.height / 2 - bh / 2, innerHeight - bh - 16)); }
      else { xx = Math.max(16, Math.min(r.left + r.width / 2 - bw / 2, innerWidth - bw - 16)); yy = embaixo ? r.bottom + m + 14 : Math.max(16, r.top - m - 14 - bh); }
      pos = 'left:' + Math.round(xx) + 'px;right:auto;top:' + Math.round(yy) + 'px;width:' + bw + 'px;margin:0';
    }
    el.innerHTML = luz + '<div class="tour-balao" style="' + pos + '"><div class="tour-pontos">' + TOUR.map(function (x, k) { return '<i' + (k === tour.i ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
      '<small>' + (tour.i + 1) + ' de ' + TOUR.length + '</small><b>' + p.t + '</b><p>' + p.x + '</p>' +
      '<div class="tour-bt">' + (p.fim ? '<button class="tour-pular" data-tour="voltar">Voltar</button><button class="btn largo" data-tour="fim">Começar</button>' : (tour.i > 0 ? '<button class="tour-pular" data-tour="voltar">Voltar</button>' : '') + '<button class="tour-pular" data-tour="pular">Pular</button><button class="btn" data-tour="prox">Próximo</button>') + '</div></div>';
    // sem tempo: a pessoa passa no tempo dela (Próximo) ou pula
  }
  function fimTour() { clearTimeout(tour.t); var el = $('#tour'); if (el) { el.hidden = true; el.innerHTML = ''; } D.tourVisto = true; D.aba = 'inicio'; gravar(); redesenhar(); window.scrollTo(0, 0); }
  document.addEventListener('click', function (ev) {
    var el = $('#tour'); if (!el || el.hidden || !el.contains(ev.target)) return; ev.preventDefault(); ev.stopPropagation();
    var b = ev.target.closest('[data-tour]'), a = b && b.dataset.tour;
    if (a === 'fim') som('fim');
    if (a === 'sim-tour') return abrirTour();
    if (a === 'nao-tour') return mostrarOndeTour();
    if (a === 'ok-onde') { el.hidden = true; el.innerHTML = ''; return; }
    if (a === 'pular' || a === 'fim') return fimTour();
    if (a === 'voltar') { tour.hist = tour.hist || []; tour.hist.pop(); var ant = tour.hist.pop(); if (ant !== undefined) { tour.i = ant; tour.voltando = true; passoTour(); } return; }
    if (a === 'prox') { tour.i++; passoTour(); } // só o botão Próximo avança (toque sem querer não pula o passo)
  }, true);
  window.addEventListener('resize', function () { var el = $('#tour'); if (el && !el.hidden) passoTour(); });

  /* ---------- tutorial: como usar o app ---------- */
  function abrirTutorial() {
    var P = [
      ['sem-sinal', 'Antes de ir', 'Abra o app <b>uma vez com internet</b>. Tudo fica salvo no celular e funciona sem sinal lá dentro.', ''],
      ['sino', 'Avisos', 'Ative os avisos para receber as novidades do festival <b>antes de viajar</b>.', 'data-acao="ativar-push"'],
      ['line-up', 'Meu dia', 'Toque na <b>⭐</b> dos DJs que quer ver. Em <b>Meu dia</b> aparece a sua programação e o app avisa se dois shows batem.', 'data-aba-ir="prog"'],
      ['mapa', 'Mapa', 'O <b>GPS funciona sem internet</b>. Veja onde fica cada palco e marque o seu camping.', 'data-aba-ir="mapa"'],
      ['bussola', 'Bússola', 'Escolha um palco, o camping ou um amigo e <b>a seta te leva até lá</b>.', 'data-acao="bussola"'],
      ['amigos', 'Amigos', 'Mande a sua posição por <b>SMS</b> (só precisa de sinal de celular) e combine o ponto de encontro.', 'data-aba-ir="amigos"'],
      ['pulseira', 'Gastos', 'Anote o que comprou e veja <b>quanto sobrou na pulseira</b>.', 'data-aba-ir="gastos"'],
      ['o-que-levar', 'Itens', 'A lista do que levar: <b>marque enquanto arruma a mochila</b>.', 'data-aba-ir="itens"'],
      ['palcos', 'Meu rolê', 'Foto da <b>barraca, do carro ou do encontro</b>: a bússola te leva de volta.', 'data-aba-ir="videos"']];
    var pg = $('#pagina'); pg.className = 'pagina tela-guia';
    pg.innerHTML = '<div class="corpo-pag" style="margin-top:0;padding-top:calc(18px + var(--seg-t))"><button class="redondo" data-acao="fechar-especial" aria-label="Voltar" style="margin-bottom:12px">' + ic('voltar') + '</button>' +
      '<h1>Como usar o FestOff</h1><p class="sobre">Toque em cada parte para ir até ela.</p><div class="tuto">' +
      P.map(function (x, k) { return '<button class="tuto-passo" ' + x[3] + '><img src="icones/festa/' + x[0] + '.png" alt=""><span><small>' + (k + 1) + ' · ' + x[1] + '</small>' + x[2] + '</span></button>'; }).join('') + '</div></div>';
    pg.hidden = false; pg.scrollTop = 0;
  }

  /* ---------- gastos (cashless) ---------- */
  var CATS = [['comida', 'Comida'], ['bebida', 'Bebida'], ['agua', 'Água'], ['outros', 'Outros']];
  function milhar(t) { return t.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function reais(v) { var n = (Math.round(Math.abs(v) * 100) / 100).toFixed(2).split('.'); return (v < 0 ? '−' : '') + 'R$ ' + milhar(n[0]) + ',' + n[1]; }
  function numero(t) { t = String(t || '').replace(/[^\d,.]/g, ''); if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.'); var n = parseFloat(t); return isNaN(n) ? 0 : n; }
  // ícone e preços comuns de cada tipo (só sugestão: a pessoa pode digitar qualquer valor)
  var CAT_IC = { comida: '🍔', bebida: '🍺', agua: '💧', outros: '🛍️' };
  var CAT_SUG = { bebida: [['Cerveja', 18], ['Drink', 35], ['Energético', 22]], comida: [['Lanche', 30], ['Açaí', 25], ['Pastel', 15]], agua: [['Água', 6], ['Água de coco', 10], ['Isotônico', 12]], outros: [['Cigarro', 15], ['Lojinha', 50], ['Outro', 20]] };
  var CAT_COISA = { bebida: ['bebida', 'bebidas', 18], comida: ['lanche', 'lanches', 30], agua: ['água', 'águas', 6] };
  function catNome(k) { var c = CATS.filter(function (x) { return x[0] === k; })[0]; return c ? c[1] : 'Outros'; }
  function totalCat(k) { return D.gastos.filter(function (g) { return g.cat === k; }).reduce(function (a, g) { return a + g.v; }, 0); }
  function precoMedio(k) { var l = D.gastos.filter(function (g) { return g.cat === k && !g.patro; }).slice(-8); return l.length >= 2 ? l.reduce(function (a, g) { return a + g.v; }, 0) / l.length : CAT_COISA[k][2]; }
  function rs(v) { return 'R$ ' + (Math.round(v) === Math.round(v * 100) / 100 ? String(Math.round(v)) : (Math.round(v * 100) / 100).toFixed(2).replace('.', ',')); }
  T.gastos = function () {
    var P = contaPulseira(), saldo = P.saldo, gasto = D.gastos.reduce(function (a, g) { return a + g.v; }, 0), temSaldo = P.tem, pct = temSaldo && P.base > 0 ? Math.max(0, Math.min(1, saldo / P.base)) : 0;
    var conta = (P.marco ? 'conferido ' + diaCurto(isoDia(new Date(P.marco.t))) + ' ' + hhmm(new Date(P.marco.t)) + ' · ' : '') + (P.carregado ? 'carregou ' + reais(P.carregado) + ' · ' : '') + (P.taxa ? 'taxa ' + reais(P.taxa) + ' · ' : '') + 'gastou ' + reais(P.gasto);
    var h = '<div class="topo"><div><h1 class="ola" style="font-size:26px">Gastos</h1><p class="sub" style="margin:0">Saldo da pulseira cashless · anotado por você</p></div></div>';
    // PULSEIRA: anel que esvazia conforme gasta
    var R = 50, C = 2 * Math.PI * R, cor = pct > .35 ? '#fff' : pct > .15 ? '#FFC861' : '#FF8FA0';
    h += '<div class="pul"><div class="pul-top"><div class="anel"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="' + R + '" class="anel-fundo"/><circle cx="60" cy="60" r="' + R + '" class="anel-cheio" style="stroke:' + cor + ';stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + (C * (1 - pct)).toFixed(1) + '"/></svg><b>' + (temSaldo ? Math.round(pct * 100) + '%<small>sobrando</small>' : '–<small>sem saldo</small>') + '</b></div>' +
      '<div class="pul-txt"><div class="k">' + (temSaldo ? 'Sobrou na pulseira' : 'Saldo da pulseira') + '</div><div class="v">' + (temSaldo ? reais(saldo) : 'R$ –') + '</div><div class="d">' + (temSaldo ? conta : 'Toque em "+ Carreguei" quando colocar crédito') + '</div></div></div>';
    if (temSaldo && saldo > 0) h += '<div class="da">' + ['bebida', 'comida', 'agua'].map(function (k) { var n = Math.floor(saldo / precoMedio(k)); return '<span><b>≈ ' + n + '</b>' + CAT_COISA[k][n === 1 ? 0 : 1] + '</span>'; }).join('') + '</div>';
    h += '<div class="pul-bts"><button class="f" data-acao="carga">+ Carreguei</button><button data-acao="meu-saldo">Meu saldo é…</button></div></div>';
    var prods = []; patros().forEach(function (p) { (p.produtos || []).forEach(function (q, i) { prods.push([p, q, i]); }); });
    if (prods.length) {
      h += '<div class="patro-prods">' + prods.map(function (x) { var p = x[0], q = x[1]; contar('patroVisto', p.id);
        return '<button class="patro-prod" data-produto="' + esc(p.id) + ':' + x[2] + '" style="--cor:' + (p.cor || '#C13CFF') + '"><span class="patro-logo">' + patroSelo(p) + '</span><span class="pp-txt"><small>' + esc(p.nome) + '</small><b>' + esc(q.nome) + '</b>' + (q.oferta ? '<em>' + esc(q.oferta) + '</em>' : '') + '</span><span class="pp-valor">' + reais(q.valor) + '<i>toque para anotar</i></span></button>'; }).join('') + '</div>';
    }
    // ANOTAR: um toque na categoria abre o teclado
    h += '<div class="secao"><h2>Anotar gasto</h2><span class="cinza" style="font-size:12.5px">toque e pronto</span></div>';
    h += '<div class="cats-g">' + ['bebida', 'comida', 'agua', 'outros'].map(function (k) { return '<button class="cat-g" data-gcat="' + k + '"><i>' + CAT_IC[k] + '</i>' + catNome(k) + '<em>' + rs(totalCat(k)) + '</em></button>'; }).join('') + '</div>';
    var ult = D.gastos.length ? D.gastos[D.gastos.length - 1] : null;
    if (ult) h += '<div class="rep"><i>🔁</i><span><b>De novo: ' + esc(ult.desc || catNome(ult.cat)) + ' · ' + rs(ult.v) + '</b>a última, ' + (isoDia(new Date(ult.t)) === isoDia(new Date()) ? 'hoje' : diaCurto(isoDia(new Date(ult.t)))) + ' às ' + hhmm(new Date(ult.t)) + '</span><button class="btn" data-acao="repetir-gasto">+1</button></div>';
    if (D.gastos.length) {
      // por dia, mais novo primeiro
      var dias = {}; D.gastos.forEach(function (g) { var d = isoDia(new Date(g.t)); (dias[d] = dias[d] || []).push(g); });
      var hoje = isoDia(new Date());
      Object.keys(dias).sort().reverse().forEach(function (d) {
        var tot = dias[d].reduce(function (a, g) { return a + g.v; }, 0);
        h += '<div class="secao" id="gd-' + d + '" style="margin-top:18px"><h2 style="font-size:16px">' + (d === hoje ? 'Hoje' : diaCurto(d)) + '</h2><span class="cinza" style="font-size:13px">' + reais(tot) + ' · ' + dias[d].length + (dias[d].length === 1 ? ' gasto' : ' gastos') + '</span></div><div class="lista g-lista">' +
          dias[d].slice().reverse().map(function (g) {
            return '<div class="item"><i class="g-ic">' + CAT_IC[g.cat] + '</i><div class="corpo"><div class="nome">' + esc(g.desc || catNome(g.cat)) + '</div><div class="info">' + catNome(g.cat) + ' · ' + hhmm(new Date(g.t)) + '</div></div><b style="white-space:nowrap">' + reais(g.v) + '</b><button class="apagar" data-tirar-gasto="' + g.id + '" aria-label="Apagar">✕</button></div>';
          }).join('') + '</div>';
      });
      h += resumoGastos(dias, saldo, temSaldo);
    } else h += '<div class="vazio"><b>Nenhum gasto ainda</b>Toque em "+ Carreguei" quando colocar crédito na pulseira, e numa categoria acima a cada compra.</div>';
    var hist = D.cargas.map(function (c) { return { t: c.t, h: '<div class="item"><div class="corpo"><div class="nome" style="font-weight:500">Carga na pulseira</div><div class="info">' + diaCurto(isoDia(new Date(c.t))) + ' · ' + hhmm(new Date(c.t)) + (taxaDe(c) ? ' · taxa ' + reais(taxaDe(c)) : '') + '</div></div><b style="color:var(--mar)">+' + reais(c.v) + '</b><button class="apagar" data-tirar-carga="' + c.id + '" aria-label="Apagar">✕</button></div>' }; })
      .concat(D.ajustes.map(function (x) { return { t: x.t, h: '<div class="item"><div class="corpo"><div class="nome" style="font-weight:500">' + (x.abs != null ? 'Saldo conferido' : 'Correção do saldo') + '</div><div class="info">' + diaCurto(isoDia(new Date(x.t))) + ' · ' + hhmm(new Date(x.t)) + (x.abs != null ? ' · conta a partir daqui' : '') + '</div></div><b>' + (x.abs != null ? reais(x.abs) : (x.v >= 0 ? '+' : '−') + reais(Math.abs(x.v))) + '</b><button class="apagar" data-tirar-ajuste="' + x.id + '" aria-label="Apagar">✕</button></div>' }; }))
      .sort(function (a, b) { return b.t - a.t; });
    if (hist.length) h += '<div class="secao" style="margin-top:18px"><h2 style="font-size:15px">Cargas e saldo conferido</h2></div><div class="lista">' + hist.map(function (x) { return x.h; }).join('') + '</div>';
    h += '<p class="dica"><b>Jeito rápido:</b> toque em "Meu saldo é…" e digite o valor que está na pulseira. Depois, a cada compra, toque no tipo e no valor. Na 1ª carga o festival pode cobrar uma taxa de ativação: anote só o que ficou na pulseira.</p>';
    return h;
  };
  // RESUMO: por dia (gráfico), pra onde foi o dinheiro e limite do dia
  function resumoGastos(dias, saldo, temSaldo) {
    var hoje = isoDia(new Date()), lista = (U.dias || []).slice();
    Object.keys(dias).forEach(function (d) { if (lista.indexOf(d) < 0) lista.push(d); }); lista.sort();
    // muitos dias: tira primeiro os dias futuros sem gasto, depois os mais antigos
    while (lista.length > 10) { var k = -1; for (var j = lista.length - 1; j >= 0; j--) if (lista[j] > hoje && !dias[lista[j]]) { k = j; break; } if (k < 0) k = 0; lista.splice(k, 1); }
    var tot = function (d) { return (dias[d] || []).reduce(function (a, g) { return a + g.v; }, 0); }, mx = Math.max.apply(null, lista.map(tot).concat([1]));
    var h = '<div class="secao" style="margin-top:24px"><h2>Resumo</h2></div>';
    h += '<div class="g-card"><div class="g-tit"><b>Por dia</b><small>toque num dia</small></div><div class="g-dias">' + lista.map(function (d) { var t = tot(d), dd = data(d, '12:00');
      return '<button class="' + (d === hoje ? 'hoje' : '') + '"' + (t ? ' data-gdia="' + d + '"' : ' disabled') + '><em>' + (t ? Math.round(t) : '') + '</em><i style="height:' + Math.max(4, Math.round(t / mx * 100)) + '%"></i>' + (d === hoje ? 'hoje' : SEM[dd.getDay()]) + '</button>'; }).join('') + '</div></div>';
    var geral = D.gastos.reduce(function (a, g) { return a + g.v; }, 0), CORES = { bebida: '#7B5CFF', comida: '#FF5E3A', agua: '#00C2A8', outros: '#FFB703' };
    h += '<div class="g-card"><div class="g-tit"><b>Pra onde foi</b><small>' + reais(geral) + '</small></div><div class="g-barra">' + ['bebida', 'comida', 'agua', 'outros'].map(function (k) { var t = totalCat(k); return t ? '<i style="flex:' + t + ';background:' + CORES[k] + '"></i>' : ''; }).join('') + '</div>' +
      '<div class="g-leg">' + ['bebida', 'comida', 'agua', 'outros'].map(function (k) { return '<div><i style="background:' + CORES[k] + '"></i>' + catNome(k) + '<b>' + rs(totalCat(k)) + '</b></div>'; }).join('') + '</div></div>';
    var gHoje = tot(hoje), lim = D.limiteDia || 0;
    h += '<div class="g-card"><div class="g-tit"><b>Limite de hoje</b><small>' + (lim ? reais(lim) + ' · <button class="g-link" data-acao="limite">mudar</button>' : '') + '</small></div>';
    if (lim) { var falta = lim - gHoje, p = Math.min(1, gHoje / lim);
      h += '<div class="g-meta"><div class="pg"><i style="width:' + Math.round(p * 100) + '%;background:' + (p < .8 ? 'linear-gradient(90deg,#00C2A8,#FFB703)' : 'linear-gradient(90deg,#FFB703,#FF4F6D)') + '"></i></div><b>' + reais(Math.abs(falta)) + '</b></div><p class="g-sub">' + (falta >= 0 ? 'ainda pode gastar hoje' : 'passou do limite de hoje') + '</p>';
    } else h += '<p class="g-sub" style="margin:0 0 10px">Quer um teto por dia? O app avisa quando estiver perto.</p><button class="btn contorno largo" data-acao="limite">Definir limite por dia</button>';
    // ritmo: em quantos dias a pulseira acaba
    var diasComGasto = Object.keys(dias).length, media = diasComGasto ? D.gastos.reduce(function (a, g) { return a + g.v; }, 0) / diasComGasto : 0;
    if (temSaldo && saldo > 0 && media > 0) { var nd = saldo / media, fimP = new Date(Date.now() + nd * 86400000), fimFest = U.dias && U.dias.length ? data(U.dias[U.dias.length - 1], '23:59') : null;
      h += '<div class="g-dica">💡 No seu ritmo (' + reais(media) + ' por dia), a pulseira dura ' + (nd < 1 ? 'só até hoje' : 'mais uns <b>' + Math.floor(nd) + (Math.floor(nd) === 1 ? ' dia' : ' dias') + '</b>') + (fimFest && fimP < fimFest ? '. Recarregue antes de acabar: perto da virada a fila fica enorme.' : ': dá até o fim do festival.') + '</div>'; }
    else if (temSaldo && saldo <= 0) h += '<div class="g-dica">💡 A pulseira deve estar <b>sem saldo</b>. Recarregue antes de ir pro bar.</div>';
    return h + '</div>';
  }
  /* teclado do gasto: categoria, sugestões e números grandes (também funciona com o teclado do notebook) */
  var tec = null;
  function folhaTeclado(cat) {
    tec = { cat: cat || 'bebida', txt: '', desc: '' };
    abrirFolha('<div class="tec-folha"><div class="tec-cats">' + ['bebida', 'comida', 'agua', 'outros'].map(function (k) { return '<button data-tec-cat="' + k + '">' + CAT_IC[k] + ' ' + catNome(k) + '</button>'; }).join('') + '</div>' +
      '<div class="tec-visor"><small id="tec-desc"></small><b id="tec-valor"></b><span id="tec-depois"></span></div><div class="tec-sug" id="tec-sug"></div>' +
      '<div class="tec-num">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].map(function (k) { return '<button data-tec="' + k + '"' + (k === '⌫' ? ' aria-label="Apagar"' : '') + '>' + k + '</button>'; }).join('') + '</div>' +
      '<button class="tec-ok" data-acao="tec-ok" disabled>Anotar</button></div>');
    $('#folha').classList.add('folha-tec'); desenharTec();
  }
  function tecValor() { return numero(tec.txt); }
  function desenharTec() {
    if (!tec || !$('#tec-valor')) return; var v = tecValor(), sg = CAT_SUG[tec.cat], usados = {};
    // sugestões: o que a pessoa mais anotou nesse tipo; completa com os preços comuns
    D.gastos.filter(function (g) { return g.cat === tec.cat && g.desc && !g.patro; }).forEach(function (g) { var k = g.desc + '|' + g.v; usados[k] = (usados[k] || 0) + 1; });
    var top = Object.keys(usados).sort(function (a, b) { return usados[b] - usados[a]; }).slice(0, 3).map(function (k) { var p = k.split('|'); return [p[0], +p[1]]; });
    sg.forEach(function (x) { if (top.length < 3 && !top.some(function (t) { return t[0].toLowerCase() === x[0].toLowerCase(); })) top.push(x); });
    [].forEach.call(document.querySelectorAll('[data-tec-cat]'), function (b) { b.classList.toggle('on', b.dataset.tecCat === tec.cat); });
    $('#tec-sug').innerHTML = top.map(function (x) { return '<button data-tec-sug="' + esc(x[0]) + '|' + x[1] + '"' + (tec.desc === x[0] && v === x[1] ? ' class="on"' : '') + '>' + esc(x[0]) + ' ' + rs(x[1]) + '</button>'; }).join('');
    $('#tec-desc').textContent = tec.desc || catNome(tec.cat);
    $('#tec-valor').innerHTML = '<u>R$</u>' + (tec.txt ? esc(tec.txt) : '0');
    $('#tec-valor').classList.toggle('vazio', !tec.txt);
    var sd = saldoAtual(), temS = contaPulseira().tem, dep = $('#tec-depois');
    dep.hidden = !(temS && v); dep.className = sd - v < 0 ? 'neg' : ''; dep.textContent = sd - v >= 0 ? 'Depois disso sobram ' + reais(sd - v) : 'Passa ' + reais(v - sd) + ' do saldo';
    var ok = $('[data-acao="tec-ok"]'); ok.disabled = !v; ok.textContent = v ? 'Anotar ' + reais(v) : 'Digite o valor';
  }
  function teclaTec(k) {
    if (!tec) return;
    if (k === '⌫') tec.txt = tec.txt.slice(0, -1);
    else if (k === ',') { if (tec.txt.indexOf(',') < 0) tec.txt = (tec.txt || '0') + ','; }
    else { var dec = tec.txt.split(',')[1]; if ((dec && dec.length >= 2) || tec.txt.replace(',', '').length >= 6) return; tec.txt = tec.txt === '0' ? k : tec.txt + k; }
    if (tec.sugV !== undefined && tecValor() !== tec.sugV) { tec.desc = ''; tec.sugV = undefined; }
    desenharTec();
  }
  var desfazer = null;
  function gravarGasto(g, txt) {
    D.gastos.push(g); gravar(); desfazer = g.id; fecharFolha(); tec = null; redesenhar();
    aviso('✓ ' + txt + ' anotado · toque pra desfazer'); var a = $('#aviso'); a.classList.add('com-acao');
    clearTimeout(tAviso); tAviso = setTimeout(function () { a.hidden = true; a.classList.remove('com-acao'); desfazer = null; }, 5000);
    if (D.limiteDia) { var hj = isoDia(new Date()), t = D.gastos.filter(function (x) { return isoDia(new Date(x.t)) === hj; }).reduce(function (s, x) { return s + x.v; }, 0), antes = t - g.v;
      if (antes < D.limiteDia && t >= D.limiteDia) setTimeout(function () { aviso('Você chegou no seu limite de hoje (' + reais(D.limiteDia) + ')'); }, 5100);
      else if (antes < D.limiteDia * .8 && t >= D.limiteDia * .8) setTimeout(function () { aviso('Já foi 80% do seu limite de hoje'); }, 5100); }
  }
  document.addEventListener('click', function (ev) {
    var ai = ev.target.closest('#aviso'); if (ai && desfazItem && ai.classList.contains('com-acao')) { var di = desfazItem; desfazItem = null; D.itens.splice(Math.min(di.i, D.itens.length), 0, di.x); gravar(); redesenhar(); ai.classList.remove('com-acao'); return aviso('Item de volta'); }
    var a = ev.target.closest('#aviso'); if (a && desfazer && a.classList.contains('com-acao')) { var id = desfazer; desfazer = null; D.gastos = D.gastos.filter(function (g) { return g.id !== id; }); gravar(); redesenhar(); a.classList.remove('com-acao'); return aviso('Gasto desfeito'); }
    var b = ev.target.closest('[data-gcat],[data-tec],[data-tec-cat],[data-tec-sug],[data-gdia],[data-acao="tec-ok"],[data-acao="repetir-gasto"],[data-acao="limite"],[data-acao="salvar-limite"],[data-acao="tirar-limite"]'); if (!b) return;
    ev.stopPropagation(); var d = b.dataset;
    if (d.gcat) return folhaTeclado(d.gcat);
    if (d.tec) return teclaTec(d.tec);
    if (d.tecCat) { tec.cat = d.tecCat; tec.desc = ''; tec.sugV = undefined; return desenharTec(); }
    if (d.tecSug) { var p = d.tecSug.split('|'); tec.desc = p[0]; tec.txt = String(p[1]).replace('.', ','); tec.sugV = +p[1]; return desenharTec(); }
    if (d.gdia) { var el = $('#gd-' + d.gdia); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (d.acao === 'tec-ok') { var v = tecValor(); if (!v) return; return gravarGasto({ id: novoId(), v: v, desc: tec.desc, cat: tec.cat, t: Date.now() }, (tec.desc || catNome(tec.cat)) + ' ' + reais(v)); }
    if (d.acao === 'repetir-gasto') { var u = D.gastos[D.gastos.length - 1]; if (!u) return; return gravarGasto({ id: novoId(), v: u.v, desc: u.desc, cat: u.cat, t: Date.now(), patro: u.patro }, (u.desc || catNome(u.cat)) + ' ' + reais(u.v)); }
    if (d.acao === 'limite') { abrirFolha('<h2>Limite por dia</h2><p>Quanto você quer gastar, no máximo, por dia de festival? O app avisa quando chegar perto.</p><label class="campo"><input type="text" inputmode="decimal" id="valor-limite" placeholder="Ex.: 120" value="' + (D.limiteDia ? String(D.limiteDia).replace('.', ',') : '') + '"></label><button class="btn largo" data-acao="salvar-limite">Salvar limite</button>' + (D.limiteDia ? '<button class="btn contorno largo" style="margin-top:8px" data-acao="tirar-limite">Tirar limite</button>' : '')); setTimeout(function () { var e = $('#valor-limite'); if (e) e.focus(); }, 250); return; }
    if (d.acao === 'salvar-limite') { var l = numero($('#valor-limite').value); if (!l) return aviso('Digite o valor'); D.limiteDia = l; gravar(); fecharFolha(); redesenhar(); return aviso('Limite salvo: ' + reais(l) + ' por dia'); }
    if (d.acao === 'tirar-limite') { D.limiteDia = 0; gravar(); fecharFolha(); redesenhar(); return aviso('Limite tirado'); }
  }, true);
  // no notebook: dá pra digitar o valor com o teclado do computador
  document.addEventListener('keydown', function (ev) {
    if (!tec || $('#folha').hidden || !$('#tec-valor') || ev.target.matches('input,textarea')) return;
    if (/^[0-9]$/.test(ev.key)) { teclaTec(ev.key); ev.preventDefault(); }
    else if (ev.key === ',' || ev.key === '.') { teclaTec(','); ev.preventDefault(); }
    else if (ev.key === 'Backspace') { teclaTec('⌫'); ev.preventDefault(); }
    else if (ev.key === 'Enter') { var ok = $('[data-acao="tec-ok"]'); if (ok && !ok.disabled) ok.click(); ev.preventDefault(); }
  });
  function anotarGasto() {
    var v = numero($('#valor-gasto').value); if (!v) return aviso('Digite o valor');
    D.gastos.push({ id: novoId(), v: v, desc: $('#desc-gasto').value.trim(), cat: D.catGasto || 'outros', t: Date.now() }); gravar(); redesenhar(); aviso('Anotado: ' + reais(v));
  }
  function folhaSaldo() {
    abrirFolha('<h2>Meu saldo é…</h2><p>Digite o valor que está na sua pulseira agora (o que aparece no caixa ou no autoatendimento). O app passa a contar a partir dele: as cargas e os gastos de antes deixam de contar.</p><label class="campo"><input type="text" inputmode="decimal" id="valor-saldo" placeholder="Ex.: 87,50"></label><button class="btn largo" data-acao="salvar-saldo">Salvar saldo</button>');
    setTimeout(function () { var el = $('#valor-saldo'); if (el) el.focus(); }, 250);
  }
  /* conta da pulseira. "Meu saldo é…" vira um ponto de partida: saldo = valor conferido + cargas depois − gastos depois.
     O app não desconta taxa nenhuma: o valor digitado é o que entrou na pulseira. */
  function taxaDe() { return 0; } // o app não desconta taxa: o valor digitado é o que entrou na pulseira
  function contaPulseira() {
    var marco = null; D.ajustes.forEach(function (a) { if (a.abs != null && (!marco || a.t >= marco.t)) marco = a; });
    var depois = function (x) { return !marco || x.t > marco.t; }, cs = D.cargas.filter(depois), gs = D.gastos.filter(depois);
    var carregado = cs.reduce(function (a, c) { return a + c.v; }, 0), taxa = cs.reduce(function (a, c) { return a + taxaDe(c); }, 0), gasto = gs.reduce(function (a, g) { return a + g.v; }, 0);
    var correcao = marco ? 0 : D.ajustes.reduce(function (a, x) { return a + (x.abs == null ? x.v : 0); }, 0); // ajustes antigos (versões anteriores do app)
    var saldo = (marco ? marco.abs : 0) + carregado - taxa - gasto + correcao;
    return { saldo: saldo, marco: marco, carregado: carregado, taxa: taxa, gasto: gasto, base: saldo + gasto, tem: !!(D.cargas.length || D.ajustes.length) };
  }
  function saldoAtual() { return contaPulseira().saldo; }
  function folhaCarga() {
    abrirFolha('<h2>Carreguei a pulseira</h2><p>Quanto entrou de crédito na pulseira?</p><label class="campo"><input type="text" inputmode="decimal" id="valor-carga" placeholder="Ex.: 150,00"></label>' +
      '<p class="g-sub" style="margin:-4px 0 12px">Aviso: na 1ª carga o festival pode cobrar uma taxa de ativação. Digite o valor que ficou na pulseira, sem a taxa.</p>' +
      '<button class="btn largo" data-acao="salvar-carga">Salvar</button>');
    setTimeout(function () { var el = $('#valor-carga'); if (el) el.focus(); }, 250);
  }

  /* ---------- marcar take (Diário da UP) ---------- */
  function palcoMaisPerto() {
    var eu = gps ? geoParaMapa(gps.lat, gps.lon) : null; if (!eu) return null;
    var melhor = null, dm = 1e9; U.palcos.forEach(function (p) { var q = posPalco(p), d = distanciaM(eu, q); if (d !== null && d < dm) { dm = d; melhor = p; } });
    return dm < 150 ? melhor : null;
  }
  function tocandoEm(pid, quando) { var t = quando || new Date(); return todosDJs().filter(function (d) { return d.palco === pid && d.comeco && d.comeco <= t && d.fimData > t; })[0]; }
  function folhaTake() {
    var agora = new Date(), perto = palcoMaisPerto(), pid = (perto && perto.id) || D.ultimoPalcoTake || 'main';
    D.takeTmp = { t: agora.getTime(), palco: pid };
    abrirFolha('<h2>Marcar take</h2><p class="cinza" style="margin-top:-6px">' + diaCurto(isoDia(agora)) + ' · ' + hhmm(agora) + (perto ? ' · você está perto do ' + esc(perto.nome) : '') + '</p>' +
      '<label class="campo"><span>Onde?</span></label><div class="chips" style="flex-wrap:wrap;overflow:visible">' + U.palcos.concat([{ id: 'camping', nome: 'Camping' }, { id: 'praia', nome: 'Praia' }, { id: 'outro', nome: 'Outro lugar' }]).map(function (p) { return '<button class="chip' + (p.id === pid ? ' on' : '') + '" data-take-palco="' + p.id + '">' + esc(p.nome) + '</button>'; }).join('') + '</div>' +
      '<label class="campo"><span>O que tem nesse vídeo? (curtinho)</span><input type="text" id="take-frase" placeholder="Ex.: pôr do sol, Charlotte começando, galera pulando"></label>' +
      '<label class="campo"><span>Nota do momento</span></label><div class="chips">' + [1, 2, 3].map(function (n) { return '<button class="chip' + (n === 2 ? ' on' : '') + '" data-take-nota="' + n + '">' + ['', '🙂 ok', '🔥 bom', '🤯 épico'][n] + '</button>'; }).join('') + '</div>' +
      '<button class="btn largo laranja" data-acao="salvar-take" style="margin-top:8px">Salvar take</button>');
    D.takeTmp.nota = 2;
    setTimeout(function () { var el = $('#take-frase'); if (el) el.focus(); }, 250);
  }
  function salvarTake() {
    var tk = D.takeTmp; if (!tk) return;
    var dj = tocandoEm(tk.palco, new Date(tk.t));
    D.takes.push({ id: novoId(), t: tk.t, palco: tk.palco, frase: ($('#take-frase').value || '').trim(), nota: tk.nota || 2, dj: dj ? dj.nome : '' });
    D.ultimoPalcoTake = tk.palco; D.takeTmp = null; gravar(); fecharFolha(); redesenhar(); aviso('Take marcado');
  }
  function nomeLugar(id) { return id === 'camping' ? 'Camping' : id === 'praia' ? 'Praia' : id === 'outro' ? 'Outro lugar' : palco(id).nome; }
  function copiarTakes() {
    if (!D.takes.length) return;
    var txt = 'Claude, anotações dos takes do Diário:\n' + D.takes.map(function (k) { var d = new Date(k.t); return '- ' + diaCurto(isoDia(d)) + ' ' + hhmm(d) + ' · ' + nomeLugar(k.palco) + (k.dj ? ' · tocando ' + k.dj : '') + ' · ' + ['', 'ok', 'bom', 'ÉPICO'][k.nota] + (k.frase ? ' · ' + k.frase : ''); }).join('\n');
    compartilhar(txt, 'Copiado: cole na conversa com o Claude');
  }

  /* ---------- amigos: posição por SMS ---------- */
  function haQuanto(t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'agora' : m < 60 ? 'há ' + m + ' min' : 'há ' + Math.floor(m / 60) + 'h' + (m % 60 ? pad(m % 60) : ''); }
  /* ---------- AMIGOS: grupo em bolinhas, mandar posição (SMS ou outro app), onde eles estão, se alguém se perder ---------- */
  var CORES_AV = ['#7B5CFF', '#00C2A8', '#FF5E3A', '#C13CFF', '#FFB703', '#2F80FF', '#FF4F6D', '#21A697'];
  function corDe(nome) { var h = 0; nome = String(nome || ''); for (var i = 0; i < nome.length; i++) h = (h * 31 + nome.charCodeAt(i)) >>> 0; return CORES_AV[h % CORES_AV.length]; }
  function iniciais(nome) { var p = String(nome || '').trim().split(/\s+/).filter(Boolean); return p.length ? (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase() : '?'; }
  function meusAmigos() { return D.amigos.map(function (a, i) { return { i: i, nome: (a.nome || '').trim(), tel: (a.tel || '').trim(), sms: a.sms !== false }; }).filter(function (x) { return x.nome || x.tel; }); }
  function frescor(t) { var m = (Date.now() - t) / 60000; return m < 15 ? '#22C55E' : m < 60 ? '#FFB703' : '#B7B3C9'; }
  function bolinha(nome, cor, extra) { return '<span class="av" style="background:' + cor + '">' + esc(iniciais(nome)) + (extra || '') + '</span>'; }
  T.amigos = function () {
    var am = meusAmigos(), eu = (D.meuNome || '').trim();
    var h = '<div class="topo"><div><h1 class="ola" style="font-size:26px">Amigos</h1><p class="sub" style="margin:0">Seu grupo no festival</p></div></div>';
    // primeira vez: começo guiado
    if (!eu && !am.length && !Object.keys(D.posAmigos).length) {
      return h + '<div class="am-vazio"><div class="am-ilu"><span class="av" style="background:#7B5CFF">A</span><span class="av av-eu" style="background:linear-gradient(135deg,#C13CFF,#FF5E3A)">Eu</span><span class="av" style="background:#00C2A8">J</span></div>' +
        '<h2>Monte seu grupo</h2><p>Funciona sem internet: só com o sinal do celular.</p></div>' +
        [['Coloque seu nome', 'É assim que você aparece no mapa deles'], ['Adicione os amigos', 'Nome e celular de cada um'], ['Combinem um ponto de encontro', 'Pra se alguém se perder']].map(function (p, k) { return '<div class="am-passo"><span class="n">' + (k + 1) + '</span><span><b>' + p[0] + '</b><small>' + p[1] + '</small></span></div>'; }).join('') +
        '<button class="am-cta" data-acao="grupo">Começar</button>';
    }
    // seu grupo em bolinhas (bolinha verde = mandou a posição há pouco)
    h += '<div class="am-grupo"><button class="am-gp" data-acao="grupo">' + bolinha(eu || 'Eu', 'linear-gradient(135deg,#C13CFF,#FF5E3A)') + '<span>Você</span></button>' +
      am.map(function (x) { var p = D.posAmigos[x.nome]; return '<button class="am-gp" data-acao="grupo">' + bolinha(x.nome || '?', corDe(x.nome), p ? '<i class="on" style="background:' + frescor(p.t) + '"></i>' : '') + '<span>' + esc((x.nome || 'Amigo').split(' ')[0]) + '</span></button>'; }).join('') +
      '<button class="am-gp" data-acao="grupo"><span class="av add">+</span><span>Adicionar</span></button></div>';
    // mandar onde estou
    var com = am.filter(function (x) { return x.tel; }), pra = com.map(function (x) { return (x.nome || x.tel).split(' ')[0]; });
    h += '<div class="am-hero"><div class="k">Ninguém se perde</div><h2>Mandar onde estou</h2><p>' + (pra.length ? 'Vai pra ' + esc(pra.length > 1 ? pra.slice(0, -1).join(', ') + ' e ' + pra[pra.length - 1] : pra[0]) + ' · eles tocam no link e veem você no mapa' : 'Adicione o celular dos amigos pra mandar por SMS') + '</p>' +
      '<div class="am-bts"><button class="a" data-acao="mandar-sms">💬 SMS<small>sem internet</small></button><button class="b" data-acao="mandar-outro">📤 WhatsApp…<small>com internet</small></button></div></div>';
    // onde eles estão
    var nomes = Object.keys(D.posAmigos).sort(function (x, y) { return D.posAmigos[y].t - D.posAmigos[x].t; });
    h += '<div class="secao" style="margin-top:20px"><h2>Onde eles estão</h2>' + (nomes.length ? '<span class="cinza" style="font-size:12.5px">toque pra ver no mapa</span>' : '') + '</div>';
    h += nomes.map(function (n) { var a = D.posAmigos[n], pp = palcoPerto(a), d = gps ? distGeo(gps, a) : null, giro = gps ? rumo(gps, a) - (bus.rumoCel || 0) : null;
      return '<div class="am-pos' + (Date.now() - a.t > 3 * 3600000 ? ' velho' : '') + '" data-amigo-pos="' + esc(n) + '">' + bolinha(n, corDe(n)) + '<span class="t"><b>' + esc(n) + '</b><small><i style="background:' + frescor(a.t) + '"></i>' + haQuanto(a.t) + (pp ? ' · perto do ' + esc(pp.nome) : '') + '</small></span>' +
        (d !== null ? '<span class="am-seta"><b style="transform:rotate(' + Math.round(giro) + 'deg)">➤</b>' + metrosTxt(d) + '</span>' : '') + '<button class="am-ir" data-acao="bussola" data-destino="a:' + esc(n) + '">Ir</button></div>'; }).join('');
    h += '<button class="am-receber" data-acao="colar-pos"><span>📥</span><span><b>Recebeu uma posição?</b>Toque no link da mensagem, ou cole aqui</span></button>';
    // se alguém se perder
    var enc = lugarPorId('encontro'), pe = enc && palcoPerto(enc);
    h += '<div class="secao" style="margin-top:22px"><h2>Se alguém se perder</h2></div><div class="am-sos">' +
      '<button style="background:#FF4F6D" data-acao="me-ache"><i>🔦</i>Me ache<small>tela pisca forte</small></button>' +
      '<button style="background:#7B5CFF" data-acao="bussola"><i>🧭</i>Bússola<small>até o grupo</small></button>' +
      (enc ? '<button style="background:#00B39C" data-acao="bussola" data-destino="encontro"><i>📍</i>Encontro<small>' + (pe ? 'perto do ' + esc(pe.nome) : 'ir até lá') + '</small></button>' : '<button style="background:#00B39C" data-acao="marcar-encontro"><i>📍</i>Encontro<small>marcar agora</small></button>') + '</div>';
    h += '<button class="am-card am-comb" data-acao="combinado"><span class="k">Combinado do grupo</span><span class="v">' + (D.combinado ? '"' + esc(D.combinado) + '"' : 'Toque pra combinar o que fazer se alguém se perder') + '</span><i>✏️</i></button>';
    // sets do grupo
    var nl = Object.keys(D.listas);
    h += '<div class="secao" style="margin-top:22px"><h2>Sets do grupo</h2><span class="cinza" style="font-size:12.5px">trocado por mensagem</span></div><div class="am-card">';
    var juntos = meusDJs().filter(function (d) { return quemMarcou(d.id).length; }).slice(0, 6);
    if (juntos.length) h += juntos.map(function (d) { var p = palco(d.palco), q = quemMarcou(d.id);
      return '<div class="am-dj"><img src="' + (d.foto || p.foto) + '" alt=""><span class="t"><b>' + esc(d.nome) + '</b><small>' + esc(p.nome) + (d.comeco ? ' · ' + diaCurto(isoDia(d.comeco)) + ' ' + hhmm(d.comeco) : ' · horário a sair') + '</small></span><span class="am-mini">' + bolinha(eu || 'Eu', 'linear-gradient(135deg,#C13CFF,#FF5E3A)') + q.slice(0, 3).map(function (n) { return bolinha(n, corDe(n)); }).join('') + '</span></div>'; }).join('');
    else h += '<p class="am-p">' + (nl.length ? 'Ninguém do grupo marcou os mesmos DJs que você ainda.' : 'Troque a lista de DJs com o grupo e veja quem vai em cada set.') + '</p>';
    h += '<div class="am-bts2"><button data-acao="mandar-lista">📤 Mandar minha lista</button><button data-acao="colar-lista">📥 Receber lista</button></div></div>';
    // camping
    var cp = lugarPorId('camping');
    h += '<button class="am-card am-comb" style="margin-top:12px" ' + (cp ? 'data-acao="bussola" data-destino="camping"' : 'data-acao="marcar-camping"') + '><span class="k">Nosso camping</span><span class="v">⛺ ' + (cp ? esc(cp.nome) + (gps ? ' · ' + metrosTxt(distGeo(gps, cp)) : '') : 'Ainda não marcado: toque pra marcar') + '</span><i>' + (cp ? '🧭' : '＋') + '</i></button>';
    return h;
  };
  // folha do grupo: seu nome e os amigos (nome + celular)
  function folhaGrupo(focoNovo) {
    var temAgenda = !!(navigator.contacts && navigator.contacts.select);
    abrirFolha('<h2>Seu grupo</h2><label class="campo"><span>Seu nome (aparece no mapa deles)</span><input type="text" id="meu-nome" value="' + esc(D.meuNome) + '" placeholder="Ex.: Ian"></label>' +
      '<div class="lista-amigos">' + D.amigos.map(function (a, i) {
        return '<div class="amigo-linha"><span class="av" style="background:' + corDe(a.nome) + '">' + esc(iniciais(a.nome || '?')) + '</span><div class="duas"><label class="campo"><span>Nome</span><input type="text" data-amigo="' + i + ':nome" value="' + esc(a.nome) + '" placeholder="Nome"></label>' +
          '<label class="campo"><span>Celular</span><input type="text" inputmode="tel" data-amigo="' + i + ':tel" value="' + esc(a.tel) + '" placeholder="(71) 9…"></label></div><button class="apagar" data-grupo-tirar="' + i + '" aria-label="Tirar amigo">✕</button></div>'; }).join('') + '</div>' +
      '<div class="duas"><button class="btn contorno" data-acao="grupo-add">＋ Amigo</button>' + (temAgenda ? '<button class="btn contorno" data-acao="grupo-agenda">📇 Da agenda</button>' : '') + '</div>' +
      '<button class="btn largo" data-acao="grupo-ok" style="margin-top:12px">Pronto</button>');
    if (focoNovo) setTimeout(function () { var l = document.querySelectorAll('#folha [data-amigo$=":nome"]'); if (l.length) l[l.length - 1].focus(); }, 200);
  }
  function folhaAmigoPos(n) {
    var a = D.posAmigos[n]; if (!a) return; var pp = palcoPerto(a);
    abrirFolha('<h2>' + esc(n) + '</h2><p>Mandou ' + haQuanto(a.t) + (pp ? ' · perto do ' + esc(pp.nome) : '') + (gps ? ' · ' + metrosTxt(distGeo(gps, a)) + ' de você' : '') + '</p><div class="lug-acoes">' +
      '<button data-acao="bussola" data-destino="a:' + esc(n) + '"><i>🧭</i>Ir até ' + esc(n.split(' ')[0]) + ' (bússola)</button><button data-amigo-mapa="' + esc(n) + '"><i>🗺️</i>Ver no mapa</button><button data-acao="mandar-sms"><i>💬</i>Responder com a minha posição</button><button class="ap" data-tirar-amigo="' + esc(n) + '"><i>🗑️</i>Apagar esta posição</button></div>');
  }
  // a mensagem: texto curto + link que abre o app já mostrando a pessoa no mapa
  function textoPosicao(g) {
    var nome = (D.meuNome || 'Amigo').trim(), agora = new Date(), pp = palcoPerto(g), hm = pad(agora.getHours()) + pad(agora.getMinutes());
    var link = 'https://festoff.com.br/up/#a=' + encodeURIComponent(nome).replace(/~/g, '') + '~' + g.lat.toFixed(5) + '~' + g.lon.toFixed(5) + '~' + hm;
    return '📍 ' + nome + ': tô aqui' + (pp ? ', perto do ' + pp.nome : '') + ' (' + hhmm(agora) + '). Abre no FestOff: ' + link;
  }
  function lerLinkAmigo(t) { // "#a=Nome~lat~lon~HHMM" (o link da mensagem) → posição do amigo
    var re = /#a=([^~\s]+)~(-?\d{1,3}\.\d+)~(-?\d{1,3}\.\d+)~(\d{4})/g, m, n = 0, ult = null;
    while ((m = re.exec(t))) { var nome = decodeURIComponent(m[1]).trim(); if (!nome) continue; var d = new Date(); d.setHours(+m[4].slice(0, 2), +m[4].slice(2), 0, 0); if (d.getTime() > Date.now() + 60000) d.setDate(d.getDate() - 1);
      D.posAmigos[nome] = { lat: +m[2], lon: +m[3], t: d.getTime() }; n++; ult = nome; }
    if (n) gravar(); return ult;
  }
  function abrirLinkAmigo() {
    if (!/#a=/.test(location.hash)) return; var nome = lerLinkAmigo(location.hash);
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
    if (!nome) return; var a = D.posAmigos[nome];
    if (D.aba !== 'mapa') irAba('mapa'); aviso('✓ Posição de ' + nome + ' recebida');
    (function esperar(k) { if (!mundo.map || !mundo.map.isStyleLoaded()) { if (k < 80) setTimeout(function () { esperar(k + 1); }, 150); return; } mundo.map.easeTo({ center: [a.lon, a.lat], zoom: Math.max(mundo.map.getZoom(), 16), duration: 700 }); })(0);
  }
  function mandarLista() {
    var ids = Object.keys(D.meus); if (!ids.length) return aviso('Marque seus DJs primeiro');
    var nome = (D.meuNome || '').trim(); if (!nome) { aviso('Coloque seu nome primeiro'); return folhaGrupo(); }
    compartilhar('UP19LISTA ' + nome + ': ' + ids.join(',') + '\n(Cole no FestOff > Amigos > Colar lista)', 'Copiado: mande pros amigos');
  }
  function folhaColarLista() {
    abrirFolha('<h2>Colar lista</h2><p>Cole a mensagem que o amigo mandou (começa com <b>UP19LISTA</b>). Pode colar a de mais de um amigo de uma vez.</p><label class="campo"><textarea id="f-lista-amigo"></textarea></label><button class="btn largo" data-acao="ler-lista">Juntar na programação</button>');
  }
  function lerLista() {
    var t = $('#f-lista-amigo').value, re = /UP19LISTA\s+([^:\n]{1,30}):\s*([A-Za-z0-9,\-]+)/g, m, n = 0;
    while ((m = re.exec(t))) { var nome = m[1].trim(); if (nome === (D.meuNome || '').trim()) continue; D.listas[nome] = { ids: m[2].split(',').filter(Boolean), t: Date.now() }; n++; }
    if (!n) return aviso('Não achei a lista. Cole a mensagem inteira que começa com UP19LISTA');
    gravar(); fecharFolha(); redesenhar(); aviso(n === 1 ? 'Lista juntada' : n + ' listas juntadas');
  }
  function lerGPSagora(ok) {
    if (gps && Date.now() - gps.t < 20000) return ok(gps);
    if (!navigator.geolocation) return aviso('Este celular não liberou o GPS');
    aviso('Lendo o GPS…');
    navigator.geolocation.getCurrentPosition(function (p) { gps = { lat: p.coords.latitude, lon: p.coords.longitude, prec: p.coords.accuracy, t: Date.now() }; ok(gps); },
      function (e) { aviso(e.code === 1 ? 'GPS bloqueado: libere a localização para o Chrome' : 'Não consegui ler o GPS. Vá para um lugar mais aberto e tente de novo.'); }, { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 });
  }
  function mandarSMS() {
    var com = D.amigos.map(function (a, i) { return { i: i, a: a, tel: (a.tel || '').replace(/[^\d+]/g, '') }; }).filter(function (x) { return x.tel; });
    if (!com.length) { aviso('Coloque o celular dos amigos'); return folhaGrupo(true); }
    abrirFolha('<h2>Mandar para quem?</h2><p>Desmarque quem não deve receber.</p><div class="lista">' + com.map(function (x) {
      var on = x.a.sms !== false;
      return '<button class="item" data-sel-amigo="' + x.i + '"><span class="check' + (on ? ' on' : '') + '">' + (on ? ic('check') : '') + '</span><span class="corpo"><span class="nome">' + esc(x.a.nome || 'Amigo ' + (x.i + 1)) + '</span><span class="info" style="display:block">' + esc(x.a.tel) + '</span></span></button>';
    }).join('') + '</div><button class="btn largo laranja" data-acao="enviar-sms" style="margin-top:14px;height:54px">' + ic('sms') + 'Mandar minha posição</button>');
  }
  function enviarSMS() {
    var tels = D.amigos.filter(function (a) { return a.sms !== false; }).map(function (a) { return (a.tel || '').replace(/[^\d+]/g, ''); }).filter(Boolean);
    if (!tels.length) return aviso('Marque pelo menos um amigo');
    fecharFolha();
    var nome = (D.meuNome || 'Amigo').trim();
    lerGPSagora(function (g) {
      var txt = textoPosicao(g);
      var android = /Android/i.test(navigator.userAgent);
      (window.__abrirLink || function (u) { location.href = u; })(android ? 'sms:' + tels.join(',') + '?body=' + encodeURIComponent(txt) : 'sms:/open?addresses=' + tels.join(',') + '&body=' + encodeURIComponent(txt));
    });
  }
  function folhaColarPos() {
    abrirFolha('<h2>Colar posição</h2><p>Copie a mensagem que o amigo mandou (segure em cima → Copiar) e cole aqui. Pode colar várias de uma vez.</p><label class="campo"><textarea id="f-pos" placeholder="📍 Ana: tô aqui… festoff.com.br/up/#a=…"></textarea></label><button class="btn largo" data-acao="ler-pos">Mostrar no mapa</button>');
  }
  function lerPos() {
    var t = $('#f-pos').value, re = /UP19\s+([^:\n]{1,30}):\s*(-?\d{1,3}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)(?:\s+às\s+(\d{1,2}):(\d{2}))?/g, m, n = 0;
    while ((m = re.exec(t))) {
      var quando = Date.now();
      if (m[4]) { var d = new Date(); d.setHours(+m[4], +m[5], 0, 0); if (d.getTime() > Date.now() + 60000) d.setDate(d.getDate() - 1); quando = d.getTime(); }
      D.posAmigos[m[1].trim()] = { lat: +m[2], lon: +m[3], t: quando }; n++;
    }
    if (lerLinkAmigo(t)) n++;
    if (!n) return aviso('Não achei a posição. Cole a mensagem inteira que o amigo mandou');
    gravar(); fecharFolha(); redesenhar(); aviso(n === 1 ? 'Posição recebida' : n + ' posições recebidas');
  }
  /* ---------- bússola e "me ache" (funcionam sem sinal) ---------- */
  function rad(g) { return g * Math.PI / 180; }
  function rumoNome(r) { return 'para o ' + ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'][Math.round(r / 45) % 8]; }
  function distGeo(a, b) { var R = 6371000, dl = rad(b.lat - a.lat), dn = rad(b.lon - a.lon), x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dn / 2) * Math.sin(dn / 2); return 2 * R * Math.asin(Math.sqrt(x)); }
  function rumo(a, b) { var y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat)), x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon)); return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; }
  function alvosBussola() {
    var l = [];
    if (D.campingGeo) l.push({ id: 'camping', nome: D.campingNome || 'Camping', lat: D.campingGeo.lat, lon: D.campingGeo.lon });
    (D.lugares || []).forEach(function (x) { l.push({ id: 'l:' + x.id, nome: x.nome || LUG_NOME[x.tipo], lat: x.lat, lon: x.lon }); });
    if (U.mapa && U.mapa.geo) l.push({ id: 'up', nome: 'Centro do festival', lat: U.mapa.geo.centro.lat, lon: U.mapa.geo.centro.lon });
    if (D.encontroGeo) l.push({ id: 'encontro', nome: D.encontroNome || 'Ponto de encontro', lat: D.encontroGeo.lat, lon: D.encontroGeo.lon });
    Object.keys(D.posAmigos).forEach(function (n) { var a = D.posAmigos[n]; l.push({ id: 'a:' + n, nome: n + ' (' + haQuanto(a.t) + ')', lat: a.lat, lon: a.lon }); });
    patros().forEach(function (p) { var g = patroGeo(p); if (g) l.push({ id: 's:' + p.id, nome: p.nome, lat: g.lat, lon: g.lon }); });
    (D.role || []).forEach(function (r) { if (r.lat) l.push({ id: 'f:' + r.id, nome: r.tag ? TAGS[r.tag] : 'Foto ' + hhmm(new Date(r.t)), lat: r.lat, lon: r.lon, palco: !r.tag }); });
    U.palcos.forEach(function (p) { var q = posPalco(p), g = mapaParaGeo(q.x, q.y); if (g) l.push({ id: 'p:' + p.id, nome: p.nome, lat: g.lat, lon: g.lon, palco: true }); });
    return l;
  }
  var bus = { alvo: null, rumoCel: null, ouvindo: false };
  function abrirBussola(destino) {
    var alvos = alvosBussola();
    if (destino && !alvos.some(function (a) { return a.id === destino; })) return aviso('Esse lugar ainda não tem posição no mapa');
    if (destino) bus.alvo = destino;
    contar('bussola');
    fecharFolha();
    if (!alvos.length) return aviso('Marque o camping ou o ponto de encontro primeiro');
    D.paginaPalco = null;
    if (!bus.alvo || !alvos.some(function (a) { return a.id === bus.alvo; })) bus.alvo = alvos[0].id;
    ligarGPS(); ligarBussola();
    var pg = $('#pagina'); pg.hidden = false; pg.classList.add('tela-bussola');
    desenharBussola();
  }
  function desenharBussola() {
    var pg = $('#pagina'); if (pg.hidden || !pg.classList.contains('tela-bussola')) return;
    var alvos = alvosBussola(), a = alvos.filter(function (x) { return x.id === bus.alvo; })[0] || alvos[0];
    var txt = 'Procurando o GPS…', giro = 0, ok = false;
    if (gps && a) {
      var d = distGeo(gps, a), r = rumo(gps, a); ok = true;
      txt = d < 15 ? 'Você chegou!' : (d < 1000 ? Math.round(d / 5) * 5 + ' m' : (d / 1000).toFixed(1) + ' km');
      giro = bus.rumoCel === null ? r : r - bus.rumoCel;
    }
    pg.innerHTML = '<div class="bussola-tela"><button class="redondo voltar-b" data-acao="fechar-especial" aria-label="Voltar">' + ic('voltar') + '</button>' +
      '<div class="chips" style="justify-content:center">' + alvos.filter(function (x) { return !x.palco || x.id === a.id; }).map(function (x) { return '<button class="chip' + (x.id === a.id ? ' on' : '') + '" data-alvo="' + esc(x.id) + '">' + esc(x.nome) + '</button>'; }).join('') + '</div>' +
      '<div class="rosa-ventos"><div class="seta-b" style="transform:rotate(' + giro + 'deg)"><svg viewBox="0 0 100 100"><path d="M50 6 78 80 50 66 22 80z" fill="url(#gb)"/><defs><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6B932"/><stop offset="1" stop-color="#F16530"/></linearGradient></defs></svg></div></div>' +
      '<div class="dist-b">' + txt + '</div><div class="sub-b">' + (ok ? 'até ' + esc(a.nome) : '') + '</div>' +
      '<p class="dica" style="background:rgba(255,255,255,.08);color:#CFD8F0">' + (bus.rumoCel === null ? 'Sem bússola: a seta usa o <b>norte no topo da tela</b>. Toque em "Ligar bússola" e segure o celular deitado.' : 'Segure o celular <b>deitado</b>, na frente do corpo, e ande para onde a seta aponta.') + ' A precisão do GPS é de uns 10–20 m.</p>' +
      (bus.rumoCel === null ? '<button class="btn largo" data-acao="ligar-bussola">Ligar bússola</button>' : '') + '</div>';
  }
  function ligarBussola(semAviso) {
    if (bus.ouvindo) return;
    var ouvir = function () {
      bus.ouvindo = true;
      var f = function (e) {
        var h = null;
        if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
        else if (e.absolute && typeof e.alpha === 'number') h = (360 - e.alpha) % 360;
        if (h === null) return;
        var antes = bus.rumoCel; bus.rumoCel = h;
        if (antes === null || Math.abs(antes - h) > 2) desenharBussola();
      };
      window.addEventListener('deviceorientationabsolute', f); window.addEventListener('deviceorientation', f);
    };
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(function (r) {
        if (r === 'granted') { D.dirOk = true; gravar(); ouvir(); }
        else { D.dirOk = false; gravar(); if (!semAviso) aviso('A seta da bússola precisa da permissão de movimento. Se não apareceu o pedido, feche o app de vez, abra de novo e abra a bússola.'); }
      }).catch(function () { if (!semAviso) aviso('Toque na bússola de novo para liberar a direção'); });
    } else ouvir();
  }
  var meAche = { t: null, som: null, trava: null };
  function abrirMeAche() {
    var pg = $('#pagina'); pg.hidden = false; pg.classList.add('tela-meache');
    var cores = ['#FF1E1E', '#7A0000'], i = 0; // alerta vermelho, sem som
    pg.innerHTML = '<div class="meache"><div class="meache-txt"><b>' + esc(D.meuNome || 'Estou aqui!') + '</b><span>Levante o celular · toque para parar</span></div></div>';
    var el = pg.firstChild;
    meAche.t = setInterval(function () { el.style.background = cores[i++ % cores.length]; }, 400);
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { meAche.trava = w; }).catch(function () {}); } catch (e) {}
  }
  function fecharEspecial() {
    var pg = $('#pagina'); var eraBussola = pg.classList.contains('tela-bussola'); pg.hidden = true; pg.classList.remove('tela-bussola', 'tela-meache', 'tela-guia', 'tela-aviso', 'tela-foto'); pg.innerHTML = ''; if (eraBussola && D.aba !== 'mapa') desligarGPS();
    clearInterval(meAche.t); if (meAche.som) { clearInterval(meAche.som.t); try { meAche.som.ac.close(); } catch (e) {} meAche.som = null; }
    if (meAche.trava) { try { meAche.trava.release(); } catch (e) {} meAche.trava = null; }
  }
  function estouNoEncontro() {
    lerGPSagora(function (g) { D.encontroGeo = { lat: g.lat, lon: g.lon, t: Date.now() }; gravar(); redesenhar(); aviso('Ponto de encontro guardado'); });
  }

  function estouNoCamping() {
    lerGPSagora(function (g) {
      D.campingGeo = { lat: g.lat, lon: g.lon, t: Date.now() }; D.pinos = D.pinos.filter(function (p) { return p.tipo !== 'barraca'; });
      gravar(); redesenhar();
      aviso(transf() ? 'Camping marcado no mapa' : 'Camping guardado. Ele aparece no mapa depois que você encaixar o GPS.');
    });
  }

  /* ---------- página do palco ---------- */
  function abrirPalco(id) {
    var p = palco(id), djs = todosDJs().filter(function (d) { return d.palco === id; }).sort(porHora), c = conflitos(meusDJs()), pg = $('#pagina');
    pg.innerHTML = '<div class="capa"><img src="' + p.foto + '" alt=""><button class="redondo voltar" data-acao="fechar-pagina" aria-label="Voltar">' + ic('voltar') + '</button></div><div class="corpo-pag">' +
      '<h1>' + esc(p.nome) + '</h1><div class="estilo"><i style="background:' + p.cor + '"></i>' + esc(p.estilo) + ' · ' + djs.length + ' DJ(s)</div><p class="sobre">' + esc(p.sobre || '') + '</p>' + (p.confirmar && !D.pos[p.id] && U.mapa && U.mapa.geo ? '<p class="dica">Este palco não aparece no mapa da edição passada: o lugar no mapa é um palpite. Quando souber onde fica: Mapa → Marcar ponto → Mudar posição do palco.</p>' : '') +
      '<div class="botoes"><button class="btn largo" data-rota="' + p.id + '">' + ic('pin') + 'Como chegar</button>' + (mapaParaGeo(posPalco(p).x, posPalco(p).y) ? '<button class="btn largo laranja" data-acao="bussola" data-destino="p:' + p.id + '">' + ic('seta') + 'Bússola até aqui</button>' : '') + '<button class="btn contorno" data-acao="novo-dj" data-palco-dj="' + p.id + '">+ DJ</button><button class="btn contorno" data-acao="colar" data-palco-dj="' + p.id + '">Colar lista</button></div>' +
      (djs.length > 8 ? '<div class="busca" style="margin-top:14px"><input type="text" id="busca-palco" placeholder="Buscar neste palco (' + djs.length + ')…" autocomplete="off" enterkeyhint="search"></div>' : '') +
      (djs.length ? '<div class="lista" id="lista-palco">' + djs.map(function (d) { return '<div class="dj-filtro" data-nome="' + esc(semAcento(d.nome + ' ' + (d.sub || ''))) + '">' + linhaDJ(d, c, false) + '</div>'; }).join('') + '</div>' : '<div class="vazio"><b>Line-up deste palco ainda não entrou</b>Quando sair, o Claude coloca aqui. Ou adicione você mesmo.</div>') +
      '<p class="dica">Toque no nome do DJ para colocar dia e horário. Set de madrugada (ex.: 2h da noite do dia 28) → escolha o dia 29.</p></div>';
    pg.hidden = false; pg.scrollTop = 0; D.paginaPalco = id;
  }
  function fecharPagina() { $('#pagina').hidden = true; D.paginaPalco = null; }

  /* ---------- folhas ---------- */
  function abrirFolha(h) { var f = $('#folha'); f.classList.remove('folha-tec'); f.innerHTML = '<button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button>' + h; f.hidden = false; $('#fundo-folha').hidden = false; }
  function fecharFolha() { soltarTeclado(); $('#folha').hidden = true; $('#fundo-folha').hidden = true; $('#folha').classList.remove('folha-tec'); tec = null; }

  function folhaDJ(id, palcoNovo) {
    var dj = id ? todosDJs().filter(function (d) { return d.id === id; })[0] : { id: '', nome: '', palco: palcoNovo || D.sel, dia: '', ini: '', fim: '' };
    if (!dj) return;
    abrirFolha('<h2>' + (id ? esc(dj.nome) : 'Novo DJ') + '</h2>' +
      '<label class="campo"><span>Nome</span><input type="text" id="f-nome" value="' + esc(dj.nome) + '"></label>' +
      '<label class="campo"><span>Palco</span><select id="f-palco"><option value="">Palco a confirmar</option>' + U.palcos.map(function (p) { return '<option value="' + p.id + '"' + (p.id === dj.palco ? ' selected' : '') + '>' + esc(p.nome) + '</option>'; }).join('') + '</select></label>' +
      '<label class="campo"><span>Dia (madrugada = dia seguinte)</span><select id="f-dia"><option value="">Ainda não sei</option>' + U.dias.concat(['2027-01-05']).map(function (x) { return '<option value="' + x + '"' + (x === dj.dia ? ' selected' : '') + '>' + diaCurto(x) + '</option>'; }).join('') + '</select></label>' +
      '<div class="duas"><label class="campo"><span>Começa</span><input type="time" id="f-ini" value="' + esc(dj.ini || '') + '"></label><label class="campo"><span>Termina</span><input type="time" id="f-fim" value="' + esc(dj.fim || '') + '"></label></div>' +
      '<div class="botoes"><button class="btn largo" data-acao="salvar-dj" data-id="' + esc(dj.id) + '">Salvar</button>' +
      (id && dj.extra ? '<button class="btn contorno largo" data-acao="apagar-dj" data-id="' + esc(dj.id) + '">Apagar DJ</button>' : '') + '</div>');
  }
  function salvarDJ(id) {
    var nome = $('#f-nome').value.trim(); if (!nome) return aviso('Escreva o nome');
    var v = { nome: nome, palco: $('#f-palco').value, dia: $('#f-dia').value, ini: $('#f-ini').value, fim: $('#f-fim').value };
    if (v.ini && !v.dia) return aviso('Escolha o dia');
    if (!id) { v.id = novoId(); v.extra = true; D.extras.push(v); D.meus[v.id] = true; }
    else { var ex = D.extras.filter(function (x) { return x.id === id; })[0]; if (ex) { ex.nome = v.nome; ex.palco = v.palco; ex.dia = v.dia; ex.ini = v.ini; ex.fim = v.fim; } else D.edicoes[id] = v; }
    gravar(); fecharFolha(); redesenhar(); aviso('Salvo');
  }
  function folhaColar(pid) {
    abrirFolha('<h2>Colar lista</h2><p>Palco: <b>' + esc(palco(pid).nome) + '</b>. Um DJ por linha. Com horário, assim:<br><b>Nome do DJ - 28/12 22:00-23:30</b></p>' +
      '<label class="campo"><textarea id="f-lista" placeholder="DJ Um&#10;DJ Dois - 29/12 02:00-03:30"></textarea></label><button class="btn largo" data-acao="importar-lista" data-palco-dj="' + pid + '">Adicionar</button>');
  }
  function importarLista(pid) {
    var n = 0, ex = todosDJs().map(function (d) { return d.nome.toLowerCase() + '|' + d.palco; });
    $('#f-lista').value.split(/\n/).forEach(function (l) {
      l = l.trim(); if (!l) return;
      var m = l.match(/^(.*?)[\s\-–|·,]+(\d{1,2})\/(\d{1,2})\s+(\d{1,2})[:h](\d{2})(?:\s*[-–a]\s*(\d{1,2})[:h](\d{2}))?\s*$/i), v = { id: novoId(), extra: true, palco: pid, nome: l, dia: '', ini: '', fim: '' };
      if (m) { var mes = +m[3]; v.nome = m[1].trim(); v.dia = (mes === 1 ? 2027 : 2026) + '-' + pad(mes) + '-' + pad(+m[2]); v.ini = pad(+m[4]) + ':' + m[5]; if (m[6]) v.fim = pad(+m[6]) + ':' + m[7]; }
      if (ex.indexOf(v.nome.toLowerCase() + '|' + pid) >= 0) return;
      D.extras.push(v); n++;
    });
    gravar(); fecharFolha(); redesenhar(); aviso(n + ' DJ(s) adicionado(s)');
  }
  function agendaViagem() {
    var l = viagemLista(); if (!l.length) return aviso('Ponha os horários primeiro');
    var z = function (n) { return (n < 10 ? '0' : '') + n; }, utc = function (d) { return d.getUTCFullYear() + z(d.getUTCMonth() + 1) + z(d.getUTCDate()) + 'T' + z(d.getUTCHours()) + z(d.getUTCMinutes()) + '00Z'; };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FestOff//Viagem//PT'];
    l.forEach(function (x) { var q = dataISO(x.quando);
      ics.push('BEGIN:VEVENT', 'UID:festoff-' + x.id + '-' + q.getTime() + '@festoff', 'DTSTAMP:' + utc(new Date()), 'DTSTART:' + utc(q), 'DTEND:' + utc(new Date(q.getTime() + 3600000)), 'SUMMARY:' + x.titulo + ' · ' + (U.nomeCurto || U.festival));
      x.alarmes.forEach(function (a) { ics.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + x.titulo, 'TRIGGER:-PT' + a + 'M', 'END:VALARM'); });
      ics.push('END:VEVENT'); });
    ics.push('END:VCALENDAR');
    baixarICS(ics, 'festoff-viagem.ics');
    if (!ehIOS && !ehAndroid) aviso('Abrindo a agenda: toque em "Adicionar"');
  }
  function baixarICS(ics, arquivo, comFolha) {
    var txt = ics.join('\r\n'), dados = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt);
    if (ehIOS) {
      var b64 = btoa(unescape(encodeURIComponent(txt))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      var web = navigator.onLine && b64.length < 12000, tirar = /tirar/.test(arquivo), n = (txt.match(/BEGIN:VEVENT/g) || []).length;
      var iosV = +((navigator.userAgent.match(/OS (\d+)[_.]/) || [])[1] || 0), safariOk = web && iosV >= 17;
      var iosVelho = iosV && iosV < 17 && navigator.standalone; // app instalado no iOS 16 ou antes: não abre arquivo de agenda
      var podeAssinar = navigator.onLine && !tirar;
      var folha = function (titulo) {
        feedAgenda();
        var assinar = podeAssinar ? '<a class="btn largo' + (iosVelho ? '' : ' contorno') + '" id="abrir-agenda-3" href="' + linkAssinar() + '" style="margin:0 0 8px;text-decoration:none">' + (iosVelho ? ic('sino') + 'Pôr na agenda' : 'Abrir no app Calendário') + '</a>' +
          '<p class="dica" style="margin:0 0 8px">Vai abrir o app Calendário: toque em <b>Assinar</b> e deixe <b>“Remover alertas”</b> desligado. É uma vez só: depois, todo DJ que você marcar entra na agenda sozinho.</p>' : '';
        var hf = '<h2>' + titulo + '</h2>' +
          (iosVelho ? '<p>Toque no botão abaixo.</p>' + assinar :
            '<p>Toque numa das opções. Quando a agenda abrir, toque em <b>' + (tirar ? '“Desmarcar evento”' : (n > 1 ? '“Adicionar todos”' : '“Adicionar”')) + '</b>.</p>' +
            '<a class="btn largo" id="abrir-agenda" href="' + dados + '" download="' + arquivo + '" style="margin:6px 0 8px;text-decoration:none">' + ic('sino') + 'Abrir a agenda</a>' +
            (safariOk ? '<a class="btn largo contorno" id="abrir-agenda-2" href="x-safari-' + RELATORIO + '/agenda.ics?c=' + b64 + '" style="margin:0 0 8px;text-decoration:none">Abrir pelo Safari</a>' : '') + assinar) +
          (tirar ? '' : '<p class="dica">O alarme toca 30 min antes, dizendo o palco, mesmo sem internet.</p>') +
          '<p class="cinza" style="font-size:11px;text-align:center;margin-top:6px">' + infoCelular() + '</p>';
        abrirFolha(hf);
        var b3 = $('#abrir-agenda-3'); if (b3) b3.addEventListener('click', function () { D.agendaAssinada = true; gravar(); });
      };
      if (comFolha) { setTimeout(function () { folha(tirar ? 'Tirar da agenda' : 'Pôr na agenda do iPhone'); }, 0); return; }
      if (iosVelho && podeAssinar) { setTimeout(function () { folha('Pôr na agenda do iPhone'); }, 0); return; }
      // um toque: tenta abrir a agenda direto. Se em 3 s nada aparecer na frente do app, mostra as outras opções.
      if (!safariDeVerdade() && safariOk) { location.href = 'x-safari-' + RELATORIO + '/agenda.ics?c=' + b64; return; }
      var foi = false, saiu = function () { foi = true; };
      window.addEventListener('blur', saiu); window.addEventListener('pagehide', saiu);
      document.addEventListener('visibilitychange', function vc() { if (document.hidden) foi = true; document.removeEventListener('visibilitychange', vc); });
      var a0 = document.createElement('a'); a0.href = dados; a0.download = arquivo; document.body.appendChild(a0); a0.click(); a0.remove();
      setTimeout(function () { window.removeEventListener('blur', saiu); window.removeEventListener('pagehide', saiu); if (!foi) folha('A agenda não abriu?'); }, 3000);
      return;
    }
    var a = document.createElement('a');
    a.href = dados; a.download = arquivo; document.body.appendChild(a); a.click(); a.remove();
  }
  /* ---------- alarme dos DJs: cada DJ marcado vira um evento na agenda do celular, com UM alarme 30 min antes (DJ + palco).
     A agenda toca mesmo sem internet. Mesmo UID por DJ: tirar o DJ manda o cancelamento do mesmo evento. ---------- */
  function icsUTC(d) { return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + '00Z'; }
  function icsTxt(t) { return String(t).replace(/\\/g, '\\\\').replace(/[,;]/g, function (c) { return '\\' + c; }).replace(/\n/g, ' '); }
  function eventoDJ(d, cancelar) {
    var p = palco(d.palco), nome = icsTxt(d.nome), l = ['BEGIN:VEVENT', 'UID:festoff-' + (U.id || 'fest') + '-' + d.id + '@festoff.com.br', 'DTSTAMP:' + icsUTC(new Date()),
      'SEQUENCE:' + Math.max(1, Math.floor((Date.now() - 1764547200000) / 1000)), 'DTSTART:' + icsUTC(d.comeco), 'DTEND:' + icsUTC(d.fimData), 'SUMMARY:🎧 ' + nome + ' · ' + icsTxt(p.nome + (d.sub ? ' (' + d.sub + ')' : '')),
      'LOCATION:' + icsTxt(p.nome + ' · ' + (U.nomeCurto || U.festival || 'Festival'))];
    if (cancelar) l.push('STATUS:CANCELLED');
    else l.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + nome + ' toca daqui a 30 min. Bora pro ' + icsTxt(p.nome) + '!', 'TRIGGER:-PT30M', 'END:VALARM');
    l.push('END:VEVENT'); return l;
  }
  // iPhone: agenda ASSINADA. O app guarda no servidor a lista de DJs deste aparelho; o Calendário assina o endereço
  // uma vez e depois se atualiza sozinho (marcar/desmarcar DJ). Funciona até no iOS 16, onde o app instalado não abre arquivo de agenda.
  function linkAssinar() { return 'webcal://' + RELATORIO.replace(/^https:\/\//, '') + '/agenda/' + aparelho() + '.ics'; }
  function feedAgenda() {
    if (!ehIOS || DEMO || !U.id || !window.fetch || navigator.onLine === false) return;
    var a = aparelho(); if (!a) return;
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FestOff//DJs//PT', 'X-WR-CALNAME:FestOff · meus DJs', 'REFRESH-INTERVAL;VALUE=DURATION:PT15M', 'X-PUBLISHED-TTL:PT15M'];
    meusDJs().filter(function (d) { return d.comeco && d.fimData > new Date(); }).forEach(function (d) { ics = ics.concat(eventoDJ(d)); });
    ics.push('END:VCALENDAR');
    var corpo = JSON.stringify({ a: a, ics: ics.join('\r\n').replace(/[<>]/g, '') });
    if (corpo === feedAgenda.ult) return; feedAgenda.ult = corpo;
    try { fetch(RELATORIO + '/agenda', { method: 'POST', body: corpo, keepalive: true }).catch(function () { feedAgenda.ult = null; }); } catch (e) { feedAgenda.ult = null; }
  }
  function agendaDJs(lista, cancelar, comFolha) {
    if (!lista.length) return;
    if (ehAndroid) {
      if (cancelar) return aviso('Abra a agenda do celular e apague o evento do DJ');
      if (lista.length === 1 && !comFolha) { location.href = intentAgenda(lista[0]); return; } // um toque: abre a agenda já preenchida
      return folhaAgendaAndroid(lista);
    }
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FestOff//DJs//PT', 'METHOD:' + (cancelar ? 'CANCEL' : 'PUBLISH')];
    lista.forEach(function (d) { ics = ics.concat(eventoDJ(d, cancelar)); });
    ics.push('END:VCALENDAR');
    baixarICS(ics, 'festoff-' + (cancelar ? 'tirar-' : '') + (lista.length === 1 ? lista[0].id : 'meus-djs') + '.ics', comFolha);
  }
  // iPhone: o app instalado e o Safari abrem a agenda; Chrome, Instagram, Facebook etc. não
  function safariDeVerdade() {
    var u = navigator.userAgent;
    if (navigator.standalone) return true;
    return /Version\/[\d.]+.*Safari\//.test(u) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|Instagram|FBAN|FBAV|Line\/|Snapchat|DuckDuckGo/.test(u);
  }
  function infoCelular() {
    var u = navigator.userAgent, v = (u.match(/OS (\d+)[_.](\d+)/) || []), nav = navigator.standalone ? 'app instalado' : /CriOS/.test(u) ? 'Chrome' : /Instagram/.test(u) ? 'Instagram' : /FBAN|FBAV/.test(u) ? 'Facebook' : /FxiOS/.test(u) ? 'Firefox' : /EdgiOS/.test(u) ? 'Edge' : /Version\/[\d.]+.*Safari\//.test(u) ? 'Safari' : (ehAndroid ? (window.matchMedia('(display-mode: standalone)').matches ? 'app instalado' : 'navegador') : 'outro');
    return 'app ' + VERSAO_APP + ' · ' + (ehIOS ? 'iOS ' + (v[1] ? v[1] + '.' + v[2] : '?') : ehAndroid ? 'Android ' + ((u.match(/Android (\d+)/) || [])[1] || '?') : 'computador') + ' · ' + nav;
  }
  // Depois do toque, se a agenda não abriu (a página continua na frente), mostra como instalar o app de agenda
  function ajudaAgenda(sel) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
      el.addEventListener('click', function () {
        var saiu = false, marca = function () { if (document.hidden) saiu = true; };
        document.addEventListener('visibilitychange', marca);
        setTimeout(function () { document.removeEventListener('visibilitychange', marca); var aj = $('#ajuda-agenda'); if (aj && (!saiu || ehIOS)) aj.hidden = false; }, 2500);
      });
    });
  }
  // Android: a agenda do Google não abre arquivo de agenda. Abre a tela "Novo evento" da agenda do próprio celular,
  // já preenchida (um DJ por toque). O Android não deixa o site escolher o lembrete: vale o padrão da agenda da pessoa.
  function intentAgenda(d) {
    var p = palco(d.palco), tit = '🎧 ' + d.nome + ' · ' + p.nome + (d.sub ? ' (' + d.sub + ')' : ''), loc = p.nome + ' · ' + (U.nomeCurto || U.festival || 'Festival');
    var desc = d.nome + ' toca no ' + p.nome + '. Deixe um lembrete 30 min antes.';
    var g = function (x) { return x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var web = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(tit) + '&dates=' + g(d.comeco) + '/' + g(d.fimData) + '&location=' + encodeURIComponent(loc) + '&details=' + encodeURIComponent(desc);
    return 'intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.dir/event;l.beginTime=' + d.comeco.getTime() + ';l.endTime=' + d.fimData.getTime() +
      ';S.title=' + encodeURIComponent(tit) + ';S.eventLocation=' + encodeURIComponent(loc) + ';S.description=' + encodeURIComponent(desc) + ';S.browser_fallback_url=' + encodeURIComponent(web) + ';end';
  }
  function folhaAgendaAndroid(lista) {
    var h = '<h2>Pôr na agenda do celular</h2><p>' + (lista.length > 1 ? 'Toque em <b>cada DJ</b>.' : 'Toque no botão abaixo.') + ' Abre a agenda já preenchida: confira o <b>lembrete (30 min antes)</b> e toque em <b>Salvar</b>.</p>';
    h += lista.map(function (d) { return '<a class="btn largo' + (lista.length > 1 ? ' contorno' : '') + ' ag-and" href="' + esc(intentAgenda(d)) + '" style="margin:0 0 8px;text-decoration:none">' + ic('sino') + '<span>' + esc(d.nome) + ' · ' + diaCurto(isoDia(d.comeco)) + ' ' + hhmm(d.comeco) + '</span></a>'; }).join('');
    h += '<p class="dica">A agenda toca o lembrete mesmo sem internet. Não abriu? Use o Google Agenda: ' + lista.map(function (d) { var u = decodeURIComponent(intentAgenda(d).split('S.browser_fallback_url=')[1].replace(/;end$/, '')); return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(d.nome) + '</a>'; }).join(' · ') + '</p>';
    h += '<div id="ajuda-agenda" hidden style="margin:10px 0;padding:14px;background:var(--card);border-radius:18px;box-shadow:var(--sombra)"><b>Não abriu a agenda?</b><p style="margin:6px 0 10px">Instale o <b>Google Agenda</b> (grátis) e toque no DJ de novo.</p><a class="btn largo" href="https://play.google.com/store/apps/details?id=com.google.android.calendar" target="_blank" rel="noopener" style="text-decoration:none">Baixar o Google Agenda</a></div>';
    h += '<p class="cinza" style="font-size:11px;text-align:center;margin-top:6px">' + infoCelular() + '</p>';
    setTimeout(function () {
      abrirFolha(h); ajudaAgenda('#folha .ag-and');
      Array.prototype.forEach.call(document.querySelectorAll('#folha .ag-and'), function (el) { el.addEventListener('click', function () { setTimeout(function () { el.style.opacity = '.55'; var s = el.querySelector('span'); if (s && s.textContent.indexOf('✓') !== 0) s.textContent = '✓ ' + s.textContent; }, 400); }); });
    }, 0);
  }
  // Tirar o alarme da agenda: o celular não deixa o site apagar sozinho, então explica antes qual botão tocar
  function folhaTirarAlarme(d) {
    var seg = Math.floor(d.comeco.getTime() / 1000) - 978307200; // calshow: segundos desde 2001 (iPhone)
    abrirFolha('<h2>Tirar o alarme do ' + esc(d.nome) + '</h2>' +
      '<p>O DJ saiu do seu Meu dia. Falta tirar o alarme da agenda do celular.</p>' +
      (ehAndroid ? '<p><b>Abra o app de agenda do celular no dia ' + diaCurto(isoDia(d.comeco)) + ', toque no evento do DJ e apague.</b></p>' : '<p><b>Na próxima tela, toque em “Desmarcar evento”.</b> Se tocar em outro botão, o alarme continua lá.</p>') +
      (ehAndroid ? '' : '<button class="btn largo" data-acao="tirar-agenda" data-id="' + d.id + '" style="margin:6px 0 10px">' + ic('sino') + 'Tirar o alarme da agenda</button>') +
      (ehIOS ? '<a class="btn largo contorno" href="calshow:' + seg + '" style="margin-bottom:10px;text-decoration:none">Ainda ficou? Abrir o Calendário no dia</a><p class="dica" style="margin-top:0">No Calendário, toque no evento do DJ e em “Apagar evento”.</p>' : (ehAndroid ? '' : '<p class="dica">Se ficou na agenda, abra o app de agenda no dia ' + diaCurto(isoDia(d.comeco)) + ' e apague o evento do DJ.</p>')) +
      '<button class="btn largo contorno" data-acao="fechar">Deixar o alarme lá</button>');
  }
  function djPorId(id) { return todosDJs().filter(function (x) { return x.id === id; })[0]; }
  // Marcar/desmarcar um DJ: na lista e no alarme juntos
  function marcarDJ(id) {
    var d = djPorId(id), futuro = d && d.comeco && d.fimData > new Date();
    setTimeout(feedAgenda, 300);
    if (D.meus[id]) {
      delete D.meus[id];
      var tinha = D.alarmes[id]; delete D.alarmes[id]; gravar();
      if (ehIOS && D.agendaAssinada) return 'Saiu do Meu dia e da agenda';
      if (tinha && futuro) { setTimeout(function () { folhaTirarAlarme(d); }, 0); return ''; }
      return 'Saiu do Meu dia';
    }
    D.meus[id] = true;
    if (futuro && ehIOS && D.agendaAssinada) { D.alarmes[id] = 1; gravar(); return 'No Meu dia e na sua agenda'; }
    if (futuro) { D.alarmes[id] = 1; gravar(); agendaDJs([d]); return ehIOS ? 'No Meu dia: na agenda, toque em “Adicionar”' : ehAndroid ? 'No Meu dia: na agenda, toque em “Salvar”' : 'No Meu dia, com alarme: toque em "Adicionar" na agenda'; }
    gravar(); return d && !d.comeco ? 'No Meu dia (o horário ainda não saiu)' : 'No Meu dia';
  }
  function folhaViagem() {
    var agora = new Date();
    var v = D.viagem, m = MODOS[v.modo];
    var dica = { carro: 'Use o <b>caminho certo</b> (fuja das estradas de terra) e, se puder, pegue a estrada <b>de dia</b>.', excursao: 'Chegue <b>30 min antes</b> ao ponto de saída e deixe o ingresso salvo no celular.', aviao: 'Do aeroporto, alugue um carro ou pegue um transfer e siga o <b>caminho certo</b> até a praia. Abra o app com internet antes de sair do aeroporto.' };
    abrirFolha('<h2>Sua viagem</h2><p class="cinza" style="margin:-4px 0 12px">Como você vai?</p><div class="modos">' + Object.keys(MODOS).map(function (k) { return '<button class="modo' + (v.modo === k ? ' on' : '') + '" data-modo="' + k + '"><img src="icones/festa/' + MODOS[k].ic + '.png" alt=""><span>' + MODOS[k].nome + '</span></button>'; }).join('') + '</div>' +
      (m ? '<label class="campo"><span>' + m.ida + '</span><input type="datetime-local" id="v-ida" value="' + esc(v.ida || '') + '"></label><label class="campo"><span>' + m.volta + '</span><input type="datetime-local" id="v-volta" value="' + esc(v.volta || '') + '"></label>' +
        '<button class="btn largo" data-acao="salvar-viagem" style="margin-bottom:8px">Salvar horários</button>' +
        (v.ida || v.volta ? '<button class="btn largo contorno" data-acao="agenda-viagem" style="margin-bottom:8px">' + ic('sino') + 'Pôr na agenda do celular, com alarmes</button>' : '') +
        '<p class="dica">' + dica[v.modo] + '</p>' + (U.comoChegar && v.modo !== 'excursao' ? '<button class="btn largo branco" data-acao="como-chegar" style="margin-bottom:6px">' + ic('seta') + 'Ver o caminho até a festa</button>' : '') : '<p class="dica">Escolha acima. Depois é só pôr o horário de ida e de volta: o app conta o tempo e te lembra.</p>') +
      '<h2 style="margin-top:18px">Instalar no celular</h2>' + (instalar ? '<button class="btn largo" data-acao="instalar" style="margin-bottom:10px">Instalar o app agora</button>' : '') +
      '<div class="lista"><div class="item"><div class="corpo"><div class="nome">iPhone</div><div class="info" style="font-size:13px">Copie o link e abra <b>uma vez no Safari</b> → Compartilhar → <b>Adicionar à Tela de Início</b>. Depois o app abre sozinho, em tela cheia (o Chrome do iPhone não instala).</div></div></div>' +
      '<div class="item"><div class="corpo"><div class="nome">Android · Chrome</div><div class="info" style="font-size:13px">Menu ⋮ (três pontinhos) → <b>Instalar app</b> ou <b>Adicionar à tela inicial</b></div></div></div></div>' +
      '<p>Cada amigo instala no próprio celular. As marcações de cada um ficam só no celular de cada um.</p>' +
      '<p>Para não digitar os horários 3 vezes, quem tiver os horários manda pros outros (por AirDrop, Quick Share ou WhatsApp).</p>' +
      '<div class="botoes"><button class="btn" data-acao="exportar">Mandar horários</button><button class="btn contorno" data-acao="importar">Receber</button></div>' +
      '<p class="cinza" style="font-size:11px;margin-top:20px">FestOff · versão ' + U.versao + ' · tudo guardado neste celular · fotos de edições passadas do festival · ' + esc((U.mapa && U.mapa.credito) || '') + (U.mundo ? ' · mapa da região: © colaboradores do OpenStreetMap, via Protomaps · satélite: Sentinel-2 cloudless 2016 by EOX (contém dados Copernicus Sentinel modificados, CC BY 4.0) · mundo: Natural Earth · modelos 3D: Kenney (CC0) · motor do mapa: MapLibre e three.js' : '') + '</p>');
  }
  function folhaAjudaGPS() {
    var passos = mapaPadrao() ? [['✓', 'O mapa já vem <b>encaixado no mundo real</b>: toque no botão de GPS (em cima, à direita) e o seu ponto azul aparece sozinho.'],
      ['◎', 'O círculo azul claro em volta do ponto é a margem de erro do GPS naquele momento.'],
      ['➤', '<b>Seguir:</b> o mapa acompanha você enquanto anda, e a setinha mostra para onde você está virado.'],
      ['✎', 'Ponto azul um pouco fora do lugar? Toque em <b>Acertar meu ponto azul</b> aqui embaixo e depois no mapa, exatamente onde você está. Os palcos não mudam, e dá pra desfazer.']]
      : [['1', 'Vá até um lugar fácil de achar no mapa (a entrada, por exemplo).'], ['2', 'Toque em <b>Encaixar GPS</b>, espere o GPS achar você e toque no mapa exatamente onde você está.'],
        ['3', 'Vá até um segundo lugar <b>longe do primeiro</b> (o Main Floor, por exemplo) e repita.'], ['✓', 'Pronto: o ponto azul anda sozinho e a linha mostra o caminho até o palco.']];
    abrirFolha('<h2>GPS no mapa</h2><p>O GPS do celular funciona <b>sem internet</b> (usa satélite).</p><div class="lista">' + passos.map(function (p) {
        return '<div class="item"><span class="redondo" style="flex:none;font-weight:700">' + p[0] + '</span><div class="corpo"><div class="info" style="color:var(--tinta);font-size:14px">' + p[1] + '</div></div></div>';
      }).join('') + '</div><p class="dica">' + (mapaPadrao() ? 'O encaixe foi feito comparando a foto aérea com uma foto de satélite: erro estimado de 20 a 40 m, além do erro do próprio GPS (10 a 20 m). Fora da área do mapa, o app mostra a distância até a festa. Quando sair o mapa oficial da 19, o Claude encaixa de novo.' : 'Precisão: uns 10 a 20 metros. Para refazer, toque em Encaixar GPS de novo.') + '</p>' +
      '<button class="btn largo" data-acao="calibrar" style="margin-bottom:8px">' + (mapaPadrao() ? 'Acertar meu ponto azul' : 'Encaixar GPS') + '</button>' +
      (D.calib.length || D.ajusteGPS ? '<button class="btn contorno largo" data-acao="zerar-gps">Desfazer meu acerto</button>' : '') +
      '<button class="org-link" data-acao="org">' + (D.org ? 'Sair do modo organizador' : 'Sou organizador') + '</button>');
  }
  function folhaMoverPalco() {
    abrirFolha('<h2>Mover um palco</h2><p class="cinza" style="font-size:13px;margin-top:-4px">Escolha o palco e toque no mapa onde ele fica de verdade.</p><div class="lista">' + U.palcos.map(function (p) { return '<button class="item" data-mover="' + p.id + '"><span class="corpo"><span class="nome"><i style="display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px;background:' + p.cor + '"></i>' + esc(p.nome) + '</span></span><span style="width:20px;color:var(--cinza)">' + ic('seta') + '</span></button>'; }).join('') + '</div>');
  }
  function folhaMarcar() {
    var tipos = [['encontro', 'Ponto de encontro'], ['barraca', 'Nosso camping'], ['outro', 'Outro (banheiro, comida…)'], ['posicao', 'Mudar posição do palco ' + palco(D.sel).nome]];
    abrirFolha('<h2>Marcar no mapa</h2><div class="lista">' + tipos.map(function (t) { return '<button class="item" data-tipo="' + t[0] + '"><span class="corpo"><span class="nome">' + t[1] + '</span></span>' + '<span style="width:20px;color:var(--cinza)">' + ic('seta') + '</span></button>'; }).join('') + '</div>' +
      (D.pinos.length ? '<p class="cinza" style="font-size:13px">Para apagar um ponto, toque nele no mapa.</p>' : ''));
  }

  /* ---------- toques no mapa ---------- */
  function cliqueMapa(ev) {
    if (!modo) return false;
    var rv = vis.visor().getBoundingClientRect(), lm = vis.paraMapa(ev.clientX - rv.left, ev.clientY - rv.top);
    return cliqueXY(Math.round(lm.x / vis.W * 1000) / 10, Math.round(lm.y / vis.H * 1000) / 10);
  }
  function cliqueXY(x, y) {
    if (!modo) return false;
    if (x < 0 || x > 100 || y < 0 || y > 100) return true;
    if (modo.tipo === 'pino') {
      if (modo.sub === 'barraca') D.campingGeo = null;
      if (modo.sub === 'encontro' || modo.sub === 'barraca') D.pinos = D.pinos.filter(function (p) { return p.tipo !== modo.sub; });
      D.pinos.push({ tipo: modo.sub, nome: modo.nome, x: x, y: y }); aviso('Marcado');
    } else if (modo.tipo === 'posicao') { D.pos[D.sel] = { x: x, y: y }; aviso('Posição do palco salva'); }
    else if (modo.tipo === 'calib') {
      // pega a posição na hora do toque (não uma antiga)
      aviso('Lendo o GPS…'); modo = null;
      var usar = function (pos) {
        gps = { lat: pos.coords.latitude, lon: pos.coords.longitude, prec: pos.coords.accuracy, t: Date.now() };
        if (mapaPadrao()) { // mapa já encaixado: um toque só corrige o deslocamento
          var cru = geoParaMapa(gps.lat, gps.lon, true);
          if (foraDoMapa(cru)) { aviso('Você está fora da área do mapa. Faça isso dentro do festival.'); return; }
          D.ajusteGPS = { x: x - cru.x, y: y - cru.y }; gravar(); redesenhar(); aviso('GPS acertado! O ponto azul agora fica onde você tocou.'); return;
        }
        if (D.calib.length >= 2) D.calib = [];
        D.calib.push({ x: x, y: y, lat: gps.lat, lon: gps.lon });
        if (D.calib.length === 1) aviso('1º ponto salvo. Agora vá até outro lugar longe daqui.');
        else if (transf()) aviso('GPS encaixado! Seu ponto azul já aparece.'); else { D.calib = D.calib.slice(0, 1); aviso('Muito perto do 1º ponto. Vá mais longe.'); }
        gravar(); redesenhar();
      };
      // leitura recente do GPS (até 15 s) vale; senão pede uma nova
      if (gps && Date.now() - gps.t < 15000) usar({ coords: { latitude: gps.lat, longitude: gps.lon, accuracy: gps.prec } });
      else navigator.geolocation.getCurrentPosition(usar, function () { aviso('Não consegui ler o GPS. Libere a localização e tente de novo.'); }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 30000 });
      return true;
    }
    modo = null; gravar(); redesenhar(); return true;
  }

  /* ---------- agenda e amigos ---------- */
  function copiarAgenda() {
    var l = meusDJs().filter(function (d) { return d.comeco && d.comeco > new Date(); }); if (!l.length) return;
    var txt = 'Claude, põe estes sets do festival na minha Agenda Google (alarme 30 e 10 min antes):\n' + l.map(function (d) { return '- ' + d.nome + ' · ' + palco(d.palco).nome + ' · ' + diaCurto(isoDia(d.comeco)) + ' ' + hhmm(d.comeco) + '–' + hhmm(d.fimData); }).join('\n');
    compartilhar(txt, 'Copiado: cole na conversa com o Claude');
  }
  function compartilhar(txt, ok) {
    if (navigator.share) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { aviso(ok); });
  }
  function exportar() { compartilhar('UP19:' + JSON.stringify({ up19: 2, edicoes: D.edicoes, extras: D.extras.filter(function (x) { return !D.apagados[x.id]; }), pos: D.pos, calib: D.calib, pinos: D.pinos, campingGeo: D.campingGeo, campingNome: D.campingNome, encontroNome: D.encontroNome, lugares: D.lugares, encontroGeo: D.encontroGeo, viagem: D.viagem.modo ? D.viagem : undefined }), 'Copiado: mande pros amigos'); }
  function folhaImportar() { abrirFolha('<h2>Receber horários</h2><p>Cole a mensagem que começa com <b>UP19:</b>. Os seus DJs marcados não mudam.</p><label class="campo"><textarea id="f-imp"></textarea></label><button class="btn largo" data-acao="fazer-importar">Receber</button>'); }
  function fazerImportar() {
    var t = $('#f-imp').value.trim(), p; try { p = JSON.parse(t.slice(t.indexOf('UP19:') + 5)); } catch (e) { return aviso('Mensagem incompleta'); }
    if (!p || !p.up19) return aviso('Mensagem inválida');
    Object.keys(p.edicoes || {}).forEach(function (k) { D.edicoes[k] = p.edicoes[k]; });
    Object.keys(p.pos || {}).forEach(function (k) { D.pos[k] = p.pos[k]; });
    if (p.calib && p.calib.length === 2 && D.calib.length < 2) D.calib = p.calib;
    if (p.campingGeo) D.campingGeo = p.campingGeo;
    if (p.encontroGeo) D.encontroGeo = p.encontroGeo;
    if (p.campingNome) D.campingNome = p.campingNome; if (p.encontroNome) D.encontroNome = p.encontroNome;
    if (p.lugares) { D.lugares = D.lugares || []; p.lugares.forEach(function (x) { if (!D.lugares.some(function (y) { return y.id === x.id; })) D.lugares.push(x); }); }
    if (p.viagem && p.viagem.modo && !D.viagem.modo) { D.viagem = p.viagem; calcViagem(); }
    (p.pinos || []).forEach(function (x) { if (x.tipo === 'encontro' || x.tipo === 'barraca') D.pinos = D.pinos.filter(function (y) { return y.tipo !== x.tipo; }); if (!D.pinos.some(function (y) { return y.nome === x.nome && y.x === x.x && y.y === x.y; })) D.pinos.push(x); });
    (p.extras || []).forEach(function (x) { var m = D.extras.filter(function (y) { return y.id === x.id || (y.nome.toLowerCase() === x.nome.toLowerCase() && y.palco === x.palco); })[0]; if (m) { m.dia = x.dia; m.ini = x.ini; m.fim = x.fim; } else D.extras.push(x); });
    gravar(); fecharFolha(); redesenhar(); aviso('Horários recebidos');
  }
  function fotoMapa(arq) {
    if (!arq) return; var fr = new FileReader();
    fr.onload = function () { var im = new Image(); im.onload = function () {
      var k = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); var q = .8, url = cv.toDataURL('image/jpeg', q);
      while (url.length > 2200000 && q > .3) { q -= .15; url = cv.toDataURL('image/jpeg', q); }
      try { localStorage.setItem(CHAVE_MAPA, url); D.calib = []; gravar(); aviso('Mapa guardado. Ajuste a posição dos palcos.'); } catch (e) { aviso('Imagem grande demais'); }
      redesenhar(); }; im.src = fr.result; };
    fr.readAsDataURL(arq);
  }

  /* ---------- carrossel de avisos: passa sozinho, para um pouco quando a pessoa mexe ---------- */
  var carrossel = { t: null, mexeu: 0 };
  function ligarCarrossel() {
    clearInterval(carrossel.t); var heroi = $('#heroi'); if (!heroi || heroi.children.length < 2) return;
    var mexer = function () { carrossel.mexeu = Date.now(); };
    heroi.addEventListener('touchstart', mexer, { passive: true }); heroi.addEventListener('pointerdown', mexer);
    carrossel.t = setInterval(function () {
      var h = $('#heroi'); if (h !== heroi || !document.body.contains(heroi)) return clearInterval(carrossel.t);
      if (document.hidden || !$('#pagina').hidden || Date.now() - carrossel.mexeu < 8000) return;
      var w = heroi.children[0].offsetWidth + 12, i = Math.round(heroi.scrollLeft / w), n = heroi.children.length;
      heroi.scrollTo({ left: ((i + 1) % n) * w, behavior: 'smooth' });
    }, 4500);
  }

  /* ---------- desenhar ---------- */
  // Banner da lateral (só em tela larga, fora do mapa): patrocinador quando tiver; senão, convite para organizadores. Sempre com o QR para abrir no celular.
  function lateral() {
    var el = $('#lateral'); if (!el) { el = document.createElement('aside'); el.id = 'lateral'; el.setAttribute('aria-label', 'Destaques'); document.body.appendChild(el); }
    if (el.dataset.feito === (patros().length ? 'p' : 'o')) return;
    var p = patros()[0], h;
    if (p) { contar('patroVisto', p.id);
      h = '<div class="lat-card lat-patro" style="--cor:' + (p.cor || '#C13CFF') + '"><div class="lat-topo"><span class="lat-rot">Patrocinador do festival</span><div class="lat-logo">' + patroSelo(p) + '</div><h3>' + esc(p.chamada || p.nome) + '</h3></div><div class="lat-corpo"><p>' + esc(p.texto || '') + '</p>' +
        '<button class="btn largo laranja" data-acao="bussola" data-destino="s:' + esc(p.id) + '">Onde fica no festival</button></div></div>';
    } else {
      h = '<div class="lat-card"><div class="lat-topo"><span class="lat-rot">Para organizadores</span><h3>Leve o FestOff pro seu festival</h3><p>O app que funciona sem internet, no celular de todo o público.</p></div><div class="lat-corpo"><ul>' +
        [['sem-sinal', 'Funciona sem sinal'], ['mapa', 'Mapa e bússola até o palco'], ['sino', 'Avisos direto no celular'], ['line-up', 'Relatório de quantos usaram']].map(function (t) { return '<li><img src="icones/festa/' + t[0] + '.png" alt="">' + t[1] + '</li>'; }).join('') +
        '</ul><a class="btn largo laranja" href="https://www.instagram.com/festoff.app/" target="_blank" rel="noopener">Falar com a gente</a><small>@festoff.app no Instagram</small></div></div>';
    }
    h += '<div class="lat-card lat-qr"><img src="icones/qr-festoff.png" alt="QR code para abrir o FestOff no celular"><div><b>Vai pra festa?</b><span>Aponte a câmera do celular e abra o app lá. Ele funciona sem internet.</span><em>festoff.com.br</em></div></div>';
    el.innerHTML = h; el.dataset.feito = p ? 'p' : 'o';
  }
  // iPhone: fechar uma janela com o teclado aberto deixava a tela "achando" que o teclado ainda estava lá (a barra de baixo ficava no meio da tela)
  function soltarTeclado() { var a = document.activeElement; if (a && a !== document.body && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) a.blur(); }
  // depois que o teclado fecha, o iPhone às vezes não devolve o tamanho da tela: a barra de baixo fica no meio.
  // 1) dá uma mexidinha na rolagem para ele recalcular; 2) a barra se posiciona pela parte visível da tela.
  // iPhone: o "elástico" no começo/fim da página levava a barra de baixo junto. Quando a página já está no fim
  // (ou no começo) e a pessoa continua arrastando, segura o movimento. Mapa, carrosséis e janelas rolam normal.
  if (ehIOS) (function () {
    var t0 = null;
    document.addEventListener('touchstart', function (e) { t0 = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!t0 || e.touches.length !== 1 || !e.cancelable) return;
      var dy = e.touches[0].clientY - t0.y, dx = e.touches[0].clientX - t0.x;
      if (Math.abs(dx) > Math.abs(dy) || e.target.closest('#visor,.mapa-caixa,input,textarea')) return;
      for (var el = e.target; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
        var oy = getComputedStyle(el).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
          if ((dy < 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy > 0 && el.scrollTop > 0)) return; // essa parte ainda rola
          e.preventDefault(); return;
        }
      }
      var se = document.scrollingElement || document.documentElement, max = se.scrollHeight - window.innerHeight;
      if ((dy < 0 && se.scrollTop >= max - 1) || (dy > 0 && se.scrollTop <= 0)) e.preventDefault();
    }, { passive: false });
  })();
  function cutucarTela() { var y = window.scrollY; window.scrollTo(window.scrollX, y + 1); window.scrollTo(window.scrollX, y); acertarBarra(); }
  function acertarBarra() {
    var ab = document.querySelector('.abas'); if (!ab || !window.visualViewport) return;
    if (window.innerWidth >= 1000 || window.innerHeight <= 540) { ab.style.transform = ''; return; } // notebook e celular deitado: não mexe
    var a = document.activeElement, digitando = a && /INPUT|TEXTAREA/.test(a.tagName);
    var d = Math.round(visualViewport.offsetTop + visualViewport.height - window.innerHeight);
    ab.style.transform = !digitando && d > 4 ? 'translateY(' + d + 'px)' : '';
  }
  document.addEventListener('focusout', function (ev) { if (!/INPUT|TEXTAREA/.test(ev.target.tagName)) return; setTimeout(cutucarTela, 120); setTimeout(cutucarTela, 450); setTimeout(cutucarTela, 900); });
  if (window.visualViewport) { visualViewport.addEventListener('resize', function () { acertarBarra(); setTimeout(acertarBarra, 300); }); visualViewport.addEventListener('scroll', acertarBarra); }
  window.addEventListener('resize', function () { setTimeout(acertarBarra, 100); });
  function redesenhar() {
    // guarda onde a pessoa estava na lista (marcar um DJ redesenha a tela e não pode jogar pro topo)
    var rolY = window.scrollY, pgEl = $('#pagina'), rolPg = pgEl && !pgEl.hidden ? pgEl.scrollTop : 0, abaAntes = D.aba, palcoAntes = pgEl && !pgEl.hidden ? D.paginaPalco : null;
    if (!mapaCheio) travarRolagem(false); // segurança: a página nunca fica travada fora da tela cheia do mapa
    document.body.classList.toggle('escuro-fundo', D.aba === 'mapa');
    document.body.dataset.aba = D.aba || 'inicio'; lateral(); corBarra();
    estacionarMapa();
    $('#tela').innerHTML = (T[D.aba] || T.inicio)();
    [].forEach.call(document.querySelectorAll('.abas button'), function (b) { b.classList.toggle('on', b.dataset.aba === D.aba); });
    if (D.paginaPalco && !$('#pagina').hidden) { var bpv = $('#busca-palco') ? $('#busca-palco').value : ''; abrirPalco(D.paginaPalco); if (bpv && $('#busca-palco')) { $('#busca-palco').value = bpv; $('#busca-palco').dispatchEvent(new Event('input', { bubbles: true })); } if (palcoAntes === D.paginaPalco) $('#pagina').scrollTop = rolPg; }
    if (D.aba === abaAntes && rolY) window.scrollTo(0, rolY);
    var chip = $('#tela .chip.on'); if (chip) chip.scrollIntoView({ block: 'nearest', inline: 'center' });
    var heroi = $('#heroi'); if (heroi) heroi.addEventListener('scroll', function () { var i = Math.round(heroi.scrollLeft / heroi.clientWidth); [].forEach.call(document.querySelectorAll('#pontos i'), function (p, j) { p.classList.toggle('on', i === j); }); }, { passive: true });
    ligarCarrossel();
    if ($('#mundo-vaga')) { if (usaMundo()) { if (mundo.el) montarMundo(); else adiarMontagem(); } else carregarMundo(function () { if (D.aba !== 'mapa') return; if (usaMundo()) montarMundo(); else redesenhar(); }); }
    else if ($('#visor')) { ligarVisor(); if (vis.W && !vis.recentrar) { vis.medir(); vis.aplicar(); } else { vis.recentrar = false; centrarMapa(); } }
    var cart = $('#cartoes'); if (cart) {
      var alvo = cart.querySelector('[data-cartao="' + D.sel + '"]'); var autoAte = Date.now() + 400; if (alvo) cart.scrollLeft = alvo.offsetLeft - 20;
      var t; cart.addEventListener('scroll', function () { if (Date.now() < autoAte) return; clearTimeout(t); t = setTimeout(function () {
        var meio = cart.scrollLeft + cart.clientWidth / 2, melhor = null, dist = 1e9;
        [].forEach.call(cart.children, function (c) { var d = Math.abs(c.offsetLeft + c.clientWidth / 2 - meio); if (d < dist) { dist = d; melhor = c; } });
        if (melhor && melhor.dataset.cartao !== D.sel) { D.sel = melhor.dataset.cartao; gravar(); [].forEach.call(cart.children, function (c) { c.classList.toggle('sel', c === melhor); }); atualizarMapa(); centrarMapa(); }
      }, 120); }, { passive: true });
    }
  }
  function irAba(a) { contar('abas', a); itensGrupo = null; if (a !== 'mapa') miniPalco = null; if (a === 'mapa' && D.aba !== 'mapa') vis.recentrar = true; if (a !== 'mapa') desligarGPS(); else if (D.gpsLigado && gpsSemPerguntar()) ligarGPS(atualizarMapa); if (a !== 'mapa') mundo.enquadrado = false; D.aba = a; modo = null; fecharPagina(); gravar(); redesenhar(); window.scrollTo(0, 0); sincronizarHistorico(); }
  function irRota(id) { D.sel = id; vis.recentrar = true; irAba('mapa'); if (!ondeEstou()) ligarGPS(atualizarMapa); }

  /* ---------- toques ---------- */
  document.addEventListener('click', function (ev) {
    if (ev.target.closest('#visor') && vis.arrastou) { ev.preventDefault(); return; }
    if (ev.target.closest('#mapa') && modo) { ev.preventDefault(); cliqueMapa(ev); return; }
    if (ev.target.closest('.meache')) return fecharEspecial();
    var t = ev.target.closest('button,a,.slide[data-acao],.am-pos[data-amigo-pos]'); if (!t) return;
    var ds = t.dataset;
    if (ds.aba) return irAba(ds.aba);
    if (ds.abaIr) { if (!$('#pagina').hidden && $('#pagina').classList.contains('tela-guia')) fecharEspecial(); return irAba(ds.abaIr); }
    if (ds.rota) return irRota(ds.rota);
    if (ds.verRota) return verRota(ds.verRota);
    if (ds.noite) { D.noiteMapa = ehNoite() ? 'nao' : 'sim'; gravar(); redesenhar(); return aviso(ehNoite() ? 'Modo noite' : 'Modo dia'); }
    if ((ds.zoom || ds.norte) && mundo.map && $('#mundo-vaga')) { if (ds.zoom) mundo.map.easeTo({ zoom: mundo.map.getZoom() + (+ds.zoom > 0 ? 1 : -1), duration: 300 }); else mundo.map.easeTo({ bearing: 0, duration: 400 }); return; }
    if (ds.zoom || ds.girar || ds.norte) { var vz = vis.visor(), cx = vz.clientWidth / 2, cy = vz.clientHeight / 2;
      if (ds.zoom) vis.mexer(cx, cy, +ds.zoom > 0 ? 1.6 : 1 / 1.6, 0); else if (ds.girar) vis.mexer(cx, cy, 1, 45); else vis.mexer(cx, cy, 1, -vis.r); return; }
    if (ds.pin) { if (ds.pin === 'camping') return lugarPorId('camping') ? folhaLugar('camping') : abrirPalco('camping'); return focarPalco(ds.pin); }
    if (ds.pchip) return focarPalco(ds.pchip);
    if (ds.palco) return abrirPalco(ds.palco);
    if (ds.dia) { D.dia = ds.dia; gravar(); return redesenhar(); }
    if (ds.pqNota || ds.pqUsou || ds.pqOutro) return pesquisaToque(ds);
    if (ds.marcar) { var bq = $('#busca') ? $('#busca').value : ''; var yAntes = window.scrollY, msg = marcarDJ(ds.marcar); redesenhar(); if (bq && $('#busca')) { $('#busca').value = bq; buscar(bq); } if (yAntes) window.scrollTo(0, yAntes); if (msg) aviso(msg); return; }
    if (ds.editar) return folhaDJ(ds.editar);
    if (t.closest('.it-ck[data-arrastou]')) return;
    if (ds.itensGrupo) return abrirGrupoItens(ds.itensGrupo);
    if (ds.itensModo) return trocarModoItens(ds.itensModo);
    if (ds.check) { var c = ds.check.split(':'); D[c[0]][+c[1]].ok = !D[c[0]][+c[1]].ok; gravar(); return redesenhar(); }
    if (ds.sub) { D.videos[+ds.sub].sub = !D.videos[+ds.sub].sub; gravar(); return redesenhar(); }
    if (ds.del && ds.del.indexOf('itens:') === 0 && itensGrupo) return apagarItem(+ds.del.split(':')[1]);
    if (ds.del) { var d = ds.del.split(':'); if (confirm('Apagar "' + D[d[0]][+d[1]].t + '"?')) { D[d[0]].splice(+d[1], 1); gravar(); redesenhar(); } return; }
    if (ds.add) { var inp = $('#novo-' + ds.add), v = inp.value.trim(); if (v) { D[ds.add].push(ds.add === 'videos' ? { t: v, ok: false, sub: false } : ds.add === 'itens' ? { t: v, ok: false, g: itensGrupo || grupoItem(v) } : { t: v, ok: false }); gravar(); redesenhar(); $('#novo-' + ds.add).focus(); } return; }
    if (ds.marco !== undefined) { var p = D.pinos[+ds.marco]; if (confirm('Apagar o ponto "' + p.nome + '"?')) { D.pinos.splice(+ds.marco, 1); gravar(); redesenhar(); } return; }
    if (ds.alvo) { bus.alvo = ds.alvo; return desenharBussola(); }
    if (ds.cat) { D.catGasto = ds.cat; gravar(); var vg = $('#valor-gasto').value, dg = $('#desc-gasto').value; redesenhar(); $('#valor-gasto').value = vg; $('#desc-gasto').value = dg; return; }
    if (ds.produto) { var pr = ds.produto.split(':'), pp = patros().filter(function (x) { return x.id === pr[0]; })[0], qq = pp && pp.produtos && pp.produtos[+pr[1]]; if (!qq) return;
      D.gastos.push({ id: novoId(), v: qq.valor, desc: qq.nome, cat: qq.cat || 'outros', t: Date.now(), patro: pp.id }); contar('patroUso', pp.id); gravar(); redesenhar(); return aviso('−' + reais(qq.valor) + ' · ' + qq.nome + ' · saldo ' + reais(saldoAtual())); }
    if (ds.rapido) { var vr = +ds.rapido, cr = CATS.filter(function (c) { return c[0] === (D.catGasto || 'outros'); })[0]; D.gastos.push({ id: novoId(), v: vr, desc: '', cat: D.catGasto || 'outros', t: Date.now() }); gravar(); redesenhar(); return aviso('−' + reais(vr) + ' · ' + cr[1] + ' · saldo ' + reais(saldoAtual())); }
    if (ds.tirarGasto) { if (confirm('Apagar este gasto?')) { D.gastos = D.gastos.filter(function (g) { return g.id !== ds.tirarGasto; }); gravar(); redesenhar(); } return; }
    if (ds.tirarAjuste) { if (confirm('Apagar este saldo conferido?')) { D.ajustes = D.ajustes.filter(function (g) { return g.id !== ds.tirarAjuste; }); gravar(); redesenhar(); } return; }
    if (ds.tirarCarga) { if (confirm('Apagar esta carga?')) { D.cargas = D.cargas.filter(function (g) { return g.id !== ds.tirarCarga; }); gravar(); redesenhar(); } return; }
    if (ds.tirarTake) { if (confirm('Apagar este take?')) { D.takes = D.takes.filter(function (g) { return g.id !== ds.tirarTake; }); gravar(); redesenhar(); } return; }
    if (ds.takePalco) { D.takeTmp.palco = ds.takePalco; [].forEach.call(document.querySelectorAll('[data-take-palco]'), function (b) { b.classList.toggle('on', b === t); }); return; }
    if (ds.takeNota) { D.takeTmp.nota = +ds.takeNota; [].forEach.call(document.querySelectorAll('[data-take-nota]'), function (b) { b.classList.toggle('on', b === t); }); return; }
    if (ds.selAmigo !== undefined) { var am = D.amigos[+ds.selAmigo]; am.sms = am.sms === false; gravar(); var ck = t.querySelector('.check'); ck.classList.toggle('on', am.sms !== false); ck.innerHTML = am.sms !== false ? ic('check') : ''; return; }
    if (ds.amigoPos) return folhaAmigoPos(ds.amigoPos);
    if (ds.amigoMapa) { var amp = D.posAmigos[ds.amigoMapa]; fecharFolha(); if (D.aba !== 'mapa') irAba('mapa'); if (amp) (function esp(k) { if (!mundo.map || !mundo.map.isStyleLoaded()) { if (k < 60) setTimeout(function () { esp(k + 1); }, 150); return; } mundo.map.easeTo({ center: [amp.lon, amp.lat], zoom: Math.max(mundo.map.getZoom(), 16), duration: 700 }); })(0); return; }
    if (ds.grupoTirar !== undefined) { var gt = D.amigos[+ds.grupoTirar]; if (!(gt.nome || gt.tel) || confirm('Tirar ' + (gt.nome || 'este amigo') + ' do grupo?')) { D.amigos.splice(+ds.grupoTirar, 1); gravar(); folhaGrupo(); } return; }
    if (ds.tirarContato !== undefined) { var ac = D.amigos[+ds.tirarContato]; if (confirm('Tirar ' + (ac.nome || 'este amigo') + ' da lista?')) { D.amigos.splice(+ds.tirarContato, 1); gravar(); redesenhar(); } return; }
    if (ds.tirarLista) { if (confirm('Tirar a lista de ' + ds.tirarLista + '?')) { delete D.listas[ds.tirarLista]; gravar(); redesenhar(); } return; }
    if (ds.tirarAmigo) { if (!confirm('Apagar a posição de ' + ds.tirarAmigo + '?')) return; delete D.posAmigos[ds.tirarAmigo]; gravar(); fecharFolha(); return redesenhar(); }
    if (ds.modo) { D.viagem.modo = ds.modo; gravar(); calcViagem(); folhaViagem(); return redesenhar(); }
    if (ds.roleTag) return tirarFoto(ds.roleTag);
    if (ds.foto) return folhaFoto(ds.foto);
    if (ds.fotoTag) { var ft = ds.fotoTag.split(':'), rf = D.role.filter(function (x) { return x.id === ft[0]; })[0]; if (rf) { rf.tag = rf.tag === ft[1] ? '' : ft[1]; gravar(); folhaFoto(rf.id); redesenhar(); } return; }
    if (ds.apagarFoto) { if (confirm('Apagar esta foto?')) { D.role.forEach(function (x) { if (x.id === ds.apagarFoto && x.env === true) { D.fotoApagarPend = (D.fotoApagarPend || []).concat(x.id); setTimeout(enviarFotos, 500); } }); D.role = D.role.filter(function (x) { return x.id !== ds.apagarFoto; }); fotoApagar(ds.apagarFoto); gravar(); fecharEspecial(); redesenhar(); } return; }
    if (ds.verFoto) { var rv = D.role.filter(function (x) { return x.id === ds.verFoto; })[0]; fecharEspecial(); irAba('mapa'); if (rv && rv.lat) setTimeout(function () { if (mundo.map) mundo.map.easeTo({ center: [rv.lon, rv.lat], zoom: 17, duration: 700 }); var vz = $('#visor'); if (vz) vz.scrollIntoView({ block: 'center' }); }, 700); return; }
    if (ds.tema) { try { localStorage.setItem('festoff-tema', ds.tema); } catch (e) {} aplicarTema(); folhaTema(); return; }
    if (ds.mover) { D.sel = ds.mover; gravar(); fecharFolha(); modo = { tipo: 'posicao', texto: 'Toque no mapa onde fica o <b>' + esc(palco(ds.mover).nome) + '</b>' }; redesenhar(); return; }
    if (ds.lugar) return folhaLugar(ds.lugar);
    if (ds.mlTipo) { ml.tipo = ds.mlTipo; return desenharML(); }
    if (ds.lugNome) { var xn = lugarPorId(ds.lugNome), nn = xn && prompt('Nome do lugar:', xn.nome); if (nn == null || !nn.trim()) return; if (ds.lugNome === 'camping') D.campingNome = nn.trim(); else if (ds.lugNome === 'encontro') D.encontroNome = nn.trim(); else D.lugares.forEach(function (q) { if ('l:' + q.id === ds.lugNome) q.nome = nn.trim(); }); gravar(); fecharFolha(); redesenhar(); return aviso('Nome trocado'); }
    if (ds.lugAqui) { var xa = lugarPorId(ds.lugAqui); return lerGPSagora(function (g) { salvarLugar(xa.tipo, '', g, xa.id); fecharFolha(); redesenhar(); aviso(xa.nome + ': agora é onde você está' + (g.prec ? ' (±' + Math.round(g.prec) + ' m)' : '')); }); }
    if (ds.lugMapa) { var xm = lugarPorId(ds.lugMapa); return escolherNoMapa(xm.tipo, '', xm.id); }
    if (ds.lugApagar) { var xd = lugarPorId(ds.lugApagar); if (xd && confirm('Apagar "' + xd.nome + '"?')) { apagarLugar(ds.lugApagar); fecharFolha(); redesenhar(); aviso('Apagado'); } return; }
    if (ds.tipo) {
      fecharFolha();
      if (ds.tipo === 'posicao') modo = { tipo: 'posicao', texto: 'Toque no mapa onde fica o <b>' + esc(palco(D.sel).nome) + '</b>' };
      else { var nome = ds.tipo === 'encontro' ? 'Encontro' : ds.tipo === 'barraca' ? 'Nosso camping' : (prompt('Nome do ponto (ex.: Banheiro, Comida):') || '').trim(); if (!nome) return; modo = { tipo: 'pino', sub: ds.tipo, nome: nome, texto: 'Toque no mapa onde fica: <b>' + esc(nome) + '</b>' }; }
      return redesenhar();
    }
    switch (ds.acao) {
      case 'fechar': return fecharFolha();
      case 'guia': return abrirGuia(ds.sec);
      case 'tutorial': return abrirTour();
      case 'mandar-lista': return mandarLista();
      case 'colar-lista': return folhaColarLista();
      case 'ler-lista': return lerLista();
      case 'gasto': return anotarGasto();
      case 'carga': return folhaCarga();
      case 'meu-saldo': return folhaSaldo();
      case 'salvar-saldo': var txs = $('#valor-saldo').value; if (!txs.trim()) return aviso('Digite o valor'); var vs = numero(txs); D.ajustes.push({ id: novoId(), abs: vs, t: Date.now() }); gravar(); fecharFolha(); redesenhar(); return aviso('Saldo conferido: ' + reais(vs));
      case 'salvar-carga': var vc = numero($('#valor-carga').value); if (!vc) return aviso('Digite o valor'); D.cargas.push({ id: novoId(), v: vc, t: Date.now() }); gravar(); fecharFolha(); redesenhar(); return aviso('Carga de ' + reais(vc) + ' anotada');
      case 'marcar-take': return folhaTake();
      case 'role-foto': return tirarFoto('');
      case 'role-insta': return window.open('https://instagram.com/festoff.app', '_blank');
      case 'retrospectiva': return retrospectiva();
      case 'salvar-take': return salvarTake();
      case 'copiar-takes': return copiarTakes();
      case 'mandar-sms': return mandarSMS();
      case 'mandar-outro': return lerGPSagora(function (g) { var tx = textoPosicao(g); if (navigator.share) navigator.share({ text: tx }).catch(function () {}); else compartilhar(tx, 'Copiado: cole na conversa'); });
      case 'grupo': return folhaGrupo();
      case 'grupo-add': D.amigos.push({ nome: '', tel: '' }); gravar(); return folhaGrupo(true);
      case 'grupo-ok': fecharFolha(); return redesenhar();
      case 'grupo-agenda': try { navigator.contacts.select(['name', 'tel'], { multiple: true }).then(function (l) { (l || []).forEach(function (c) { var nm = (c.name || [])[0] || '', tl = (c.tel || [])[0] || ''; if (nm || tl) D.amigos.push({ nome: nm, tel: tl }); }); D.amigos = D.amigos.filter(function (x) { return x.nome || x.tel; }); gravar(); folhaGrupo(); }).catch(function () {}); } catch (e) {} return;
      case 'combinado': abrirFolha('<h2>Combinado do grupo</h2><p>O que vocês fazem se alguém se perder?</p><label class="campo"><textarea id="combinado" style="min-height:90px" placeholder="Ex.: todo mundo no ponto de encontro nas horas cheias.">' + esc(D.combinado || '') + '</textarea></label><button class="btn largo" data-acao="grupo-ok">Salvar</button>'); return;
      case 'marcar-encontro': return folhaMarcarLugar('encontro');
      case 'marcar-camping': return folhaMarcarLugar('camping');
      case 'enviar-sms': return enviarSMS();
      case 'add-amigo': D.amigos.push({ nome: '', tel: '' }); gravar(); redesenhar(); var novos = document.querySelectorAll('[data-amigo$=":nome"]'); if (novos.length) { novos[novos.length - 1].focus(); novos[novos.length - 1].scrollIntoView({ block: 'center' }); } return;
      case 'colar-pos': return folhaColarPos();
      case 'ler-pos': return lerPos();
      case 'estou-camping': return estouNoCamping();
      case 'estou-encontro': return estouNoEncontro();
      case 'bussola': return abrirBussola(ds.destino);
      case 'ver-aviso': return mostrarAvisos(ds.av);
      case 'ativar-push': return ativarPush();
      case 'envio-sim': D.fotoEnvio = true; gravar(); fecharEspecial(); redesenhar(); aviso('Combinado: quando tiver internet, as fotos vão sozinhas ✓'); enviarFotos(); return;
      case 'envio-nao': D.fotoEnvio = false; gravar(); fecharEspecial(); redesenhar(); return;
      case 'envio-mudar': if (D.fotoEnvio) { if (!confirm('Parar de mandar suas fotos pro FestOff? As que já foram continuam lá.')) return; D.fotoEnvio = false; } else D.fotoEnvio = true; gravar(); redesenhar(); enviarFotos(); return;
      case 'push-sim': fecharEspecial(); redesenhar(); ativarPush(); return proximaPergunta(1800);
      case 'push-nao': fecharEspecial(); redesenhar(); return proximaPergunta();
      case 'gps-sim': D.gpsPerguntado = true; gravar(); fecharEspecial(); navigator.geolocation.getCurrentPosition(function (g) { gps = { lat: g.coords.latitude, lon: g.coords.longitude, prec: g.coords.accuracy, t: Date.now() }; D.gpsLigado = true; gravar(); aviso('Localização liberada ✓'); proximaPergunta(900); }, function () { aviso('Sem localização por enquanto: dá pra liberar depois no mapa'); proximaPergunta(1500); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }); return;
      case 'perm-sim': return permitirTudo();
      case 'perm-nao': pendentes().forEach(function (x) { if (x[0] === 'push') D.pushPerguntado = true; if (x[0] === 'gps') D.gpsPerguntado = true; }); gravar(); fecharEspecial(); redesenhar(); return proximaPergunta();
      case 'gps-nao': D.gpsPerguntado = true; gravar(); fecharEspecial(); return proximaPergunta();
      case 'fechar-push': D.pushFechado = true; gravar(); return redesenhar();
      case 'aviso-ok': return avisoOk(ds.av);
      case 'ligar-bussola': return ligarBussola();
      case 'me-ache': return abrirMeAche();
      case 'fechar-especial': return fecharEspecial();
      case 'fechar-pagina': fecharPagina(); return redesenhar();
      case 'viagem': return folhaViagem();
      case 'salvar-viagem': D.viagem.ida = $('#v-ida').value; D.viagem.volta = $('#v-volta').value; if (D.viagem.ida && D.viagem.volta && D.viagem.volta < D.viagem.ida) return aviso('A volta está antes da ida'); gravar(); calcViagem(); folhaViagem(); redesenhar(); return aviso('Viagem salva');
      case 'agenda-viagem': return agendaViagem();
      case 'ver-palco': return verPalco();
      case 'itens-voltar': return abrirGrupoItens(null);
      case 'novo-dj': return folhaDJ(null, ds.palcoDj);
      case 'colar': return folhaColar(ds.palcoDj);
      case 'importar-lista': return importarLista(ds.palcoDj);
      case 'salvar-dj': return salvarDJ(ds.id);
      case 'apagar-dj': if (confirm('Apagar este DJ?')) { if (D.meus[ds.id]) marcarDJ(ds.id); D.apagados[ds.id] = true; gravar(); fecharFolha(); redesenhar(); } return;
      case 'copiar-agenda': return copiarAgenda();
      case 'tirar-agenda': { var dt = djPorId(ds.id); if (dt && dt.comeco) agendaDJs([dt], true); return ehAndroid ? null : aviso('Toque em “Desmarcar evento”'); }
      case 'alarmes-todos': { var fl = meusDJs().filter(function (d) { return d.comeco && d.fimData > new Date(); }), fz = fl.filter(function (d) { return !D.alarmes[d.id]; }); if (!fz.length) fz = fl; fz.forEach(function (d) { D.alarmes[d.id] = 1; }); gravar(); agendaDJs(fz, false, true); redesenhar(); return (ehIOS || ehAndroid) ? null : aviso('Abrindo a agenda: toque em "Adicionar"'); }
      case 'gps': ligarGPS(function () { atualizarMapa(); aviso(transf() ? 'GPS ligado' : 'GPS ligado. Falta encaixar no mapa (veja "Como funciona").'); }); return aviso('Procurando o GPS…');
      case 'seguir': D.seguir = !D.seguir; gravar(); if (D.seguir) { ligarBussola(); ligarGPS(function () { atualizarMapa(); var e1 = ondeEstou(); if (e1 && e1.gps) vis.centrar(e1.x, e1.y); }); var e2 = ondeEstou(); if (e2 && e2.gps) vis.centrar(e2.x, e2.y); } redesenhar(); return aviso(D.seguir ? 'O mapa vai acompanhar você' : 'Mapa livre');
      case 'calibrar': ligarGPS(); modo = mapaPadrao() ? { tipo: 'calib', texto: 'Toque no mapa <b>exatamente onde você está</b> agora' } : { tipo: 'calib', texto: (D.calib.length === 1 ? '2º ponto: ' : '1º ponto: ') + 'toque no mapa exatamente onde você está agora' }; return redesenhar();
      case 'como-chegar': return folhaComoChegar();
      case 'ajuda-gps': return folhaAjudaGPS();
      case 'zerar-gps': D.calib = []; D.ajusteGPS = null; gravar(); fecharFolha(); redesenhar(); return aviso('Encaixe apagado');
      case 'tema': return folhaTema();
      case 'pq-enviar': return pesquisaEnviar();
      case 'pq-fechar': fecharEspecial(); return redesenhar();
      case 'buscar-dj': { irAba('prog'); var bx = $('#busca'); if (bx) { bx.scrollIntoView({ block: 'center' }); bx.focus(); } return; }
      case 'ver-eu': return verOndeEstou();
      case 'marcar': return folhaMarcar();
      case 'mover-palco': return folhaMoverPalco();
      case 'tela-cheia': if (escolha) return sairEscolha(); setTimeout(sincronizarHistorico, 0); mapaCheio = !mapaCheio; corBarra(); document.body.classList.toggle('mapa-cheio', mapaCheio); travarRolagem(mapaCheio); redesenhar(); setTimeout(function () { if (mundo.map) mundo.map.resize(); var v = $('#visor'); if (v && !mapaCheio) v.scrollIntoView({ block: 'center' }); }, 60); return;
      case 'cancelar': modo = null; return redesenhar();
      case 'marcar-lugar': return folhaMarcarLugar();
      case 'fechar-mini': miniPalco = null; return redesenhar();
      case 'ml-aqui': var nm1 = ($('#ml-nome') || {}).value || '', t1 = ml.tipo; return lerGPSagora(function (g) { salvarLugar(t1, nm1, g); fecharFolha(); redesenhar(); aviso(LUG_IC[t1] + ' Marcado onde você está' + (g.prec ? ' (±' + Math.round(g.prec) + ' m)' : '')); });
      case 'ml-mapa': return escolherNoMapa(ml.tipo, ($('#ml-nome') || {}).value || '');
      case 'mira-cancelar': return sairEscolha();
      case 'mira-salvar': if (!escolha || !mundo.map) return sairEscolha(); var cc = mundo.map.getCenter(), es = escolha; salvarLugar(es.tipo, es.nome, { lat: cc.lat, lon: cc.lng }, es.id); sairEscolha(); return aviso(LUG_IC[es.tipo] + ' ' + (es.nome || LUG_NOME[es.tipo]) + ' marcado');
      case 'org': if (D.org) { if (confirm('Sair do modo organizador?')) { D.org = false; gravar(); fecharFolha(); redesenhar(); } return; } var sj = prompt('Senha do organizador:'); if (sj == null) return; if (hashTxt(sj.trim().toLowerCase()) === SENHA_ORG) { D.org = true; gravar(); fecharFolha(); redesenhar(); return aviso('Modo organizador ligado'); } return aviso('Senha errada');
      case 'foto-mapa': return $('#foto-mapa').click();
      case 'exportar': return exportar();
      case 'importar': return folhaImportar();
      case 'fazer-importar': return fazerImportar();
    }
  });
  $('#fundo-folha').addEventListener('click', fecharFolha);
  document.addEventListener('change', function (ev) { if (ev.target.id === 'foto-mapa') fotoMapa(ev.target.files[0]); });
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'combinado') { D.combinado = t.value; gravar(); }
    if (t.id === 'meu-nome') { D.meuNome = t.value; gravar(); }
    if (t.id === 'busca') buscar(t.value);
    if (t.id === 'busca-palco') { var q = semAcento(t.value.trim()); [].forEach.call(document.querySelectorAll('#lista-palco .dj-filtro'), function (e) { e.hidden = !!q && e.dataset.nome.indexOf(q) < 0; }); }
    if (t.dataset && t.dataset.amigo) { var a = t.dataset.amigo.split(':'); D.amigos[+a[0]][a[1]] = t.value; gravar(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && (ev.target.id === 'valor-gasto' || ev.target.id === 'desc-gasto')) { anotarGasto(); return; } if (ev.key === 'Enter' && ev.target.id === 'take-frase') { salvarTake(); return; } if (ev.key === 'Enter' && ev.target.id && ev.target.id.indexOf('novo-') === 0) { var b = $('[data-add="' + ev.target.id.slice(5) + '"]'); if (b) b.click(); } });

  /* ---------- aviso silencioso na hora do set (com o app aberto) ---------- */
  var avisados = {};
  function vigiarSets() {
    var agora = new Date();
    meusDJs().forEach(function (d) {
      if (!d.comeco || avisados[d.id]) return; var ms = d.comeco - agora;
      if (ms > -2 * 60000 && ms <= 5 * 60000) { avisados[d.id] = 1; var tt = d.nome + (ms > 60000 ? ' começa em ' + falta(ms) : ' vai começar'), cc = palco(d.palco).nome;
        aviso(tt + ' · ' + cc); som('aviso');
        // aviso silencioso (sem alarme), se o celular deixar
        try { if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) navigator.serviceWorker.ready.then(function (r) { r.showNotification(tt, { body: cc, silent: true, tag: 'set-' + d.id, icon: 'icones/mandala-192.png' }); }); } catch (e) {} }
    });
  }

  /* ---------- instalar (Android) ---------- */
  var instalar = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); instalar = e; });
  document.addEventListener('click', function (ev) { var t = ev.target.closest('[data-acao="instalar"]'); if (t && instalar) { instalar.prompt(); instalar = null; fecharFolha(); } });

  /* ---------- avisos da organização: baixados quando tem internet, guardados para ver offline ---------- */
  var CHAVE_AV = CHAVE + '-avisos';
  D.avVistos = D.avVistos || {};
  function avisosValidos() {
    var l = (ler(CHAVE_AV) || []).slice(), hoje = isoDia(new Date());
    if (DEMO && !l.length) l.push({ id: 'demo-aviso', titulo: 'Aviso de exemplo', texto: 'É assim que a organização fala com todo mundo: o aviso aparece quando a pessoa abre o app e depois fica no carrossel do início, mesmo sem internet.', data: hoje });
    return l.filter(function (a) { return a && a.id && a.titulo && (!a.ate || a.ate >= hoje); });
  }
  function avisosNovos() { return avisosValidos().filter(function (a) { return !D.avVistos[a.id]; }); }
  function buscarAvisos() {
    if (!U.avisos || !window.fetch || navigator.onLine === false) return;
    fetch(U.avisos + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !Array.isArray(j.avisos)) return;
      var antes = JSON.stringify(ler(CHAVE_AV) || []); try { localStorage.setItem(CHAVE_AV, JSON.stringify(j.avisos)); } catch (e) {}
      if (antes === JSON.stringify(j.avisos)) return;
      if (avisosNovos().length) mostrarAvisos(); else if ($('#pagina').hidden && $('#folha').hidden) redesenhar();
    }).catch(function () {});
  }
  function mostrarAvisos(id) {
    var lista = id ? avisosValidos().filter(function (a) { return a.id === id; }) : avisosNovos(); if (!lista.length) return;
    if (!id && (!$('#pagina').hidden || !$('#folha').hidden)) return; // não atrapalha quem está no meio de alguma coisa
    var a = lista[0], resto = id ? 0 : lista.length - 1, pg = $('#pagina');
    pg.className = 'pagina tela-aviso';
    pg.innerHTML = '<div class="aviso-tela">' + (a.foto ? '<img class="aviso-foto" src="' + esc(a.foto) + '" alt="">' : '<img class="aviso-marca" src="icones/mandala-192.png" alt="">') +
      '<p class="aviso-rot">Aviso · ' + esc(U.festival || 'festival') + (a.data ? ' · ' + diaCurto(a.data) : '') + '</p><h1>' + esc(a.titulo) + '</h1><p class="aviso-txt">' + esc(a.texto || '') + '</p>' +
      '<button class="btn largo" data-acao="aviso-ok" data-av="' + esc(a.id) + '">' + (resto ? 'Próximo aviso (' + resto + ')' : 'Entendi') + '</button>' +
      '<p class="cinza" style="font-size:12px;text-align:center;margin-top:10px">Fica guardado no carrossel do início, mesmo sem internet.</p></div>';
    pg.hidden = false; pg.scrollTop = 0;
  }
  /* ---------- formulário pós-festival: aparece a partir do último dia (U.pesquisaDe), no máximo 2 vezes ---------- */
  var USO_OPC = [['mapa', 'Mapa'], ['lineup', 'Line-up'], ['alarme', 'Alarme do DJ'], ['amigos', 'Amigos'], ['gastos', 'Gastos'], ['itens', 'Itens'], ['guia', 'Guia'], ['bussola', 'Bússola'], ['fotos', 'Meu rolê']];
  var pesq = { nota: 0, usou: {}, outro: '' };
  function pesquisaHora() { var de = U.pesquisaDe || (U.dias && U.dias[U.dias.length - 1]); return !!(de && U.id && isoDia(new Date()) >= de && !D.pesquisaFeita && (D.pesquisaVezes || 0) < 2); }
  function mostrarPesquisa(forcar) {
    if (!forcar && (!pesquisaHora() || !$('#pagina').hidden || !$('#folha').hidden)) return;
    if (!forcar) { D.pesquisaVezes = (D.pesquisaVezes || 0) + 1; gravar(); }
    var pg = $('#pagina'); pg.className = 'pagina tela-aviso';
    pg.innerHTML = '<div class="aviso-tela pesquisa"><img class="aviso-marca" src="icones/mandala-192.png" alt=""><p class="aviso-rot">1 minutinho · ' + esc(U.nomeCurto || U.festival || 'festival') + '</p><h1>Como foi o festival com o FestOff?</h1>' +
      '<p class="aviso-txt">Sua resposta ajuda a melhorar o app pro próximo rolê. É anônima, a não ser que você deixe seu contato.</p>' +
      '<p class="pq-t">Que nota você dá pro app?</p><div class="pq-notas">' + [1, 2, 3, 4, 5].map(function (n) { return '<button data-pq-nota="' + n + '"' + (pesq.nota >= n ? ' class="on"' : '') + ' aria-label="Nota ' + n + '">★</button>'; }).join('') + '</div>' +
      '<p class="pq-t">O que você mais usou?</p><div class="pq-chips">' + USO_OPC.map(function (o) { return '<button data-pq-usou="' + o[0] + '"' + (pesq.usou[o[0]] ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>' +
      '<p class="pq-t">Usaria o FestOff em outro festival?</p><div class="pq-chips">' + [['sim', 'Sim'], ['talvez', 'Talvez'], ['nao', 'Não']].map(function (o) { return '<button data-pq-outro="' + o[0] + '"' + (pesq.outro === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>' +
      '<p class="pq-t">O que faltou no app?</p><textarea id="pq-faltou" maxlength="800" rows="3" placeholder="Opcional"></textarea>' +
      '<p class="pq-t">Quer deixar um comentário?</p><textarea id="pq-coment" maxlength="800" rows="3" placeholder="Opcional"></textarea>' +
      '<p class="pq-t">Seu Instagram ou WhatsApp, se quiser que a gente fale com você</p><input id="pq-contato" type="text" maxlength="120" placeholder="Opcional">' +
      '<button class="btn largo" data-acao="pq-enviar" style="margin-top:8px">Enviar</button><button class="btn largo contorno-escuro" data-acao="pq-fechar">Agora não</button></div>';
    pg.hidden = false; pg.scrollTop = 0;
  }
  function pesquisaToque(ds) {
    var pg = $('#pagina'), y = pg.scrollTop, f = $('#pq-faltou') ? $('#pq-faltou').value : '', co = $('#pq-coment') ? $('#pq-coment').value : '', ct = $('#pq-contato') ? $('#pq-contato').value : '';
    if (ds.pqNota) pesq.nota = +ds.pqNota; if (ds.pqUsou) pesq.usou[ds.pqUsou] = !pesq.usou[ds.pqUsou]; if (ds.pqOutro) pesq.outro = ds.pqOutro;
    mostrarPesquisa(true); $('#pq-faltou').value = f; $('#pq-coment').value = co; $('#pq-contato').value = ct; pg.scrollTop = y;
  }
  function pesquisaEnviar() {
    var r = { nota: pesq.nota || null, usou: Object.keys(pesq.usou).filter(function (k) { return pesq.usou[k]; }), outro: pesq.outro || null,
      faltou: ($('#pq-faltou') || {}).value || '', comentario: ($('#pq-coment') || {}).value || '', contato: ($('#pq-contato') || {}).value || '' };
    D.pesquisaPend = r; D.pesquisaFeita = true; gravar(); fecharEspecial(); redesenhar();
    aviso(navigator.onLine === false ? 'Valeu! Sua resposta vai quando tiver internet' : 'Valeu pela resposta!'); enviarPesquisa();
  }
  function enviarPesquisa() {
    if (!D.pesquisaPend || DEMO || !U.id || !window.fetch || navigator.onLine === false) return; var a = aparelho(); if (!a) return;
    try { fetch(RELATORIO + '/pesquisa', { method: 'POST', body: JSON.stringify({ f: U.id, a: a, r: D.pesquisaPend }), headers: { 'Content-Type': 'text/plain' }, keepalive: true }).then(function (x) { if (x.ok) { D.pesquisaPend = null; gravar(); } }).catch(function () {}); } catch (e) {}
  }
  function avisoOk(id) { contar('avisoLido'); D.avVistos[id] = true; gravar(); fecharEspecial(); if (avisosNovos().length) mostrarAvisos(); else redesenhar(); }

  /* ---------- abertura animada: toda vez que o app abre do zero (voltar com ele ainda aberto não repete),
     em qualquer aparelho. Quem pediu "reduzir movimento" no celular vê uma versão suave, só aparecendo e sumindo. ---------- */
  function abertura() {
    try { if (sessionStorage.getItem('festoff-sem-abertura')) { sessionStorage.removeItem('festoff-sem-abertura'); return; } } catch (e) {}
    var calmo = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var ov = document.createElement('div'); ov.id = 'abertura';
    var fundo = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#fff'; ov.style.background = fundo;
    if (calmo) {
      ov.innerHTML = '<img class="ab-logo" src="icones/mandala-transparente-512.png" alt="">'; document.body.appendChild(ov);
      ov.animate([{ opacity: 1 }, { opacity: 1, offset: .6 }, { opacity: 0 }], { duration: 900, easing: 'ease-in', fill: 'forwards' });
      setTimeout(function () { ov.remove(); }, 950); return;
    }
    ov.innerHTML = '<i class="ab-anel"></i><img class="ab-logo" src="icones/mandala-transparente-512.png" alt="">';
    document.body.appendChild(ov);
    var logo = ov.querySelector('.ab-logo'), anel = ov.querySelector('.ab-anel'), alvo = document.querySelector('.logo-up');
    if (alvo) alvo.style.opacity = '0';
    // 1. a mandala aparece no meio (sem girar)
    logo.animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1.04)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    // 2. o brilho circular sai pela tela
    anel.animate([{ transform: 'scale(.4)', opacity: .95 }, { transform: 'scale(3.4)', opacity: 0 }], { duration: 750, delay: 250, easing: 'ease-out', fill: 'forwards' });
    // 3. a mandala vai pro quadradinho do topo
    setTimeout(function () {
      var r = logo.getBoundingClientRect(), t = alvo && alvo.getBoundingClientRect();
      var fim = t && t.width ? 'translate(' + (t.left + t.width / 2 - (r.left + r.width / 2)) + 'px,' + (t.top + t.height / 2 - (r.top + r.height / 2)) + 'px) scale(' + (t.width * .87 / r.width) + ')' : 'scale(.6)';
      logo.animate([{ transform: 'none' }, { transform: fim }], { duration: 460, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
      ov.animate([{ backgroundColor: fundo }, { backgroundColor: 'transparent' }], { duration: 400, delay: 80, easing: 'ease-in', fill: 'forwards' });
      if (alvo) setTimeout(function () { alvo.style.transition = 'opacity .15s'; alvo.style.opacity = '1'; }, 390);
      setTimeout(function () { if (alvo) { alvo.style.opacity = ''; alvo.style.transition = ''; } ov.remove(); }, 540);
    }, 800);
  }

  /* ---------- começar ---------- */
  [].forEach.call(document.querySelectorAll('.abas i[data-i]'), function (i) { i.innerHTML = ic(i.dataset.i); });
  // abriu do zero (fechou o app de vez): começa no Início. Recarga da atualização automática: fica onde estava.
  var recargaAtualizacao = false; try { recargaAtualizacao = !!sessionStorage.getItem('festoff-sem-abertura'); } catch (e) {}
  if (!recargaAtualizacao) { D.aba = 'inicio'; mapaCheio = false; }
  D.paginaPalco = null; redesenhar();
  abertura();
  // pergunta dos avisos, tour e avisos novos só depois que a pessoa entra no festival (não por cima da tela de escolher festival)
  function depoisDeEntrar(fn) {
    if (!document.body.classList.contains('com-hub')) return fn();
    var ob = new MutationObserver(function () { if (!document.body.classList.contains('com-hub')) { ob.disconnect(); setTimeout(fn, 120); } });
    ob.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  // sem esperar à toa: aparece assim que a animação de abertura termina (ou na hora, se não teve abertura)
  function quandoAberturaAcabar(fn) { (function ver() { if (document.getElementById('abertura')) setTimeout(ver, 50); else fn(); })(); }
  setTimeout(function () { depoisDeEntrar(function () { quandoAberturaAcabar(function () { proximaPergunta(40); }); }); }, 0);
  // o mapa é pesado (motor do mapa + contorno do mundo): já deixa tudo pronto sem pressa, logo depois que o app abre,
  // assim, ao tocar em Mapa, ele só precisa desenhar
  setTimeout(function () { var ir = function () { if (temMundo() && !usaMundo()) carregarMundo(function () { try { import('./modelos3d.js').catch(function () {}); } catch (e) {} }); }; if (window.requestIdleCallback) requestIdleCallback(ir, { timeout: 3000 }); else ir(); }, 2500);
  /* ---------- botão VOLTAR do Android (e voltar do navegador) ----------
     Cada tela aberta (aba, janela de baixo, página, mapa em tela cheia) vira um passo no histórico.
     Voltar fecha o que está por cima ou volta para a tela anterior, em vez de sair do app. */
  var hist = { restaurando: false, ignorarPop: 0, t: null };
  function retrato() {
    var f = $('#folha'), pg = $('#pagina'), pagAberta = pg && !pg.hidden;
    return { festoff: 1, aba: D.aba || 'inicio', folha: f && !f.hidden ? f.innerHTML : null,
      pag: pagAberta ? (D.paginaPalco && pg.querySelector('.capa') ? { palco: D.paginaPalco } : { outro: 1 }) : null, cheio: !!mapaCheio, ig: D.aba === 'itens' && itensGrupo ? itensGrupo : null };
  }
  function camadas(r) { return (r.folha ? 1 : 0) + (r.pag ? 1 : 0) + (r.cheio ? 1 : 0) + (r.ig ? 1 : 0); }
  function sincronizarHistorico() {
    if (!hist || hist.restaurando || !window.history || !history.pushState) return;
    clearTimeout(hist.t); hist.t = setTimeout(function () {
      if (hist.restaurando) return;
      var agora = retrato(), antes = history.state && history.state.festoff ? history.state : null;
      if (!antes) return history.replaceState(agora, '');
      if (agora.aba !== antes.aba || camadas(agora) > camadas(antes) || (camadas(agora) === camadas(antes) && ((agora.folha && antes.folha && agora.folha !== antes.folha) || (agora.pag && antes.pag && JSON.stringify(agora.pag) !== JSON.stringify(antes.pag))))) return history.pushState(agora, '');
      if (camadas(agora) < camadas(antes)) { hist.ignorarPop++; history.back(); return; } // fechou pelo botão do app: tira o passo do histórico
      history.replaceState(agora, '');
    }, 30);
  }
  function restaurar(r) {
    hist.restaurando = true;
    try {
      r = r && r.festoff ? r : { aba: 'inicio' };
      if (r.aba !== D.aba) irAba(r.aba);
      if ((r.ig || null) !== itensGrupo) { itensGrupo = r.ig || null; redesenhar(); window.scrollTo(0, 0); }
      if (!!r.cheio !== !!mapaCheio) { if (!r.cheio) escolha = null; mapaCheio = !!r.cheio; document.body.classList.toggle('mapa-cheio', mapaCheio); travarRolagem(mapaCheio); corBarra(); redesenhar(); setTimeout(function () { if (mundo.map) mundo.map.resize(); }, 60); }
      var pg = $('#pagina');
      if (r.pag && r.pag.palco) { if (pg.className.indexOf('tela-') >= 0) fecharEspecial(); abrirPalco(r.pag.palco); }
      else if (!r.pag && pg && !pg.hidden) { fecharEspecial(); fecharPagina(); }
      if (r.folha) { var f = $('#folha'); f.innerHTML = r.folha; f.hidden = false; $('#fundo-folha').hidden = false; } else fecharFolha();
    } finally { setTimeout(function () { hist.restaurando = false; }, 60); }
  }
  window.addEventListener('popstate', function (e) {
    if (hist.ignorarPop > 0) { hist.ignorarPop--; return; }
    restaurar(e.state);
  });
  if (window.MutationObserver) { var obs = new MutationObserver(sincronizarHistorico); ['folha', 'pagina'].forEach(function (id) { var el = $('#' + id); if (el) obs.observe(el, { attributes: true, attributeFilter: ['hidden', 'class'] }); }); }
  try { history.replaceState(retrato(), ''); } catch (e) {}

  buscarAvisos(); window.addEventListener('online', buscarAvisos);
  contouAbrir(); contar('abas', D.aba || 'inicio'); setTimeout(enviarUso, 4000); setTimeout(feedAgenda, 5000); setTimeout(renovarPush, 6000); window.addEventListener('online', function () { enviarUso(); feedAgenda(); enviarFotosLogo(); }); setTimeout(enviarFotos, 8000);
  setInterval(function () { if (tic() && $('#folha').hidden) redesenhar(); }, 15000);
  window.addEventListener('pageshow', function () { tic(); }); window.addEventListener('focus', function () { tic(); });
  setInterval(function () { vigiarSets(); if (D.aba !== 'mapa' && $('#folha').hidden && $('#pagina').hidden && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') redesenhar(); }, 60000);
  // GPS já permitido: liga sozinho quando o mapa aparece (inclusive quando o app abre direto na aba Mapa)
  // a direção (movimento) só é pedida quando a pessoa usa a bússola ou o Seguir: nunca só por abrir o app
  window.addEventListener('hashchange', abrirLinkAmigo); setTimeout(abrirLinkAmigo, 300);
  // o que o celular diz da localização: 'granted' (liberada), 'prompt' (ia perguntar de novo), 'denied' ou null (não sabe dizer)
  var permGeo = null;
  // o iPhone (app na Tela de Início) responde "prompt" mesmo já tendo deixado: aí, se a pessoa já ligou o GPS antes, liga sozinho
  function gpsSemPerguntar() { return permGeo !== 'denied' && (permGeo !== 'prompt' || (ehIOS && !!D.gpsLigado)); }
  try { if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'geolocation' }).then(function (r) { permGeo = r.state; r.onchange = function () { permGeo = r.state; }; }).catch(function () {}); } catch (e) {}
  function gpsAoAbrir() { if (D.aba === 'mapa' && D.gpsLigado && navigator.geolocation) ligarGPS(function () { atualizarMapa(); }); }
  // só liga sozinho se o celular já deixa SEM perguntar ("granted"); se fosse perguntar de novo, espera a pessoa tocar no GPS
  try { if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'geolocation' }).then(function (r) { permGeo = r.state; if (r.state === 'granted') { if (!D.gpsLigado) { D.gpsLigado = true; gravar(); } gpsAoAbrir(); } else if (gpsSemPerguntar()) gpsAoAbrir(); }).catch(function () {}); } catch (e) {}
  document.addEventListener('visibilitychange', function () { if (document.hidden) { desligarGPS(); enviarUso(true); } else { contouAbrir(); vigiarSets(); redesenhar(); buscarAvisos(); enviarUso(); enviarFotosLogo(); if (D.gpsLigado && gpsSemPerguntar() && (D.aba === 'mapa' || $('#pagina').classList.contains('tela-bussola'))) ligarGPS(function () { atualizarMapa(); desenharBussola(); }); } });
  // Atualização automática: ao abrir (ou voltar para) o app, procura versão nova; quando ela chega, recarrega sozinho.
  if ('serviceWorker' in navigator) {
    var ehAtualizacao = false, recarregou = false;
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      reg.addEventListener('updatefound', function () { if (reg.active) ehAtualizacao = true; }); // já tinha versão: é atualização (não a 1ª instalação)
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
      setInterval(function () { reg.update().catch(function () {}); }, 30 * 60000);
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!ehAtualizacao || recarregou) return; recarregou = true;
      var ocupado = function () { var a = document.activeElement; return (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) || !$('#folha').hidden; };
      var recarregar = function () { try { sessionStorage.setItem('festoff-sem-abertura', '1'); } catch (e) {} location.reload(); }; // recarga da atualização: sem repetir a abertura
      if (!ocupado()) recarregar(); else document.addEventListener('visibilitychange', function () { if (document.hidden) recarregar(); });
    });
  }
  setTimeout(guardarMundo, 5000);
})();
