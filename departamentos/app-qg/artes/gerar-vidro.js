// Fundo dos cartões: o gradiente da LOGO (cônico, mesmas cores e ordem do ícone) desfocado,
// com acabamento de vidro (véu fosco + reflexo + grão). Sem ícone, sem placas.
// Uso: node gerar-vidro.js → ../app/up/artes/
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = path.resolve(__dirname, '../app/up/artes'); fs.mkdirSync(OUT, { recursive: true });
const LOGO = '#C13CFF,#7B5CFF,#00C2A8,#FFB703,#FF5E3A,#C13CFF,#7B5CFF,#00C2A8,#FFB703,#FF5E3A,#C13CFF';
// canvas da logo começa em -67.5° (eixo x); no CSS o 0° é para cima: 22.5°
function vidro(w, h, cx, cy, giro, zoom) {
  return `<html><body style="margin:0"><div style="width:${w}px;height:${h}px;position:relative;overflow:hidden;background:#7B5CFF">
  <div style="position:absolute;inset:${-w * .3}px;background:conic-gradient(from ${22.5 + giro}deg at ${cx}% ${cy}%, ${LOGO});filter:blur(${w * .05}px);transform:scale(${zoom})"></div>
  <div style="position:absolute;inset:0;background:linear-gradient(160deg,rgba(255,255,255,.30),rgba(255,255,255,.08) 45%,rgba(255,255,255,.14))"></div>
  <div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,0) 25%,rgba(255,255,255,.28) 38%,rgba(255,255,255,0) 52%)"></div>
  <svg width="${w}" height="${h}" style="position:absolute;inset:0;opacity:.10;mix-blend-mode:overlay"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg></div></body></html>`;
}
function vidroCor(w, h, c, v1, v2) {
  return vidro(w, h, 50, 50, 0, 1).replace(/conic-gradient\([^"]*\)\;/, `radial-gradient(circle at 25% 20%, ${v1}, transparent 55%), radial-gradient(circle at 85% 85%, ${v2}, transparent 50%), ${c};`);
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 1 });
  // cada cartão mostra um pedaço diferente do mesmo gradiente da logo
  const pos = [[50, 50, 0], [20, 30, 40], [80, 70, 80], [30, 80, 120], [70, 20, 160], [50, 50, 200], [15, 60, 240], [85, 40, 280], [40, 25, 320], [60, 75, 20], [25, 45, 60], [75, 55, 100], [50, 35, 140]];
  for (let i = 0; i < pos.length; i++) { await p.setViewportSize({ width: 1200, height: 800 }); await p.setContent(vidro(1200, 800, pos[i][0], pos[i][1], pos[i][2], 1)); await p.waitForTimeout(80); await p.screenshot({ path: path.join(OUT, 'arte-' + (i + 1) + '.jpg'), quality: 86, type: 'jpeg' }); }
  // cada palco na SUA cor (tirada da logo), com as vizinhas dela no gradiente e o mesmo vidro
  const palcos = [['main', '#FF5E3A', '#FFB703', '#E64C9E'], ['303', '#C13CFF', '#E64C9E', '#7B5CFF'], ['tropik', '#E64C9E', '#FF5E3A', '#C13CFF'], ['paralello', '#FFB703', '#FF5E3A', '#00C2A8'],
    ['beach', '#00C2A8', '#3D8FD5', '#FFB703'], ['artboat', '#3D8FD5', '#7B5CFF', '#00C2A8'], ['circulou', '#7B5CFF', '#C13CFF', '#3D8FD5']];
  for (const [id, c, v1, v2] of palcos) { await p.setViewportSize({ width: 900, height: 600 }); await p.setContent(vidroCor(900, 600, c, v1, v2)); await p.waitForTimeout(80); await p.screenshot({ path: path.join(OUT, 'palco-' + id + '.jpg'), quality: 86, type: 'jpeg' }); }
  await b.close(); console.log('ok');
})();
