/* App UP 19 — tudo fica guardado no próprio celular (localStorage). Funciona sem internet depois de aberto uma vez. */
(function () {
  'use strict';
  var U = window.UP, S = window.SIMBOLOS || {};
  var CHAVE = 'up19-dados', CHAVE_MAPA = 'up19-mapa-img';
  var DUR_PADRAO = 90; // minutos, quando o set não tem hora de fim

  /* ---------- guardar ---------- */
  function ler(k, padrao) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; } }
  function gravar() { try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) { aviso('NÃO CONSEGUI SALVAR · MEMÓRIA CHEIA'); } }
  var D = ler(CHAVE, null) || {};
  D.meus = D.meus || {};          // { djId: true }
  D.edicoes = D.edicoes || {};    // { djId: {dia, ini, fim, nome, palco} } horários digitados aqui
  D.extras = D.extras || [];      // DJs adicionados no celular
  D.apagados = D.apagados || {};  // DJs extras apagados
  D.itens = D.itens || ITENS_PADRAO();
  D.videos = D.videos || VIDEOS_PADRAO();
  D.pinos = D.pinos || [];
  D.combinado = D.combinado || '';
  D.aba = D.aba || 'palcos';
  D.palco = D.palco || U.palcos[0].id;
  if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist(); } catch (e) {} }

  function ITENS_PADRAO() {
    return ['Ingresso / pulseira', 'Documento com foto', 'Cartão e um pouco de dinheiro', 'Celular e carregador', 'Power bank (carregado)',
      'Barraca', 'Saco de dormir ou colchonete', 'Lanterna de cabeça', 'Protetor solar', 'Repelente', 'Boné ou chapéu', 'Óculos de sol',
      'Garrafa de água', 'Roupas leves', 'Casaco leve para a madrugada', 'Capa de chuva', 'Chinelo', 'Tênis confortável', 'Toalha',
      'Escova, pasta e itens de banho', 'Remédios pessoais', 'Protetor de ouvido', 'Cadeado pequeno', 'Saquinhos zip (celular contra areia e água)',
      'Lenço umedecido e papel higiênico', 'Pochete', 'Espaço livre no celular para os vídeos'].map(function (t) { return { t: t, ok: false }; });
  }
  function VIDEOS_PADRAO() {
    return ['Saída: ônibus da excursão de madrugada', 'Chegada em Pratigi e montando a barraca', 'Tour rápido pelos palcos', 'Pôr do sol no Main Floor',
      'Rotina do dia: comida, praia, descanso', 'Trecho de um set favorito (público e luzes)', 'Virada do ano', 'Despedida e volta'].map(function (t) { return { t: t, ok: false, sub: false }; });
  }

  /* ---------- ajudantes ---------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sim(nome, cor) { return (S[nome] && S[nome].svg && S[nome].svg[cor || 'creme']) || ''; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function data(dia, hora) { if (!dia || !hora) return null; var p = dia.split('-'), h = hora.split(':'); return new Date(+p[0], +p[1] - 1, +p[2], +h[0], +h[1]); }
  var SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  function diaCurto(dia) { var d = data(dia, '12:00'); return SEMANA[d.getDay()] + ' ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1); }
  function hhmm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function isoDia(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function falta(ms) {
    var m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60;
    if (d > 0) return d + 'd ' + h + 'h ' + pad(mi) + 'min';
    if (h > 0) return h + 'h ' + pad(mi) + 'min';
    return mi + ' min';
  }
  // "Dia de festa": o que toca de madrugada (antes das 8h) conta como a noite anterior.
  function diaDeFesta(d) { return isoDia(new Date(d.getTime() - 8 * 3600000)); }
  function palco(id) { for (var i = 0; i < U.palcos.length; i++) if (U.palcos[i].id === id) return U.palcos[i]; return { id: id, nome: id || 'Sem palco', cor: '#FEF1CF', estilo: '' }; }
  var timerAviso;
  function aviso(t) { var a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(timerAviso); timerAviso = setTimeout(function () { a.hidden = true; }, 2600); }
  function novoId() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  var VOLTA = data.apply(null, U.viagem[1].quando.split('T'));

  /* ---------- DJs (oficiais + do celular) ---------- */
  function todosDJs() {
    var lista = U.djs.concat(D.extras.filter(function (x) { return !D.apagados[x.id]; }));
    return lista.map(function (o) {
      var e = D.edicoes[o.id] || {}, dj = {
        id: o.id, nome: e.nome || o.nome, palco: e.palco || o.palco, extra: !!o.extra,
        dia: e.dia !== undefined ? e.dia : o.dia, ini: e.ini !== undefined ? e.ini : o.ini, fim: e.fim !== undefined ? e.fim : o.fim
      };
      dj.comeco = data(dj.dia, dj.ini);
      if (dj.comeco) {
        var f = data(dj.dia, dj.fim || '');
        if (f && f <= dj.comeco) f = new Date(f.getTime() + 86400000); // passa da meia-noite
        dj.fimData = f || new Date(dj.comeco.getTime() + DUR_PADRAO * 60000);
        dj.semFim = !f;
      }
      return dj;
    });
  }
  function porHora(a, b) { if (a.comeco && b.comeco) return a.comeco - b.comeco; if (a.comeco) return -1; if (b.comeco) return 1; return a.nome.localeCompare(b.nome); }
  function meusDJs() { return todosDJs().filter(function (d) { return D.meus[d.id]; }).sort(porHora); }
  function conflitos(lista) {
    var c = {}, l = lista.filter(function (d) { return d.comeco; });
    for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) {
      if (l[i].comeco < l[j].fimData && l[j].comeco < l[i].fimData) { (c[l[i].id] = c[l[i].id] || []).push(l[j].nome); (c[l[j].id] = c[l[j].id] || []).push(l[i].nome); }
    }
    return c;
  }
  function textoHora(dj) {
    if (!dj.comeco) return '<span class="tag cinza">HORÁRIO ?</span>';
    return '<span class="px">' + diaCurto(isoDia(dj.comeco)) + ' · ' + hhmm(dj.comeco) + (dj.semFim ? '' : '–' + hhmm(dj.fimData)) + '</span>';
  }

  /* ---------- placar (contagem regressiva) ---------- */
  function placar() {
    var agora = new Date(), meus = meusDJs().filter(function (d) { return d.comeco && d.fimData > agora; });
    var tocando = meus.filter(function (d) { return d.comeco <= agora; }), prox = meus.filter(function (d) { return d.comeco > agora; })[0];
    var h = '<div class="placar-in">';
    var el = $('#placar'); el.classList.remove('agora');
    if (tocando.length) {
      el.classList.add('agora');
      h += '<span class="px rot">TOCANDO AGORA · ' + esc(palco(tocando[0].palco).nome) + '</span><span class="nome">' + esc(tocando.map(function (d) { return d.nome; }).join(' + ')) + '</span>' +
        '<span class="conta">ATÉ ' + hhmm(tocando[0].fimData) + '</span>' + (prox ? '<span class="sub">Depois: ' + esc(prox.nome) + ' em ' + falta(prox.comeco - agora) + '</span>' : '');
    } else if (prox) {
      h += '<span class="px rot">PRÓXIMO SET · ' + esc(palco(prox.palco).nome) + '</span><span class="nome">' + esc(prox.nome) + '</span>' +
        '<span class="conta">EM ' + falta(prox.comeco - agora) + '</span><span class="sub">' + diaCurto(isoDia(prox.comeco)) + ' às ' + hhmm(prox.comeco) + '</span>';
    } else {
      var marcados = meusDJs().length, semHora = meusDJs().filter(function (d) { return !d.comeco; }).length;
      h += '<span class="px rot">PRÓXIMO SET</span><span class="nome">' + (marcados ? 'SEM HORÁRIO AINDA' : 'MARQUE SEUS DJS') + '</span>' +
        '<span class="sub">' + (marcados ? semHora + ' DJ(s) marcados esperando horário. Toque no nome para colocar a hora.' : 'Toque na estrela ao lado do DJ em PALCOS.') + '</span>';
    }
    h += '</div>';
    var ms = VOLTA - agora;
    if (ms > 0) h += '<div class="placar-volta px"><span>ÔNIBUS DA VOLTA · 03/01 16H</span><b>' + (ms < 6 * 3600000 ? 'FALTAM ' : '') + falta(ms) + '</b></div>';
    el.innerHTML = h;
  }

  /* ---------- telas ---------- */
  var TELAS = {};

  TELAS.palcos = function () {
    var p = palco(D.palco), djs = todosDJs().filter(function (d) { return d.palco === p.id; }).sort(porHora), c = conflitos(meusDJs());
    var h = '<h1 class="titulo">PALCOS</h1><div class="chips">' + U.palcos.map(function (x) {
      return '<button class="chip' + (x.id === p.id ? ' on' : '') + '" data-palco="' + x.id + '"><span class="bola" style="background:' + x.cor + '"></span>' + esc(x.nome) + '</button>';
    }).join('') + '</div>';
    h += '<div class="palco-cab"><span class="bloco" style="background:' + p.cor + '"></span><div><h3>' + esc(p.nome) + '</h3><small>' + esc(p.estilo) + ' · ' + djs.length + ' DJ(s)</small></div></div>';
    if (!djs.length) h += '<div class="vazio"><span class="px">PALCO VAZIO</span>Adicione os DJs deste palco um por um ou cole a lista inteira de uma vez.</div>';
    else h += '<div class="lista">' + djs.map(function (d) { return linhaDJ(d, c); }).join('') + '</div>';
    h += '<div class="botoes"><button class="botao" data-acao="novo-dj">+ DJ</button><button class="botao azul" data-acao="colar">COLAR LISTA</button></div>' +
      '<p class="dica">Os horários ainda não saíram. Quando saírem, toque no nome do DJ e coloque o dia e a hora. Para um set de madrugada (ex.: 2h da noite do dia 28), escolha o dia 29.</p>';
    return h;
  };

  function linhaDJ(d, c, mostrarPalco) {
    var on = !!D.meus[d.id], agora = new Date(), cls = 'item' + (on ? ' marcado' : '') + (c && c[d.id] ? ' conflito' : '') + (d.fimData && d.fimData < agora ? ' passou' : '');
    var info = textoHora(d);
    if (mostrarPalco) info = '<span class="tag" style="background:' + palco(d.palco).cor + '">' + esc(palco(d.palco).nome) + '</span>' + info;
    if (c && c[d.id]) info += '<br><span class="tag">CHOQUE</span>mesma hora que ' + esc(c[d.id].join(', '));
    if (d.comeco && d.comeco >= VOLTA) info += '<br><span class="tag rosa">DEPOIS DA VOLTA</span>você já estará no ônibus';
    return '<div class="' + cls + '"><div class="corpo" data-editar="' + d.id + '"><div class="nome">' + esc(d.nome) + '</div><div class="info">' + info + '</div></div>' +
      (mostrarPalco && d.comeco ? '<button class="mini" data-agenda="' + d.id + '">AGENDA</button>' : '') +
      '<button class="estrela' + (on ? ' on' : '') + '" data-marcar="' + d.id + '" aria-label="' + (on ? 'Desmarcar ' : 'Marcar ') + esc(d.nome) + '"><i>' + sim('faisca', on ? 'noite' : 'creme') + '</i></button></div>';
  }

  TELAS.meus = function () {
    var meus = meusDJs(), c = conflitos(meus), nc = Object.keys(c).length, comHora = meus.filter(function (d) { return d.comeco && d.comeco > new Date(); });
    var h = '<h1 class="titulo">MEUS DJS</h1><p class="lead">' + meus.length + ' marcado(s)' + (nc ? ' · <b class="rosa">' + nc + ' com choque de horário</b>' : '') + '</p>';
    if (!meus.length) return h + '<div class="vazio"><span class="px">NENHUM AINDA</span>Em PALCOS, toque na estrela ao lado dos DJs que você quer ver.</div>';
    h += '<div class="lista">' + meus.map(function (d) { return linhaDJ(d, c, true); }).join('') + '</div>';
    h += '<div class="botoes"><button class="botao largo" data-acao="agenda-todos"' + (comHora.length ? '' : ' disabled style="opacity:.5"') + '><i>' + sim('raio', 'noite') + '</i>COPIAR ' + comHora.length + ' SET(S) PRO CLAUDE</button></div>' +
      '<p class="dica">Lá não tem internet: os lembretes ficam na sua Agenda Google, que avisa no celular mesmo offline. Quando os horários estiverem completos, toque no botão acima e cole a mensagem na conversa com o Claude: ele põe todos na agenda com alarme 30 e 10 min antes. Ou toque em AGENDA em cada DJ (precisa de sinal).</p>';
    return h;
  };

  TELAS.roteiro = function () {
    var meus = meusDJs(), hoje = diaDeFesta(new Date());
    if (!D.diaRoteiro) D.diaRoteiro = U.dias.indexOf(hoje) >= 0 ? hoje : U.dias[0];
    var dia = D.diaRoteiro, c = conflitos(meus);
    var h = '<h1 class="titulo">ROTEIRO</h1><div class="chips">' + U.dias.map(function (x) {
      var n = meus.filter(function (d) { return d.comeco && diaDeFesta(d.comeco) === x; }).length;
      return '<button class="chip' + (x === dia ? ' on' : '') + '" data-dia="' + x + '">' + diaCurto(x) + (n ? ' · ' + n : '') + '</button>';
    }).join('') + '</div>';
    var doDia = meus.filter(function (d) { return d.comeco && diaDeFesta(d.comeco) === dia; });
    var eventos = doDia.map(function (d) { return { t: d.comeco, fim: d.fimData, dj: d }; });
    U.viagem.forEach(function (v) { var q = data.apply(null, v.quando.split('T')); if (diaDeFesta(q) === dia) eventos.push({ t: q, fim: q, viagem: v }); });
    eventos.sort(function (a, b) { return a.t - b.t; });
    h += '<p class="lead">Noite de ' + diaCurto(dia) + ' (vai até a manhã seguinte), montado com os seus DJs.</p>';
    if (!eventos.length) return h + '<div class="vazio"><span class="px">DIA LIVRE</span>Nenhum DJ seu com horário neste dia. Praia, descanso e explorar os palcos.</div>' + semHoraAviso(meus);
    h += '<div class="linha-tempo">';
    var ultimoFim = null;
    eventos.forEach(function (e) {
      if (ultimoFim && e.t - ultimoFim >= 30 * 60000) h += '<div class="passo livre"><div class="caixa">livre ' + falta(e.t - ultimoFim) + ' · comer, água, trocar de palco</div></div>';
      if (e.viagem) h += '<div class="passo viagem"><span class="hora">' + hhmm(e.t) + '</span><div class="caixa"><b>' + esc(e.viagem.titulo) + '</b><div class="suave" style="font-size:13px">Esteja no ônibus no horário.</div></div></div>';
      else {
        var p = palco(e.dj.palco);
        h += '<div class="passo"><span class="hora">' + hhmm(e.t) + '–' + hhmm(e.fim) + '</span><div class="caixa" style="border-left:6px solid ' + p.cor + (c[e.dj.id] ? ';border-color:var(--amarelo)' : '') + '"><b>' + esc(e.dj.nome) + '</b>' +
          '<div class="suave" style="font-size:13px">' + esc(p.nome) + (e.dj.semFim ? ' · fim não informado' : '') + (c[e.dj.id] ? ' · <span class="rosa">choque com ' + esc(c[e.dj.id].join(', ')) + '</span>' : '') +
          (e.dj.comeco >= VOLTA ? ' · <span class="rosa">depois da sua volta</span>' : '') + '</div></div></div>';
      }
      if (!ultimoFim || e.fim > ultimoFim) ultimoFim = e.fim;
    });
    return h + '</div>' + semHoraAviso(meus);
  };
  function semHoraAviso(meus) { var n = meus.filter(function (d) { return !d.comeco; }).length; return n ? '<p class="dica">' + n + ' DJ(s) seus ainda sem horário não aparecem no roteiro.</p>' : ''; }

  var marcandoPino = null;
  TELAS.mapa = function () {
    var img = null; try { img = localStorage.getItem(CHAVE_MAPA); } catch (e) {}
    var h = '<h1 class="titulo">MAPA</h1><p class="lead">' + (img ? 'Toque em MARCAR e depois no lugar do mapa. Toque num ponto para apagar.' : 'Ponha um print do mapa oficial (sai no site/Instagram do festival ou na entrada). Sem print, dá para marcar no rascunho.') + '</p>';
    h += '<div class="mapa' + (marcandoPino ? ' marcando' : '') + '" id="mapa">' + (img ? '<img src="' + img + '" alt="Mapa do festival">' : '<div class="grade"><span>~ MAR ~</span></div>') +
      D.pinos.map(function (p, i) {
        var enc = p.tipo === 'encontro', cor = enc ? 'var(--rosa)' : (p.tipo === 'outro' ? '#FEF1CF' : palco(p.tipo).cor);
        return '<button class="pino' + (enc ? ' encontro' : '') + '" data-pino="' + i + '" style="left:' + p.x + '%;top:' + p.y + '%;color:' + cor + ';border:0;background:none;padding:0"><b>' + esc(p.nome) + '</b><i></i></button>';
      }).join('') + '</div>';
    if (marcandoPino) h += '<p class="dica">Agora toque no mapa onde fica: <b>' + esc(marcandoPino.nome) + '</b> · <a href="#" data-acao="cancelar-pino" class="rosa">cancelar</a></p>';
    h += '<div class="botoes"><button class="botao" data-acao="marcar-pino">+ MARCAR</button><label class="botao azul" style="cursor:pointer">' + (img ? 'TROCAR MAPA' : 'PÔR PRINT DO MAPA') + '<input type="file" accept="image/*" id="foto-mapa" hidden></label></div>';
    h += '<label class="campo"><span>COMBINADO COM OS AMIGOS (SE A GENTE SE PERDER)</span><textarea id="combinado" style="min-height:90px" placeholder="Ex.: se perder, encontro no ponto rosa nas horas cheias. Bateria acabou? Esperar lá.">' + esc(D.combinado) + '</textarea></label>';
    return h;
  };

  function listaChecavel(nome, rotulo, extra) {
    var arr = D[nome], ok = arr.filter(function (x) { return x.ok; }).length, pc = arr.length ? Math.round(ok / arr.length * 100) : 0;
    var h = '<div class="barra"><b style="width:' + pc + '%"></b></div><div class="barra-rot px"><span>' + ok + '/' + arr.length + ' ' + rotulo + '</span><span>' + pc + '%</span></div>';
    h += '<div class="add"><input type="text" id="novo-' + nome + '" placeholder="Adicionar…" enterkeyhint="done"><button class="botao" data-add="' + nome + '">+</button></div>';
    h += '<div class="lista">' + arr.map(function (x, i) {
      return '<div class="item' + (x.ok ? ' feito' : '') + '"><button class="check' + (x.ok ? ' on' : '') + '" data-check="' + nome + ':' + i + '" aria-label="Marcar">' + (x.ok ? sim('feito', 'noite') : '') + '</button>' +
        '<div class="corpo"><div class="nome" style="font-weight:500;font-size:16px">' + esc(x.t) + '</div>' + (extra ? extra(x, i) : '') + '</div><button class="apagar" data-del="' + nome + ':' + i + '" aria-label="Apagar">✕</button></div>';
    }).join('') + '</div>';
    return h;
  }
  TELAS.itens = function () { return '<h1 class="titulo">ITENS</h1><p class="lead">O que levar. Marque quando estiver na mochila.</p>' + listaChecavel('itens', 'NA MOCHILA'); };
  TELAS.videos = function () {
    return '<h1 class="titulo">VÍDEOS</h1><p class="lead">Diário da UP · o que gravar para o Instagram.</p>' +
      '<a class="botao azul largo" href="' + U.drive + '" target="_blank" rel="noopener"><i>' + sim('play', 'creme') + '</i>ABRIR PASTA “TAKES PARA O CLAUDE”</a>' +
      '<p class="dica">Precisa de sinal. Suba clipes curtos (até 1 min cada). Gravou → marque. Subiu pro Drive → toque em “SUBIU”.</p>' +
      listaChecavel('videos', 'GRAVADOS', function (x, i) { return '<button class="mini" style="margin-top:6px' + (x.sub ? ';background:var(--verde);color:var(--noite);border-color:var(--verde)' : '') + '" data-sub="' + i + '">' + (x.sub ? 'SUBIU ✓' : 'SUBIU?') + '</button>'; });
  };

  /* ---------- desenhar ---------- */
  function desenhar() {
    placar();
    $('#tela').innerHTML = (TELAS[D.aba] || TELAS.palcos)();
    [].forEach.call(document.querySelectorAll('.abas button'), function (b) { b.classList.toggle('on', b.dataset.aba === D.aba); });
    var chipOn = $('#tela .chip.on'); if (chipOn) chipOn.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  /* ---------- folha (janela) ---------- */
  function abrirFolha(html) { var f = $('#folha'); f.innerHTML = '<button class="fechar" data-acao="fechar">✕</button>' + html; f.hidden = false; $('#fundo-folha').hidden = false; }
  function fecharFolha() { $('#folha').hidden = true; $('#fundo-folha').hidden = true; }

  function folhaDJ(id) {
    var dj = id ? todosDJs().filter(function (d) { return d.id === id; })[0] : { id: '', nome: '', palco: D.palco, dia: '', ini: '', fim: '' };
    if (!dj) return;
    abrirFolha('<h2>' + (id ? 'EDITAR DJ' : 'NOVO DJ') + '</h2>' +
      '<label class="campo"><span>NOME</span><input type="text" id="f-nome" value="' + esc(dj.nome) + '"></label>' +
      '<label class="campo"><span>PALCO</span><select id="f-palco">' + U.palcos.map(function (p) { return '<option value="' + p.id + '"' + (p.id === dj.palco ? ' selected' : '') + '>' + esc(p.nome) + '</option>'; }).join('') + '</select></label>' +
      '<label class="campo"><span>DIA (MADRUGADA = DIA SEGUINTE)</span><select id="f-dia"><option value="">— ainda não sei —</option>' + U.dias.concat(['2027-01-05']).map(function (x) { return '<option value="' + x + '"' + (x === dj.dia ? ' selected' : '') + '>' + diaCurto(x) + '</option>'; }).join('') + '</select></label>' +
      '<div class="duas"><label class="campo"><span>COMEÇA</span><input type="time" id="f-ini" value="' + esc(dj.ini || '') + '"></label><label class="campo"><span>TERMINA</span><input type="time" id="f-fim" value="' + esc(dj.fim || '') + '"></label></div>' +
      '<div class="botoes"><button class="botao largo" data-acao="salvar-dj" data-id="' + esc(dj.id) + '">SALVAR</button>' +
      (dj.comeco ? '<button class="botao contorno largo" data-agenda="' + dj.id + '">PÔR NA AGENDA GOOGLE</button>' : '') +
      (id && dj.extra ? '<button class="botao contorno" data-acao="apagar-dj" data-id="' + esc(dj.id) + '">APAGAR DJ</button>' : '') + '</div>');
  }
  function salvarDJ(id) {
    var nome = $('#f-nome').value.trim(); if (!nome) { aviso('ESCREVA O NOME'); return; }
    var v = { nome: nome, palco: $('#f-palco').value, dia: $('#f-dia').value, ini: $('#f-ini').value, fim: $('#f-fim').value };
    if (v.ini && !v.dia) { aviso('ESCOLHA O DIA'); return; }
    if (!id) { v.id = novoId(); v.extra = true; D.extras.push(v); D.palco = v.palco; }
    else {
      var ex = D.extras.filter(function (x) { return x.id === id; })[0];
      if (ex) { ex.nome = v.nome; ex.palco = v.palco; ex.dia = v.dia; ex.ini = v.ini; ex.fim = v.fim; } else D.edicoes[id] = v;
    }
    gravar(); fecharFolha(); desenhar(); aviso('SALVO');
  }

  function folhaColar() {
    abrirFolha('<h2>COLAR LISTA</h2><p class="suave">Palco: <b>' + esc(palco(D.palco).nome) + '</b>. Um DJ por linha. Se já tiver horário, pode escrever assim:<br><span class="px" style="font-size:11px">Nome do DJ - 28/12 22:00-23:30</span></p>' +
      '<label class="campo"><textarea id="f-lista" placeholder="DJ Um&#10;DJ Dois - 29/12 02:00-03:30"></textarea></label>' +
      '<button class="botao largo" data-acao="importar-lista">ADICIONAR</button>');
  }
  function importarLista() {
    var n = 0, ex = todosDJs().map(function (d) { return d.nome.toLowerCase() + '|' + d.palco; });
    $('#f-lista').value.split(/\n/).forEach(function (l) {
      l = l.trim(); if (!l) return;
      var m = l.match(/^(.*?)[\s\-–|·,]+(\d{1,2})\/(\d{1,2})\s+(\d{1,2})[:h](\d{2})(?:\s*[-–a]\s*(\d{1,2})[:h](\d{2}))?\s*$/i), v = { id: novoId(), extra: true, palco: D.palco, nome: l, dia: '', ini: '', fim: '' };
      if (m) {
        var mes = +m[3], ano = mes === 1 ? 2027 : 2026;
        v.nome = m[1].trim(); v.dia = ano + '-' + pad(mes) + '-' + pad(+m[2]); v.ini = pad(+m[4]) + ':' + m[5]; if (m[6]) v.fim = pad(+m[6]) + ':' + m[7];
      }
      if (ex.indexOf(v.nome.toLowerCase() + '|' + v.palco) >= 0) return;
      D.extras.push(v); n++;
    });
    gravar(); fecharFolha(); desenhar(); aviso(n + ' DJ(S) ADICIONADO(S)');
  }

  /* ---------- agenda do iPhone (.ics com alarmes) ---------- */
  function utc(d) { return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + '00Z'; }
  function icsTexto(t) { return String(t).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\n/g, '\\n'); }
  function evento(uid, titulo, ini, fim, local, alarmes) {
    return ['BEGIN:VEVENT', 'UID:' + uid + '@up19', 'DTSTAMP:' + utc(new Date()), 'DTSTART:' + utc(ini), 'DTEND:' + utc(fim), 'SUMMARY:' + icsTexto(titulo), 'LOCATION:' + icsTexto(local)]
      .concat(alarmes.map(function (m) { return 'BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:' + icsTexto(titulo) + '\r\nTRIGGER:-PT' + m + 'M\r\nEND:VALARM'; }))
      .concat(['END:VEVENT']).join('\r\n');
  }
  function baixarICS(nome, eventos) {
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ianmour//UP19//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'].concat(eventos).concat(['END:VCALENDAR']).join('\r\n');
    // No iPhone, abrir um arquivo de agenda mostra a tela "Adicionar todos".
    var a = document.createElement('a');
    a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(txt); a.target = '_blank'; a.rel = 'noopener';
    if (!/iPhone|iPad|iPod/.test(navigator.userAgent)) a.download = nome; // no computador, baixa o arquivo
    document.body.appendChild(a); a.click(); a.remove();
  }
  function eventoDJ(d) { return evento(d.id, '🎧 ' + d.nome + ' · ' + palco(d.palco).nome, d.comeco, d.fimData, palco(d.palco).nome + ' · Universo Paralello', [30, 10]); }
  function agendaDJ(id) { var d = todosDJs().filter(function (x) { return x.id === id; })[0]; if (!d || !d.comeco) return; var u = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('🎧 ' + d.nome + ' · ' + palco(d.palco).nome) + '&dates=' + utc(d.comeco) + '/' + utc(d.fimData) + '&location=' + encodeURIComponent(palco(d.palco).nome + ' · Universo Paralello'); window.open(u, '_blank'); }
  function agendaTodos() {
    var l = meusDJs().filter(function (d) { return d.comeco && d.comeco > new Date(); }); if (!l.length) return;
    var txt = 'Claude, põe estes sets da UP na minha Agenda Google (alarme 30 e 10 min antes):\n' + l.map(function (d) { return '- ' + d.nome + ' · ' + palco(d.palco).nome + ' · ' + diaCurto(isoDia(d.comeco)) + ' ' + hhmm(d.comeco) + '–' + hhmm(d.fimData); }).join('\n');
    if (navigator.share) navigator.share({ text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { aviso('COPIADO · COLE NO CLAUDE'); });
  }

  /* ---------- viagem ---------- */
  function folhaViagem() {
    var agora = new Date();
    abrirFolha('<h2>VIAGEM</h2>' + U.viagem.map(function (v) {
      var q = data.apply(null, v.quando.split('T'));
      return '<div class="viagem-card"><span class="px">' + diaCurto(isoDia(q)) + ' · ' + hhmm(q) + (q > agora ? ' · FALTAM ' + falta(q - agora) : ' · JÁ FOI') + '</span><b>' + esc(v.titulo) + '</b>' +
        '<span class="suave" style="font-size:13px">Alarmes: ' + v.alarmes.map(function (m) { return m >= 60 ? (m / 60) + 'h' : m + 'min'; }).join(', ') + ' antes</span></div>';
    }).join('') +
      '<div class="dica" style="border-color:var(--verde)"><b>✓ Os 2 ônibus já estão na sua Agenda Google</b>, com esses alarmes.</div>' +
      '<p class="dica">Para tocar sem sinal: abra o app Google Agenda (ou o Calendário do iPhone com a conta Gmail ligada) uma vez antes de viajar e veja se as notificações estão ativadas.</p>' +
      '<h2 style="margin-top:20px">AMIGOS</h2><p>Cada um abre o link no <b>Chrome</b> do próprio celular → toca no ícone de compartilhar (quadrado com seta, na barra de endereço) → <b>Adicionar à Tela de Início</b>. As marcações de cada um ficam só no celular de cada um.</p>' +
      '<p>Para não digitar os horários 3 vezes: quem tiver os horários manda pros outros (AirDrop ou WhatsApp funciona sem internet por AirDrop).</p>' +
      '<div class="botoes"><button class="botao azul" data-acao="exportar">MANDAR HORÁRIOS</button><button class="botao contorno" data-acao="importar">RECEBER</button></div>' +
      '<p class="suave px" style="font-size:10px;margin-top:22px">APP UP 19 · VERSÃO ' + U.versao + ' · TUDO GUARDADO NESTE CELULAR</p>');
  }
  function exportar() {
    var pacote = { up19: 1, edicoes: D.edicoes, extras: D.extras.filter(function (x) { return !D.apagados[x.id]; }) };
    var txt = 'UP19:' + JSON.stringify(pacote);
    if (navigator.share) navigator.share({ title: 'Horários UP', text: txt }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { aviso('COPIADO · COLE NO WHATSAPP'); });
  }
  function folhaImportar() {
    abrirFolha('<h2>RECEBER HORÁRIOS</h2><p class="suave">Cole aqui a mensagem que começa com <b>UP19:</b>. Os seus DJs marcados não mudam.</p><label class="campo"><textarea id="f-imp"></textarea></label><button class="botao largo" data-acao="fazer-importar">RECEBER</button>');
  }
  function fazerImportar() {
    var t = $('#f-imp').value.trim(), i = t.indexOf('UP19:'), p;
    try { p = JSON.parse(t.slice(i + 5)); } catch (e) { aviso('MENSAGEM INCOMPLETA'); return; }
    if (!p || !p.up19) { aviso('MENSAGEM INVÁLIDA'); return; }
    Object.keys(p.edicoes || {}).forEach(function (k) { D.edicoes[k] = p.edicoes[k]; });
    (p.extras || []).forEach(function (x) {
      var meu = D.extras.filter(function (y) { return y.id === x.id || (y.nome.toLowerCase() === x.nome.toLowerCase() && y.palco === x.palco); })[0];
      if (meu) { meu.dia = x.dia; meu.ini = x.ini; meu.fim = x.fim; } else D.extras.push(x);
    });
    gravar(); fecharFolha(); desenhar(); aviso('HORÁRIOS RECEBIDOS');
  }

  /* ---------- mapa ---------- */
  function folhaPino() {
    var tipos = [{ id: 'encontro', nome: 'ENCONTRO', cor: 'var(--rosa)' }].concat(U.palcos.map(function (p) { return { id: p.id, nome: p.nome, cor: p.cor }; }))
      .concat([{ id: 'outro', nome: 'Outro (barraca, banheiro…)', cor: '#FEF1CF' }]);
    abrirFolha('<h2>MARCAR NO MAPA</h2><div class="lista">' + tipos.map(function (t) {
      return '<button class="item" style="text-align:left" data-tipo-pino="' + t.id + '"><span class="bloco" style="width:14px;height:14px;background:' + t.cor + '"></span><span class="nome">' + esc(t.nome) + '</span></button>';
    }).join('') + '</div>');
  }
  function escolherTipoPino(tipo) {
    var nome = tipo === 'encontro' ? 'ENCONTRO' : tipo === 'outro' ? (prompt('Nome do ponto (ex.: Barraca, Banheiro, Comida):') || '').trim() : palco(tipo).nome;
    if (!nome) return;
    marcandoPino = { tipo: tipo, nome: nome }; fecharFolha(); desenhar();
  }
  function cliqueMapa(ev) {
    if (!marcandoPino) return;
    var r = $('#mapa').getBoundingClientRect();
    var x = Math.round((ev.clientX - r.left) / r.width * 1000) / 10, y = Math.round((ev.clientY - r.top) / r.height * 1000) / 10;
    if (marcandoPino.tipo === 'encontro') D.pinos = D.pinos.filter(function (p) { return p.tipo !== 'encontro'; });
    D.pinos.push({ tipo: marcandoPino.tipo, nome: marcandoPino.nome, x: x, y: y });
    marcandoPino = null; gravar(); desenhar(); aviso('MARCADO');
  }
  function fotoMapa(arquivo) {
    if (!arquivo) return;
    var leitor = new FileReader();
    leitor.onload = function () {
      var im = new Image();
      im.onload = function () {
        var max = 1400, k = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas');
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        var q = .8, url = cv.toDataURL('image/jpeg', q);
        while (url.length > 1800000 && q > .3) { q -= .15; url = cv.toDataURL('image/jpeg', q); }
        try { localStorage.setItem(CHAVE_MAPA, url); D.pinos = []; gravar(); aviso('MAPA GUARDADO'); } catch (e) { aviso('IMAGEM GRANDE DEMAIS'); }
        desenhar();
      };
      im.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  }

  /* ---------- toques ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('button,a,[data-editar]'); if (!t) { if (ev.target.closest('#mapa')) cliqueMapa(ev); return; }
    var ds = t.dataset;
    if (t.id === 'abrir-viagem') return folhaViagem();
    if (ds.aba) { D.aba = ds.aba; marcandoPino = null; gravar(); desenhar(); window.scrollTo(0, 0); return; }
    if (ds.palco) { D.palco = ds.palco; gravar(); desenhar(); return; }
    if (ds.dia) { D.diaRoteiro = ds.dia; gravar(); desenhar(); return; }
    if (ds.marcar) { if (D.meus[ds.marcar]) delete D.meus[ds.marcar]; else D.meus[ds.marcar] = true; gravar(); desenhar(); return; }
    if (ds.editar) return folhaDJ(ds.editar);
    if (ds.agenda) { ev.preventDefault(); return agendaDJ(ds.agenda); }
    if (ds.check) { var c = ds.check.split(':'); D[c[0]][+c[1]].ok = !D[c[0]][+c[1]].ok; gravar(); desenhar(); return; }
    if (ds.sub) { D.videos[+ds.sub].sub = !D.videos[+ds.sub].sub; gravar(); desenhar(); return; }
    if (ds.del) { var d = ds.del.split(':'); if (confirm('Apagar “' + D[d[0]][+d[1]].t + '”?')) { D[d[0]].splice(+d[1], 1); gravar(); desenhar(); } return; }
    if (ds.add) { var inp = $('#novo-' + ds.add), v = inp.value.trim(); if (v) { D[ds.add].push(ds.add === 'videos' ? { t: v, ok: false, sub: false } : { t: v, ok: false }); gravar(); desenhar(); $('#novo-' + ds.add).focus(); } return; }
    if (ds.pino !== undefined) {
      if (marcandoPino) { cliqueMapa(ev); return; }
      var p = D.pinos[+ds.pino]; if (confirm('Apagar o ponto “' + p.nome + '”?')) { D.pinos.splice(+ds.pino, 1); gravar(); desenhar(); } return;
    }
    if (ds.tipoPino) return escolherTipoPino(ds.tipoPino);
    switch (ds.acao) {
      case 'fechar': return fecharFolha();
      case 'novo-dj': return folhaDJ(null);
      case 'colar': return folhaColar();
      case 'importar-lista': return importarLista();
      case 'salvar-dj': return salvarDJ(ds.id);
      case 'apagar-dj': if (confirm('Apagar este DJ?')) { D.apagados[ds.id] = true; delete D.meus[ds.id]; gravar(); fecharFolha(); desenhar(); } return;
      case 'agenda-todos': return agendaTodos();
      case 'marcar-pino': return folhaPino();
      case 'cancelar-pino': ev.preventDefault(); marcandoPino = null; return desenhar();
      case 'exportar': return exportar();
      case 'importar': return folhaImportar();
      case 'fazer-importar': return fazerImportar();
    }
  });
  $('#fundo-folha').addEventListener('click', fecharFolha);
  document.addEventListener('change', function (ev) { if (ev.target.id === 'foto-mapa') fotoMapa(ev.target.files[0]); });
  document.addEventListener('input', function (ev) { if (ev.target.id === 'combinado') { D.combinado = ev.target.value; gravar(); } });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.id && ev.target.id.indexOf('novo-') === 0) { var b = $('[data-add="' + ev.target.id.slice(5) + '"]'); if (b) b.click(); } });

  /* ---------- começar ---------- */
  $('#logo').innerHTML = sim('raio', 'creme');
  [].forEach.call(document.querySelectorAll('.abas i[data-s]'), function (i) { i.innerHTML = sim(i.dataset.s, 'creme'); });
  desenhar();
  setInterval(placar, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) desenhar(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
