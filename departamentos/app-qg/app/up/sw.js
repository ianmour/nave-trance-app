// Guarda o app inteiro no celular: depois de aberto uma vez com sinal, funciona sem internet.
var CACHE = 'up19-v2';
var ARQUIVOS = ['./', 'index.html', 'app.css', 'app.js', 'dados.js', 'simbolos.js', 'manifest.webmanifest', 'onibus.ics', 'fontes/fontes.css',
  'fontes/anton-1Ptgg87LROyAm3K8-C8CSKlvPfE.woff2','fontes/anton-1Ptgg87LROyAm3K9-C8CSKlvPfE.woff2','fontes/anton-1Ptgg87LROyAm3Kz-C8CSKlv.woff2','fontes/archivo-k3kPo8UDI-1M0wlSV9XAw6lQkqWY8Q82sLySOxKsv4RnUPU.woff2','fontes/archivo-k3kPo8UDI-1M0wlSV9XAw6lQkqWY8Q82sLyTOxKsv4RnUPU.woff2','fontes/archivo-k3kPo8UDI-1M0wlSV9XAw6lQkqWY8Q82sLydOxKsv4Rn.woff2','fontes/silkscreen-m8JUjfVPf62XiF7kO-i9aAhAfmKi2PmeBvYdbA.woff2','fontes/silkscreen-m8JUjfVPf62XiF7kO-i9aAhAfmyi2PmeBvY.woff2','fontes/silkscreen-m8JXjfVPf62XiF7kO-i9YL1la0GA1dOkDw.woff2','fontes/silkscreen-m8JXjfVPf62XiF7kO-i9YLNla0GA1dM.woff2',
  'icones/icon-192.png', 'icones/icon-512.png', 'icones/apple-touch-icon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('up19-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
// Usa a cópia guardada na hora (rápido e offline) e, se tiver sinal, atualiza para a próxima vez.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (guardado) {
      var rede = fetch(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(function () { return guardado || c.match('index.html'); });
      return guardado || rede;
    });
  }));
});
