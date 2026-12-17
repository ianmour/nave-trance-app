// Gera as artes do app (sem fotos): fundo com as cores do FestOff + ícone em bloco branco.
// Uso: node gerar-artes.js  → grava em ../app/up/artes/
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const IC = path.resolve(__dirname, '../../diario-da-up/festoff/icones/v3'); const OUT = path.resolve(__dirname, '../app/up/artes');
fs.mkdirSync(OUT, { recursive: true });
const img = (n) => 'data:image/png;base64,' + fs.readFileSync(path.join(IC, n + '.png')).toString('base64');
const C = ['#C13CFF', '#7B5CFF', '#00C2A8', '#FFB703', '#FF5E3A'];
const petala = (x, y, r, s, cor, op) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${op}"><path d="M0 -1 C .3 -.62 .3 -.22 0 0 C -.3 -.22 -.3 -.62 0 -1Z" fill="${cor}"/></g>`;
function arte(w, h, fundo, icone, tile, tx, ty, escuro) {
  const deco = [petala(w * .12, h * .2, 30, 60, '#fff', .10), petala(w * .3, h * .9, -40, 80, '#fff', .08), petala(w * .55, h * .15, 160, 45, '#fff', .09), petala(w * .08, h * .62, 210, 50, '#fff', .07)].join('');
  return `<html><body style="margin:0"><div style="width:${w}px;height:${h}px;position:relative;overflow:hidden;background:${fundo}">
  <svg width="${w}" height="${h}" style="position:absolute;inset:0">${deco}</svg>
  <div style="position:absolute;left:${tx}px;top:${ty}px;width:${tile}px;height:${tile}px;border-radius:${tile * .22}px;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 ${tile * .06}px ${tile * .16}px rgba(20,17,43,${escuro ? .45 : .22})"><img src="${img(icone)}" style="width:${tile * .8}px;height:${tile * .8}px"></div></div></body></html>`;
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 1 });
  const geral = [['palcos', 0, 1], ['line-up', 1, 2], ['mapa', 2, 3], ['camping', 3, 4], ['amigos', 4, 0], ['por-do-sol', 3, 4], ['o-que-levar', 0, 2], ['pulseira', 2, 1], ['sem-sinal', 1, 0], ['palcos', 4, 3], ['line-up', 2, 0], ['mapa', 0, 4], ['camping', 1, 3]];
  for (let i = 0; i < geral.length; i++) {
    const [ic, a, c] = geral[i], esc = i % 3 === 2;
    const fundo = esc ? `radial-gradient(circle at 80% 25%, ${C[a]}cc, transparent 55%), radial-gradient(circle at 15% 85%, ${C[c]}99, transparent 55%), #0E0B1C` : `linear-gradient(135deg, ${C[a]}, ${C[c]})`;
    await p.setViewportSize({ width: 1200, height: 800 }); await p.setContent(arte(1200, 800, fundo, ic, 360, 760, 80, esc));
    await p.screenshot({ path: path.join(OUT, 'arte-' + (i + 1) + '.jpg'), quality: 82, type: 'jpeg' });
  }
  const palcos = [['main', '#F16530', 'palcos'], ['303', '#7B4BD6', 'line-up'], ['tropik', '#E1474A', 'por-do-sol'], ['paralello', '#F6B932', 'palcos'], ['beach', '#21A697', 'por-do-sol'], ['artboat', '#2F7FE0', 'mapa'], ['circulou', '#B8D94A', 'amigos']];
  for (const [id, cor, ic] of palcos) {
    await p.setViewportSize({ width: 900, height: 600 }); await p.setContent(arte(900, 600, `linear-gradient(135deg, ${cor}, #0E0B1C 120%)`, ic, 300, 300, 150, true));
    await p.screenshot({ path: path.join(OUT, 'palco-' + id + '.jpg'), quality: 82, type: 'jpeg' });
  }
  await b.close(); console.log('ok', fs.readdirSync(OUT).length);
})();
