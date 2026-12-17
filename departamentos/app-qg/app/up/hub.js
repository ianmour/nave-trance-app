/* FestOff · escolha de festivais (antes de entrar no festival). Guarda só neste celular. */
(function () {
  'use strict';
  var F = window.FESTIVAIS || [], K = 'festoff-hub';
  function ler() { try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return null; } }
  var H = ler();
  if (!H) { H = { meus: [] }; try { if (localStorage.getItem('up19-dados')) H.meus.push('up19'); } catch (e) {} } // quem já usava o app da UP continua direto nele
  H.meus = H.meus || [];
  function salvar() { try { localStorage.setItem(K, JSON.stringify(H)); } catch (e) {} }
  salvar();

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dt(s, h) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], h || 0); }
  function fest(id) { for (var i = 0; i < F.length; i++) if (F[i].id === id || (F[i].codigo || '').toUpperCase() === String(id).toUpperCase()) return F[i]; return null; }
  function acabou(f) { return new Date() > dt(f.fim, 23); }
  function agora(f) { var n = new Date(); return n >= dt(f.inicio) && !acabou(f); }
  function diasAte(f) { var n = new Date(), hoje = new Date(n.getFullYear(), n.getMonth(), n.getDate()); return Math.max(0, Math.round((dt(f.inicio) - hoje) / 86400000)); } // dias de calendário
  function quando(f) { var d = diasAte(f); return d === 0 ? 'hoje' : d === 1 ? 'amanhã' : 'em ' + d + ' dias'; }
  function diaN(f) { return Math.floor((new Date() - dt(f.inicio)) / 86400000) + 1; }
  function dm(s) { var p = s.split('-'); return p[2] + '/' + p[1]; }
  function tem(id) { return H.meus.indexOf(id) >= 0; }
  var raiz = document.getElementById('hub'), anterior = null, atual = null;
  var LOGO = '<div class="hub-logo"><img src="icones/mandala-192.png" alt=""><b class="marca-nome">FestOff</b></div>';

  // painel grande da esquerda (só aparece no computador: preenche a tela)
  var LADO = '<aside class="hub-lado"><div class="hub-lado-in"><div class="hub-lado-logo"><img src="icones/mandala-192.png" alt=""><b>FestOff</b></div>' +
    '<p class="hub-lado-rot">Guia de festival sem internet</p><h1>Qual é o seu<br>próximo rolê?</h1>' +
    '<p class="hub-lado-txt">Programação, mapa com GPS, amigos e gastos do festival no seu celular. Tudo funcionando sem sinal, lá dentro.</p>' +
    '<ul class="hub-lado-lista">' + [['sem-sinal', 'Funciona sem sinal'], ['mapa', 'Mapa e bússola até o palco'], ['amigos', 'Ache seus amigos por SMS'], ['pulseira', 'Saldo da pulseira e gastos']].map(function (t) { return '<li><img src="icones/festa/' + t[0] + '.png" alt="">' + t[1] + '</li>'; }).join('') + '</ul>' +
    '<div class="hub-lado-qr"><img src="icones/qr-festoff.png" alt="QR code para abrir o FestOff no celular"><div><b>Vai pra festa?</b><span>Aponte a câmera do celular e abra o FestOff lá. É no celular que ele funciona sem internet.</span></div></div></div></aside>';
  function mostrar(html, nome) { anterior = atual; atual = nome; raiz.dataset.tela = nome; raiz.innerHTML = html; raiz.hidden = false; raiz.scrollTop = 0; document.body.classList.add('com-hub'); }
  function esconder() { raiz.hidden = true; raiz.innerHTML = ''; document.body.classList.remove('com-hub'); }

  function cartao(f) {
    var tag = agora(f) ? 'acontecendo' : acabou(f) ? 'já foi' : diasAte(f) <= 60 ? quando(f) : dm(f.inicio);
    return '<button class="hub-fc" data-hub-fest="' + f.id + '"><img src="' + f.capa + '" alt=""><span class="tag">' + tag + '</span><span class="o"><b>' + esc(f.nome) + '</b><small>' + dm(f.inicio) + ' a ' + dm(f.fim) + ' · ' + esc(f.local.split('·').pop().trim()) + '</small></span></button>';
  }
  function escolher() {
    var lista = F.filter(function (f) { return !f.oculto || tem(f.id); }) // festival escondido aparece depois que a pessoa abriu com o código.sort(function (a, b) { return (acabou(a) - acabou(b)) || (a.inicio < b.inicio ? -1 : 1); });
    mostrar(LADO + '<div class="hub-col">' + LOGO.replace('</div>', (H.meus.length ? '<button class="hub-link" data-hub="meus">Meus festivais</button>' : '') + '</div>') +
      '<h1 class="hub-t">Qual é o seu<br>próximo rolê?</h1><h2 class="hub-h2">Escolha o festival</h2>' +
      '<label class="hub-busca"><span>🔍</span><input id="hub-busca" type="text" placeholder="Buscar festival" autocomplete="off"></label>' +
      '<button class="hub-qr" data-hub="codigo">▣ Tenho um código ou QR</button>' +
      '<div id="hub-cod" hidden><div class="hub-cod"><input id="hub-cod-in" type="text" placeholder="Ex.: UP19" autocapitalize="characters"><button class="btn" data-hub="abrir-codigo">Abrir</button></div><p class="hub-nota">O código vem no ingresso, no site ou no Instagram do festival. O QR é só apontar a câmera do celular.</p></div>' +
      '<div id="hub-lista">' + lista.map(cartao).join('') + '</div>' +
      '<div class="hub-breve">Mais festivais em breve</div></div>', 'escolher');
  }
  function pagina(id) {
    var f = fest(id); if (!f) return escolher();
    var ja = tem(f.id);
    mostrar('<div class="hub-capa"><img src="' + f.capa + '" alt=""><button class="redondo hub-voltar" data-hub="voltar" aria-label="Voltar">←</button><div class="o"><b>' + esc(f.nome) + '</b><small>' + esc(f.local) + '</small></div></div>' +
      '<div class="hub-col"><div class="hub-info"><div><b>' + dm(f.inicio) + '</b>começa</div><div><b>' + f.dias + '</b>' + (f.dias === 1 ? 'dia' : 'dias') + '</div><div><b>' + f.palcos + '</b>' + (f.palcos === 1 ? 'palco' : 'palcos') + '</div></div>' +
      '<div class="hub-inc">' + f.inclui.map(function (t) { return '<div><span>✓</span>' + esc(t) + '</div>'; }).join('') + '</div>' +
      (ja ? '<button class="hub-dl" data-hub="entrar" data-id="' + f.id + '">Entrar no festival</button><p class="hub-nota" style="text-align:center">Já baixado: funciona sem internet.</p><button class="hub-sair" data-hub="remover" data-id="' + f.id + '">Tirar dos meus festivais</button></div>'
        : '<button class="hub-dl" data-hub="baixar" data-id="' + f.id + '">Baixar festival · ' + esc(f.tamanho) + '</button><p class="hub-nota" style="text-align:center">Baixe com internet. Depois funciona sem sinal.</p></div>'), 'pagina');
  }
  function meus() {
    if (!H.meus.length) return escolher();
    var fs = H.meus.map(fest).filter(Boolean), ativos = fs.filter(function (f) { return !acabou(f); }).sort(function (a, b) { return a.inicio < b.inicio ? -1 : 1; }), velhos = fs.filter(acabou);
    function linha(f, cls, pill, sub) { return '<button class="hub-my ' + cls + '" data-hub="entrar" data-id="' + f.id + '"><img src="' + f.capa + '" alt=""><span>' + (pill ? '<i class="pill">' + pill + '</i>' : '') + '<b>' + esc(f.nome) + '</b><small>' + sub + '</small></span></button>'; }
    mostrar(LADO + '<div class="hub-col">' + LOGO.replace('FestOff</b>', 'Meus festivais</b>') + '<div style="height:14px"></div>' +
      ativos.map(function (f) { return agora(f) ? linha(f, 'agora', 'AGORA', 'dia ' + diaN(f) + ' de ' + f.dias + ' · toque para entrar') : linha(f, '', '', 'começa ' + quando(f) + ' · já baixado'); }).join('') +
      '<button class="hub-add" data-hub="escolher">+ Adicionar festival</button>' +
      (velhos.length ? '<div class="hub-arq">LEMBRANÇAS</div>' + velhos.map(function (f) { return linha(f, 'velho', '', 'seus sets, gastos e amigos guardados'); }).join('') : '') + '</div>', 'meus');
  }
  function entrar(id) { if (!tem(id)) { H.meus.push(id); } H.ultimo = id; salvar(); if (window.FESTIVAL_ATUAL && id !== window.FESTIVAL_ATUAL) { location.replace('index.html?f=' + id); return; } esconder(); window.scrollTo(0, 0); }
  function baixar(id, bt) {
    var f = fest(id); bt.disabled = true; var n = 0, tot = f.testar.length;
    bt.textContent = 'Baixando… 0%';
    (function prox() {
      if (n >= tot) { bt.textContent = 'Pronto!'; setTimeout(function () { entrar(id); }, 500); return; }
      fetch(f.testar[n]).then(function (r) { if (!r.ok) throw 0; n++; bt.textContent = 'Baixando… ' + Math.round(n / tot * 100) + '%'; prox(); })
        .catch(function () { bt.disabled = false; bt.textContent = 'Baixar festival · ' + f.tamanho; alertar('Precisa de internet para baixar o festival.'); });
    })();
  }
  function alertar(t) { var a = document.getElementById('aviso'); if (!a) return; a.textContent = t; a.hidden = false; setTimeout(function () { a.hidden = true; }, 2600); }

  raiz.addEventListener('click', function (ev) {
    var t = ev.target.closest('button'); if (!t) return;
    if (t.dataset.hubFest) return pagina(t.dataset.hubFest);
    var a = t.dataset.hub, id = t.dataset.id;
    if (a === 'voltar') return (anterior === 'meus' && H.meus.length) ? meus() : escolher();
    if (a === 'escolher') return escolher();
    if (a === 'meus') return meus();
    if (a === 'entrar') return entrar(id);
    if (a === 'baixar') return baixar(id, t);
    if (a === 'remover') { if (confirm('Tirar este festival da sua lista? O que você marcou fica guardado neste celular.')) { H.meus = H.meus.filter(function (x) { return x !== id; }); salvar(); escolher(); } return; }
    if (a === 'codigo') { var c = document.getElementById('hub-cod'); c.hidden = !c.hidden; if (!c.hidden) document.getElementById('hub-cod-in').focus(); return; }
    if (a === 'abrir-codigo') { var f = fest(document.getElementById('hub-cod-in').value.trim()); if (f) pagina(f.id); else alertar('Código não encontrado. Confira no ingresso ou no Instagram do festival.'); return; }
  });
  raiz.addEventListener('input', function (ev) {
    if (ev.target.id !== 'hub-busca') return;
    var q = ev.target.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    [].forEach.call(raiz.querySelectorAll('.hub-fc'), function (c) { var f = fest(c.dataset.hubFest), s = (f.nome + ' ' + f.local + ' ' + f.curto).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); c.hidden = q && s.indexOf(q) < 0; });
  });
  document.addEventListener('click', function (ev) { if (ev.target.closest('[data-acao="festivais"]')) { ev.stopPropagation(); meus(); } }, true);

  // Ao voltar para o app (ou virar o dia), redesenha a tela do hub para a contagem não ficar velha.
  function refrescar() { if (raiz.hidden) return; var b = document.getElementById('hub-busca'); if (atual === 'escolher' && !(b && b.value)) { var a0 = anterior; escolher(); anterior = a0; } else if (atual === 'meus') { var a1 = anterior; meus(); anterior = a1; } }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refrescar(); });
  window.addEventListener('pageshow', refrescar); window.addEventListener('focus', refrescar); setInterval(refrescar, 5 * 60000);

  /* ---------- começar ---------- */
  var m = (location.search + location.hash).match(/[?&#](?:f|festival|codigo)=([\w-]+)/i), link = m && fest(m[1]);
  if (link) { if (tem(link.id)) entrar(link.id); else pagina(link.id); }
  else if (H.meus.length) {
    var fs = H.meus.map(fest).filter(Boolean), vivo = fs.filter(agora)[0] || fs.filter(function (f) { return !acabou(f); }).sort(function (a, b) { return a.inicio < b.inicio ? -1 : 1; })[0];
    if (vivo) entrar(vivo.id); else meus();
  } else escolher();
})();
