// Mapa do FestOff: mapa reto do mundo (Natural Earth) + satélite real (Sentinel-2 2016, EOX) + festival desenhado em 3D.
// Tudo guardado no celular para funcionar sem internet. Os modelos 3D (Kenney, CC0) ficam em modelos3d.js.
(function () {
  var KM = 111320;
  var CORES = ['#C13CFF', '#7B5CFF', '#00C2A8', '#FFB703', '#FF5E3A', '#E64C9E', '#3D8FD5', '#ffffff'];
  var fc = function (f) { return { type: 'FeatureCollection', features: f }; };
  function dentro(pt, pol) { var c = false; for (var i = 0, j = pol.length - 1; i < pol.length; j = i++) { var xi = pol[i][0], yi = pol[i][1], xj = pol[j][0], yj = pol[j][1]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; }
  function circ(ll, r, n, props) { var C = Math.cos(ll[1] * Math.PI / 180), pts = []; for (var k = 0; k <= n; k++) { var a = k / n * 2 * Math.PI; pts.push([ll[0] + r * Math.cos(a) / (KM * C), ll[1] + r * Math.sin(a) / KM]); } return { type: 'Feature', properties: props || {}, geometry: { type: 'Polygon', coordinates: [pts] } }; }

  // Desenho do festival a partir de dados.js (mapa3d: contornos em % do mapa) — calculado uma vez
  var cache = null;
  function desenho(U, LL) {
    if (cache) return cache;
    var d = U.mapa3d || {}, lin = function (pts) { return pts.map(function (p) { return LL(p[0], p[1]); }); };
    var pol = function (pts) { var l = lin(pts); l.push(l[0]); return l; };
    var out = { camping: fc([]), caminhos: fc([]), base: fc([]), feixe: fc([]), pontos: fc([]), p3: { arv: [], coq: [], tenda: [] } };
    U.palcos.forEach(function (p) { var ll = LL(p.x, p.y), r = p.id === 'main' ? 26 : 15;
      if (!U.cena3d) out.base.features.push(circ(ll, r * 1.7, 32, { c: p.cor })); // festival com espaço 3D próprio não precisa do círculo colorido
      out.pontos.features.push({ type: 'Feature', properties: { c: p.cor, id: p.id }, geometry: { type: 'Point', coordinates: ll } }); });
    ['main', '303'].forEach(function (id) { var p = U.palcos.filter(function (q) { return q.id === id; })[0]; if (!p) return; var ll = LL(p.x, p.y), C = Math.cos(ll[1] * Math.PI / 180);
      for (var k = 0; k < 6; k++) { var a = k / 6 * 2 * Math.PI; out.feixe.features.push(circ([ll[0] + 14 * Math.cos(a) / (KM * C), ll[1] + 14 * Math.sin(a) / KM], 1.1, 6, { c: CORES[k % 6], h: 140 + k * 15 })); } });
    if (!d.costa) return (cache = out);
    var CAMP = pol(d.camping), MANG = pol(d.mangue || []), COQ = pol(d.mato.concat(d.mato.slice().reverse().map(function (p) { return [p[0] - 9, p[1] + 1]; })));
    var MAR = pol(d.costa.concat([[400, 220], [400, -120]])), AREIA = pol(d.mato.concat(d.costa.slice().reverse()));
    out.camping = fc([{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [CAMP] } }]);
    out.caminhos = fc(d.caminhos.map(function (c) { return { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: lin(c) } }; }));
    // árvores, coqueiros e barracas: sorteio fixo (sempre igual em todo celular); clareira em volta dos palcos
    var semente = 7, rnd = function () { return (semente = (semente * 16807) % 2147483647) / 2147483647; };
    var palcos = U.palcos.map(function (p) { return { ll: LL(p.x, p.y), r: (p.id === 'main' ? 24 : p.id === 'artboat' ? 16 : 13) * 1.9 + 6 }; });
    var livre = function (ll) { var C = Math.cos(ll[1] * Math.PI / 180); return palcos.every(function (q) { return Math.hypot((ll[0] - q.ll[0]) * KM * C, (ll[1] - q.ll[1]) * KM) > q.r; }); };
    var evita = [MAR, AREIA, MANG, CAMP], perto = function (x, y) { return Math.max(Math.abs(x - 50) / 70, Math.abs(y - 50) / 120); };
    for (var k = 0; k < 11000; k++) { var x = -60 + rnd() * 200, y = -110 + rnd() * 320, ll = LL(x, y);
      if (rnd() < perto(x, y) - .35 || evita.some(function (pl) { return pl.length > 3 && dentro(ll, pl); })) continue;
      var a = rnd(), b = rnd(); if (livre(ll)) (dentro(ll, COQ) ? out.p3.coq : out.p3.arv).push([ll[0], ll[1], a, b]); }
    for (k = 0; k < 2600 && out.p3.tenda.length < 900; k++) { x = 20 + rnd() * 48; y = 10 + rnd() * 75; ll = LL(x, y); if (!dentro(ll, CAMP)) continue; var c = rnd(); if (livre(ll)) out.p3.tenda.push([ll[0], ll[1], c, k % CORES.length]); }
    return (cache = out);
  }

  function estilo(o) { // o: { noite, U, LL, globo, base (MUNDO_ESTILO.claro), img (foto própria opcional), rotas (camadas extras) }
    var N = o.noite, D = desenho(o.U, o.LL), G = o.globo || {};
    var T = N ? { mar: '#0B1430', terra: '#1A2116', linha: '#7B6FB0' } : { mar: '#13304D', terra: '#55693F', linha: '#ffffff' }; // perto das cores do satélite
    var fontes = {
      protomaps: { type: 'vector', tiles: ['fo://' + o.U.mundo.pasta + '/{z}/{x}/{y}.pbf'], minzoom: 8, maxzoom: o.U.mundo.maxzoom || 15, attribution: '© OpenStreetMap · Protomaps' },
      sat: { type: 'raster', tiles: ['fo://mundo/sat/{z}/{x}/{y}.jpg'], tileSize: 512, maxzoom: 14, attribution: 'Sentinel-2 cloudless 2016 by EOX (Copernicus)' },
      gTerra: { type: 'geojson', data: G.terra || fc([]), attribution: 'Natural Earth' }, gLagos: { type: 'geojson', data: G.lagos || fc([]) }, gPaises: { type: 'geojson', data: G.paises || fc([]) }, gEstados: { type: 'geojson', data: G.estados || fc([]) },
      costa: { type: 'geojson', data: fc([]) }, viagem: { type: 'geojson', data: fc([]) }, camp: { type: 'geojson', data: D.camping }, cam: { type: 'geojson', data: D.caminhos }, base: { type: 'geojson', data: D.base }, ponto: { type: 'geojson', data: D.pontos }, feixe: { type: 'geojson', data: D.feixe }
    };
    Object.keys(o.fontes || {}).forEach(function (k) { fontes[k] = o.fontes[k]; });
    var osm = o.base.map(function (l) { l = JSON.parse(JSON.stringify(l)); l.source = 'protomaps';
      if (l.type === 'fill' || l.type === 'background' || (l.type === 'line' && !/roads/.test(l.id))) l.layout = { visibility: 'none' };
      else if (l.type === 'line') l.paint = { 'line-color': /casing/.test(l.id) ? 'rgba(0,0,0,0)' : (N ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.55)'), 'line-width': ['interpolate', ['linear'], ['zoom'], 10, .6, 16, 4] };
      return l; }).filter(function (l) { return l.type !== 'background'; });
    var oceano = function (id, paint) { return { id: id, type: 'line', source: 'protomaps', 'source-layer': 'water', filter: ['==', ['get', 'kind'], 'ocean'], layout: { 'line-join': 'round' }, paint: paint }; };
    var camadas = [
      { id: 'oceano', type: 'background', paint: { 'background-color': T.mar } },
      { id: 'g-terra', type: 'fill', source: 'gTerra', paint: { 'fill-color': T.terra } },
      { id: 'g-lagos', type: 'fill', source: 'gLagos', paint: { 'fill-color': T.mar } },
      { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-fade-duration': 0, 'raster-brightness-max': N ? .38 : 1, 'raster-saturation': N ? -.35 : .12, 'raster-contrast': .08 } }
      ,{ id: 'mar-liso', type: 'fill', source: 'protomaps', 'source-layer': 'water', filter: ['==', ['get', 'kind'], 'ocean'], paint: { 'fill-color': N ? '#0D1838' : '#1E7C92', 'fill-antialias': false } } // mar de uma cor só, por cima do satélite (sem quadradinhos)
    ].concat(osm, [
      { id: 'raso', type: 'line', source: 'costa', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': N ? '#1B4A6A' : '#5FD0C8', 'line-opacity': N ? .55 : .9, 'line-offset': ['interpolate', ['exponential', 2], ['zoom'], 10, 3, 16, 40, 19, 320], 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 10, 6, 16, 80, 19, 640], 'line-blur': ['interpolate', ['exponential', 2], ['zoom'], 10, 6, 16, 70, 19, 560] } },
      { id: 'espuma', type: 'line', source: 'costa', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#ffffff', 'line-opacity': N ? .25 : .8, 'line-offset': ['interpolate', ['exponential', 2], ['zoom'], 12, 1, 16, 4, 19, 32], 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 10, .6, 16, 7, 19, 56], 'line-blur': ['interpolate', ['exponential', 2], ['zoom'], 10, 1, 16, 5, 19, 40] } },
      { id: 'onda', type: 'line', source: 'costa', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#ffffff', 'line-opacity': 0, 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 12, 1.5, 16, 4, 19, 30], 'line-blur': ['interpolate', ['exponential', 2], ['zoom'], 12, 1, 16, 3, 19, 20], 'line-offset': 0 } }
    ]); // as linhas de onda pareciam defeito: saíram (a 'espuma' fica invisível, só como referência de camada)
    if (o.img) { fontes.festa = { type: 'image', url: o.img, coordinates: [o.LL(0, 0), o.LL(100, 0), o.LL(100, 100), o.LL(0, 100)] };
      camadas.push({ id: 'festa', type: 'raster', source: 'festa', paint: { 'raster-fade-duration': 0, 'raster-brightness-max': N ? .72 : 1, 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 13.6, 0, 15, 1] } }); }
    camadas = camadas.concat(o.rotas || [], [
      { id: 'camp', type: 'fill', source: 'camp', paint: { 'fill-color': '#C13CFF', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 14, .12] } },
      { id: 'camp-borda', type: 'line', source: 'camp', paint: { 'line-color': '#C13CFF', 'line-width': 1.5, 'line-dasharray': [2, 2], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 14, .55] } },
      { id: 'cam', type: 'line', source: 'cam', minzoom: 13.5, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': N ? 'rgba(255,255,255,.35)' : 'rgba(255,244,225,.8)', 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 1.5, 18, 7] } },
      { id: 'base', type: 'fill', source: 'base', minzoom: 14, paint: { 'fill-color': ['get', 'c'], 'fill-opacity': .28 } },
      { id: 'pulso', type: 'circle', source: 'ponto', minzoom: 14, paint: { 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': ['get', 'c'], 'circle-stroke-width': 3, 'circle-radius': 10, 'circle-stroke-opacity': 0, 'circle-pitch-alignment': 'map' } },
      { id: 'g-estados', type: 'line', source: 'gEstados', minzoom: 3, paint: { 'line-color': T.linha, 'line-width': 1, 'line-dasharray': [3, 2], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0, 4, .8, 9, .8, 10, 0] } },
      { id: 'g-paises', type: 'line', source: 'gPaises', paint: { 'line-color': T.linha, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, .8, 6, 2], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 9, .9, 10, 0] } },
      { id: 'viagem', type: 'line', source: 'viagem', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#FF5E3A', 'line-width': 3, 'line-dasharray': [1, 2], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 11, 1, 12.5, 0] } },
      { id: 'feixe', type: 'fill-extrusion', source: 'feixe', minzoom: 14.5, layout: { visibility: N ? 'visible' : 'none' }, paint: { 'fill-extrusion-color': ['get', 'c'], 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-base': 20, 'fill-extrusion-opacity': .5 } }
    ]);
    return { version: 8, sources: fontes, layers: camadas,
      sky: N ? { 'sky-color': '#0E0B1C', 'horizon-color': '#3A1F66', 'fog-color': '#1B1733', 'sky-horizon-blend': .6, 'horizon-fog-blend': .7, 'fog-ground-blend': .55 }
             : { 'sky-color': '#6FB7E8', 'horizon-color': '#DDEFFA', 'fog-color': '#DCEBF5', 'sky-horizon-blend': .6, 'horizon-fog-blend': .7, 'fog-ground-blend': .6 },
      light: { anchor: 'map', position: [1.4, 200, 40], intensity: N ? .3 : .45 } };
  }

  // Animação leve (pulso nos palcos e ondas): 12 quadros por segundo, só com o mapa na tela e de perto (economiza bateria)
  var anim = null;
  function animar(map, ligado) {
    clearInterval(anim); anim = null; if (!ligado) return; var t0 = Date.now();
    if (!map._festoffMexe) { map._festoffMexe = true; map.on('movestart', function () { map._festoffMexendo = true; }); map.on('moveend', function () { map._festoffMexendo = false; }); } // pausa as ondas enquanto mexe no mapa
    anim = setInterval(function () {
      if (document.hidden || map._festoffMexendo || !map.getLayer('pulso') || map.getZoom() < 13.5) return;
      var t = Date.now() - t0, f = (t / 1800) % 1, w = (t / 2600) % 1, N = map.getLayer('feixe') && map.getLayoutProperty('feixe', 'visibility') === 'visible';
      map.setPaintProperty('pulso', 'circle-radius', ['interpolate', ['exponential', 2], ['zoom'], 14, 3 + 9 * f, 18, (3 + 9 * f) * 12]); map.setPaintProperty('pulso', 'circle-stroke-opacity', .85 * (1 - f));
      if (map.getLayer('onda')) map.setPaintProperty('onda', 'line-offset', ['interpolate', ['exponential', 2], ['zoom'], 12, 6 * (1 - w), 16, 70 * (1 - w), 19, 560 * (1 - w)]); if (map.getLayer('onda')) map.setPaintProperty('onda', 'line-opacity', Math.max(0, (N ? .35 : .95) * Math.sin(Math.pow(w, .7) * Math.PI)));
    }, 83);
  }

  // Modelos 3D (carregados só quando o mapa abre)
  var mod = null;
  function modelos(map, o) {
    if (!window.WebGLRenderingContext) return;
    (mod || (mod = import('./modelos3d.js'))).then(function (m) { m.instalar(map, { noite: o.noite, LL: o.LL, U: o.U, pontos: desenho(o.U, o.LL).p3, cores: CORES }); }).catch(function (e) { console.warn('3D indisponível', e); });
  }

  // Linha tracejada de quem está longe até o festival
  function viagem(map, de, ate) {
    var s = map.getSource('viagem'); if (!s) return;
    if (!de) { s.setData(fc([])); return null; }
    var l = []; for (var k = 0; k <= 64; k++) l.push([de[0] + (ate[0] - de[0]) * k / 64, de[1] + (ate[1] - de[1]) * k / 64]);
    s.setData(fc([{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l } }])); return l[32];
  }

  // Linha da praia: o contorno do mar, sem os trechos retos que são só a emenda entre os pedaços quadrados do mapa
  function costa(map) {
    var s = map.getSource('costa'); if (!s || !map.getSource('protomaps')) return;
    var linhas = [], visto = {};
    map.querySourceFeatures('protomaps', { sourceLayer: 'water' }).forEach(function (f) {
      if (f.properties.kind !== 'ocean') return;
      var polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      polys.forEach(function (anel) { anel.forEach(function (r) {
        var atual = [];
        for (var i = 1; i < r.length; i++) { var a = r[i - 1], b = r[i], reto = Math.abs(a[0] - b[0]) < 1e-9 || Math.abs(a[1] - b[1]) < 1e-9;
          var k = a[0].toFixed(6) + ',' + a[1].toFixed(6) + '|' + b[0].toFixed(6) + ',' + b[1].toFixed(6);
          if (reto || visto[k]) { if (atual.length > 1) linhas.push(atual); atual = []; continue; }
          visto[k] = 1; if (!atual.length) atual.push(a); atual.push(b); }
        if (atual.length > 1) linhas.push(atual); }); });
    });
    s.setData(fc(linhas.map(function (l) { return { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l } }; })));
  }
  function ligarCosta(map) {
    if (map._festoffCosta) return; map._festoffCosta = true; var t = null, refaz = function () { clearTimeout(t); t = setTimeout(function () { costa(map); }, 200); };
    map.on('sourcedata', function (e) { if (e.sourceId === 'protomaps' && e.isSourceLoaded) refaz(); }); map.on('moveend', refaz); map.on('style.load', refaz); refaz();
  }

  window.Mapa3D = { ligarCosta: ligarCosta, desenho: desenho, estilo: estilo, animar: animar, modelos: modelos, viagem: viagem };
})();
