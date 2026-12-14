// Artes do app sem foto e sem ícone: gradiente das cores do FestOff com textura de vidro.
// Uso: node gerar-vidro.js  → grava em ../app/up/artes/ (mesmos nomes de antes)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = path.resolve(__dirname, '../app/up/artes'); fs.mkdirSync(OUT, { recursive: true });
const C = ['#C13CFF', '#7B5CFF', '#00C2A8', '#FFB703', '#FF5E3A'];
function vidro(w, h, cores, base, seed) {
  const r = (n) => { seed = (seed * 9301 + 49297) % 233280; return (seed / 233280) * n; };
  const bolhas = cores.map((c, i) => `<div style="position:absolute;left:${r(w) - w * .25}px;top:${r(h) - h * .3}px;width:${w * (.55 + r(.35))}px;height:${w * (.55 + r(.35))}px;border-radius:50%;background:${c};filter:blur(${w * .09}px);opacity:.95"></div>`).join('');
  const placas = [0, 1, 2].map((i) => { const pw = w * (.35 + r(.3)), ph = h * (.45 + r(.4)); return `<div style="position:absolute;left:${r(w * .8) - w * .1}px;top:${r(h * .7) - h * .1}px;width:${pw}px;height:${ph}px;border-radius:${w * .06}px;transform:rotate(${r(50) - 25}deg);background:linear-gradient(135deg,rgba(255,255,255,.22),rgba(255,255,255,.03));backdrop-filter:blur(${w * .025}px);-webkit-backdrop-filter:blur(${w * .025}px);border:${Math.max(1, w * .002)}px solid rgba(255,255,255,.45);box-shadow:inset 0 ${w * .004}px ${w * .01}px rgba(255,255,255,.5),0 ${w * .02}px ${w * .05}px rgba(20,17,43,.18)"></div>`; }).join('');
  return `<html><body style="margin:0"><div style="width:${w}px;height:${h}px;position:relative;overflow:hidden;background:${base}">${bolhas}${placas}
  <div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.22) 45%,rgba(255,255,255,0) 60%)"></div>
  <svg width="${w}" height="${h}" style="position:absolute;inset:0;opacity:.12;mix-blend-mode:overlay"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${seed % 50}"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg></div></body></html>`;
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 1 });
  const giros = [[0, 1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 0], [4, 0, 1], [0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2], [4, 1, 3], [0, 3, 1], [1, 4, 2], [2, 0, 3]];
  for (let i = 0; i < giros.length; i++) {
    const cores = giros[i].map((k) => C[k]), base = i % 3 === 2 ? '#0E0B1C' : cores[0];
    await p.setViewportSize({ width: 1200, height: 800 }); await p.setContent(vidro(1200, 800, cores, base, 17 + i * 31)); await p.waitForTimeout(100);
    await p.screenshot({ path: path.join(OUT, 'arte-' + (i + 1) + '.jpg'), quality: 84, type: 'jpeg' });
  }
  const palcos = [['main', '#F16530'], ['303', '#7B4BD6'], ['tropik', '#E1474A'], ['paralello', '#F6B932'], ['beach', '#21A697'], ['artboat', '#2F7FE0'], ['circulou', '#B8D94A']];
  for (let i = 0; i < palcos.length; i++) { const [id, cor] = palcos[i];
    await p.setViewportSize({ width: 900, height: 600 }); await p.setContent(vidro(900, 600, [cor, C[(i + 1) % 5], cor, C[(i + 3) % 5]], cor, 101 + i * 13)); await p.waitForTimeout(100);
    await p.screenshot({ path: path.join(OUT, 'palco-' + id + '.jpg'), quality: 84, type: 'jpeg' });
  }
  await b.close(); console.log('ok');
})();
