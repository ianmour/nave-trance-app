// Guarda o app inteiro (com fotos) no celular: depois de aberto uma vez com sinal, funciona sem internet.
var CACHE = 'up19-v149';
var ARQUIVOS = ['./', 'index.html', 'app.css', 'app.js', 'dados.js', 'festivais.js', 'hub.js', 'manifest.webmanifest', 'fontes/fontes.css',
  'fontes/poppins-400-ext.woff2','fontes/poppins-400-lat.woff2','fontes/poppins-500-ext.woff2','fontes/poppins-500-lat.woff2','fontes/poppins-600-ext.woff2','fontes/poppins-600-lat.woff2','fontes/poppins-700-ext.woff2','fontes/poppins-700-lat.woff2','fontes/poppins-800-ext.woff2','fontes/poppins-800-lat.woff2',
  'fotos/mapa-up18.jpg','artes/arte-1.jpg','artes/arte-2.jpg','artes/arte-3.jpg','artes/arte-4.jpg','artes/arte-5.jpg','artes/arte-6.jpg','artes/arte-7.jpg','artes/arte-8.jpg','artes/arte-9.jpg','artes/arte-10.jpg','artes/arte-11.jpg','artes/arte-12.jpg','artes/arte-13.jpg','artes/palco-main.jpg','artes/palco-303.jpg','artes/palco-tropik.jpg','artes/palco-paralello.jpg','artes/palco-beach.jpg','artes/palco-artboat.jpg','artes/palco-circulou.jpg',
  'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css', 'mundo/estilo.js', 'mundo/up/lista.json',
  'mapa3d.js', 'modelos3d.js', 'samsara3d.js', 'dados-samsara.js', 'mundo/globo.json', 'mundo/sat/lista.json', 'vendor/three/three.module.min.js', 'vendor/three/loaders/GLTFLoader.js', 'vendor/three/utils/BufferGeometryUtils.js', 'modelos3d/Textures/colormap.png', 'modelos3d/texturas/waternormals.jpg', 'modelos3d/texturas/detalhe-chao.jpg',
  'modelos3d/palm-detailed-bend.glb','modelos3d/ship-medium.glb','modelos3d/tent_detailedClosed.glb','modelos3d/tent_detailedOpen.glb','modelos3d/tent_smallClosed.glb','modelos3d/tree_default.glb','modelos3d/tree_detailed.glb','modelos3d/tree_fat.glb','modelos3d/tree_oak.glb','modelos3d/tree_palmBend.glb','modelos3d/tree_palmDetailedTall.glb','modelos3d/tree_palmTall.glb',
  'icones/festa/caminho.png','icones/festa/onibus.png','icones/festa/sino.png','icones/festa/o-que-levar.png','icones/festa/bussola.png','icones/festa/line-up.png','icones/festa/mapa.png','icones/festa/amigos.png','icones/festa/pulseira.png','icones/festa/sem-sinal.png','icones/festa/palcos.png','icones/festa/carro.png','icones/festa/aviao.png','icones/festa/barraca.png','icones/festa/camiseta.png','icones/festa/higiene.png','icones/festa/lanterna.png','icones/festa/proibido.png',
  'icones/mandala-180.png', 'icones/mandala-192.png', 'icones/mandala-512.png', 'icones/mandala-transparente-512.png', 'icones/nome-gradiente.png', 'icones/qr-festoff.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS.map(function (u) { return new Request(u, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('up19-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
// Usa a cópia guardada na hora (rápido e offline) e, se tiver sinal, atualiza para a próxima vez.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\/avisos\//.test(e.request.url)) return; // avisos sempre da internet (o app guarda a última cópia)
  // Páginas e código do app: com internet, sempre a versão nova (espera até 4 s); sem sinal, a cópia guardada.
  var u = new URL(e.request.url);
  if (e.request.mode === 'navigate' || /\.(js|css|json|webmanifest)$/.test(u.pathname)) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      var rede = fetch(e.request, { cache: 'no-cache' }).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; });
      var limite = new Promise(function (ok, nao) { setTimeout(nao, 4000); });
      return Promise.race([rede, limite]).catch(function () {
        return caches.match(e.request, { ignoreSearch: true }).then(function (g) { return g || rede.catch(function () { return c.match('index.html'); }); });
      });
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(function (c) {
    // procura em todas as caixas (inclusive a do mapa do mundo, que não é apagada a cada versão)
    return caches.match(e.request, { ignoreSearch: true }).then(function (guardado) {
      var pedaco = /\.pbf$/.test(e.request.url); if (guardado && pedaco) return guardado; // pedaço do mapa não muda: não baixa de novo
      var rede = fetch(e.request).then(function (r) { if (r.ok && !pedaco) c.put(e.request, r.clone()); return r; }).catch(function () { return guardado || (/\.pbf$/.test(e.request.url) ? new Response('', { status: 404 }) : c.match('index.html')); });
      return guardado || rede;
    });
  }));
});

// Notificação no celular: chega mesmo com o app fechado
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { titulo: 'FestOff', texto: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'FestOff', { body: d.texto || '', icon: 'icones/mandala-192.png', badge: 'icones/mandala-192.png', data: { url: d.url || (d.f ? './?f=' + d.f : './') } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var alvo = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) if (l[i].url.indexOf(self.registration.scope) === 0 && 'focus' in l[i]) return l[i].focus();
    return self.clients.openWindow(alvo);
  }));
});
