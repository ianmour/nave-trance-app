#!/usr/bin/env node
// Legenda MODERNA (estilo da referência referencias/ref-lizzie-moderna-01.mp4): letra fina minúscula (Manrope 300), 1–2 palavras
// por vez, colada na fala; palavra-chave em degradê na cor da marca + traço fino embaixo. Uso:
// node gerar-legenda-simples.mjs <projeto> <palavras.json> <video relativo ao projeto> <duração s> <cor> <palavras-chave separadas por vírgula> [topo px]
import fs from "node:fs";
import path from "node:path";

const [P, TJ, VID, DUR_S, COR, CH, TOPO] = process.argv.slice(2);
const W = 1080, H = 1920, DUR = +DUR_S, TOP = +(TOPO || 1330);
const f = (n) => (+n).toFixed(3);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const nrm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const PAL = JSON.parse(fs.readFileSync(TJ, "utf8")).transcription.map((x) => ({ texto: x.text.trim(), ini: x.offsets.from / 1000, fim: x.offsets.to / 1000 }));
const CHAVES = new Set(CH.split(",").map(nrm));
const eh = (p) => CHAVES.has(nrm(p.texto));
const grupos = []; let g = [];
PAL.forEach((p, i) => { const q = PAL[i + 1]; g.push(p); if (!q || /[.,!?;:]$/.test(p.texto) || q.ini - p.fim >= 0.3 || g.length >= 2) { grupos.push(g); g = []; } });
if (g.length) grupos.push(g);
let lh = "", js = "";
grupos.forEach((gr, i) => {
  const a = Math.max(0.02, gr[0].ini - 0.05), prox = grupos[i + 1];
  const b = Math.min(prox ? prox[0].ini - 0.03 : DUR, gr.at(-1).fim + 0.45, DUR - 0.05);
  if (b - a < 0.1) return;
  const txt = gr.map((p) => `<span class="${eh(p) ? "ch" : "nm"}">${esc(p.texto.replace(/[.,!?;:]+$/, "").toLowerCase())}</span>`).join(" ");
  lh += `      <div id="lg${i}" class="clip grupo" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="5"><div class="cx">${txt}</div></div>\n`;
  js += `      tl.fromTo("#lg${i} .cx", { opacity: 0, y: 16, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.16, ease: "power2.out" }, ${f(a)});\n`;
});
fs.writeFileSync(path.join(P, "index.html"), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;500;700&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #000; }
      #main { position: relative; width: 100%; height: 100%; overflow: hidden; }
      #fundo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      .grupo { position: absolute; left: 80px; width: 920px; top: ${TOP}px; text-align: center; z-index: 5; }
      .cx { display: inline-block; font-family: "Manrope"; font-weight: 300; font-size: 84px; line-height: 1.1; letter-spacing: -0.035em; color: #fff; text-shadow: 0 4px 24px rgba(0,0,0,0.55); }
      .nm, .ch { display: inline-block; margin: 0 0.1em; }
      .ch { position: relative; font-weight: 500; background: linear-gradient(100deg, #9CC3FF 0%, #4F8DFF 50%, ${COR} 100%); -webkit-background-clip: text; background-clip: text; color: transparent; text-shadow: none; filter: drop-shadow(0 4px 18px rgba(0,0,0,0.45)); }
      .ch::after { content: ""; position: absolute; left: 6%; right: 6%; bottom: -4px; height: 4px; border-radius: 3px; background: ${COR}; }
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="${W}" data-height="${H}">
      <video id="fundo" class="clip" src="${VID}" data-start="0" data-duration="${DUR}" data-track-index="0" data-has-audio="true"></video>
${lh}    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
${js}      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`);
console.log(`ok: ${grupos.length} legendas, ${DUR}s`);
