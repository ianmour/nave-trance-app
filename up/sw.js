// Guarda o app inteiro (com fotos) no celular: depois de aberto uma vez com sinal, funciona sem internet.
var CACHE = 'up19-v42';
var ARQUIVOS = ['./', 'index.html', 'app.css', 'app.js', 'dados.js', 'dados-samsara.js', 'festivais.js', 'hub.js', 'manifest.webmanifest', 'fontes/fontes.css',
  'fontes/poppins-400-ext.woff2','fontes/poppins-400-lat.woff2','fontes/poppins-500-ext.woff2','fontes/poppins-500-lat.woff2','fontes/poppins-600-ext.woff2','fontes/poppins-600-lat.woff2','fontes/poppins-700-ext.woff2','fontes/poppins-700-lat.woff2','fontes/poppins-800-ext.woff2','fontes/poppins-800-lat.woff2',
  'fotos/303-stage.jpg','fotos/artboat.jpg','fotos/circulou.jpg','fotos/geral-1.jpg','fotos/geral-10.jpg','fotos/geral-11.jpg','fotos/geral-12.jpg','fotos/geral-13.jpg','fotos/geral-14.jpg','fotos/geral-16.jpg','fotos/geral-3.jpg','fotos/geral-4.jpg','fotos/geral-6.jpg','fotos/geral-7.jpg','fotos/geral-8.jpg','fotos/geral-9.jpg','fotos/main-floor.jpg','fotos/mapa-up18.jpg','fotos/mapa-up18-suave.webp','fotos/palco-paralello.jpg','fotos/tropikalien.jpg','fotos/up-beach-club.jpg',
  'samsara/capa.jpg','samsara/capa-larga.jpg','samsara/f2.jpg','samsara/f3.jpg','samsara/f4.jpg','samsara/f5.jpg','samsara/f6.jpg','samsara/f7.jpg','samsara/f8.jpg','samsara/mapa-em-breve.jpg',
  'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css', 'mundo/estilo.js', 'mundo/up/lista.json',
  'icones/mandala-180.png', 'icones/mandala-192.png', 'icones/mandala-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS.map(function (u) { return new Request(u, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('up19-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
// Usa a cópia guardada na hora (rápido e offline) e, se tiver sinal, atualiza para a próxima vez.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\/avisos\//.test(e.request.url)) return; // avisos sempre da internet (o app guarda a última cópia)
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
