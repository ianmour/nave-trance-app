#!/usr/bin/env node
// Keylle Lima — ESTILO 6 "minimalista" (3ª referência, ref-c): cor sóbria, letra fina e pequena que surge do desfoque,
// números enormes e finos, cortes secos para tela branca/preta com uma frase só. Sem música; efeitos bem sutis.
// Uso: node gerar-keylle-estilo6.mjs <projeto> <palavras.json>   (palavras.json = [{w,s,e}])
import fs from "node:fs";
import path from "node:path";

const [P, TJ] = process.argv.slice(2);
const W = 1080, H = 1920, VID = 86.6, DUR = 88.2;
const f = (n) => (+n).toFixed(3);
const nrm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const CORRIGE = { "reconheça": "reconheço", "Porque": "Por que", "à": "às" };
const PAL = JSON.parse(fs.readFileSync(TJ, "utf8")).map((x) => ({ t: CORRIGE[x.w] || x.w, a: x.s, b: x.e }));
const pont = (depois, novo) => { PAL.find((q) => q.a >= depois).t = novo; };
pont(49.8, "prioridades?"); pont(63.0, "responsabilidade?"); pont(85.4, "prioridades?");
const em = (palavra, depois = 0) => { const p = PAL.find((q) => q.a >= depois && nrm(q.t) === nrm(palavra)); if (!p) throw new Error("palavra " + palavra); return p.a; };
const fimDe = (palavra, depois = 0) => PAL.find((q) => q.a >= depois && nrm(q.t) === nrm(palavra)).b;

let html = "", js = "", trilha = 10, nsom = 0;
const A = (s) => (js += "      " + s + "\n");
const som = (arq, t, vol) => (html += `      <audio id="sfx${nsom++}" class="clip" src="assets/sfx/${arq}" data-start="${f(t)}" data-duration="${f(Math.min(2.5, DUR - t))}" data-track-index="${trilha++}" data-volume="${vol}"></audio>\n`);
const ocupado = [];

// ---------- câmera: poucos cortes secos, aberto ↔ fechado ----------
const CAM = { B: [1.06, -96], T: [1.22, -240] };
[[0, "B"], [7.85, "T"], [17.0, "B"], [25.85, "T"], [33.45, "B"], [40.66, "T"], [50.78, "B"], [61.0, "T"], [64.05, "B"], [73.68, "T"], [78.48, "B"]]
  .forEach(([t, k]) => A(`tl.set("#cam", { scale: ${CAM[k][0]}, y: ${CAM[k][1]} }, ${f(t)});`));
A(`tl.fromTo("#cam", { scale: 1.06, y: -96 }, { scale: 1.12, y: -150, duration: 7.8, ease: "none" }, 0);`);
A(`tl.fromTo("#cam", { scale: 1.06, y: -96 }, { scale: 1.16, y: -190, duration: 8.6, ease: "none" }, 64.05);`);
A(`tl.fromTo("#cam", { scale: 1.06, y: -96 }, { scale: 1.12, y: -150, duration: 6, ease: "none" }, 78.48);`);

// ---------- chapas: corte seco para tela branca/preta com uma frase ----------
let nc = 0;
function chapa(txt, a, b, cor) {
  const id = "c" + nc++;
  ocupado.push([a, b]);
  html += `      <div id="${id}" class="clip chapa ${cor}" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="${trilha++}"><span>${txt}</span></div>\n`;
  A(`tl.fromTo("#${id} span", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3, ease: "power2.out" }, ${f(a + 0.02)});`);
  som("whoosh-short.mp3", a - 0.06, 0.06);
}
chapa("de quem produz?", em("quem") - 0.05, 7.83, "branca");
chapa("do setor produtivo.", em("setor") - 0.12, 25.83, "preta");
chapa("do Estado.", em("do", 39.5) - 0.05, 40.6, "branca");
// ritmo "sem pausa, sem feriado": a lista da empresa em telas alternadas
{
  const it = [["rever a estrutura,", "rever", 0, "preta"], ["eliminar desperdícios,", "eliminar", 0, "branca"], ["melhorar prioridades,", "melhorar", 56, "preta"], ["fazer escolhas.", "fazer", 58, "branca"]];
  it.forEach(([x, w, d, cor], i) => {
    const a = em(w, d) - 0.06, b = i < it.length - 1 ? em(it[i + 1][1], it[i + 1][2]) - 0.06 : fimDe("corretamente") + 0.25;
    chapa(x, a, b, cor);
  });
}
chapa("Será mesmo?", em("Será") - 0.05, 73.66, "preta");

// ---------- números enormes e finos ----------
{
  const t35 = em("3,5%"), t7 = em("7%"), fim = 16.8;
  ocupado.push([t35 - 0.05, fim]);
  html += `      <div id="n35" class="clip num" style="top:150px;font-size:250px" data-start="${f(t35 - 0.05)}" data-duration="${f(fim - t35 + 0.05)}" data-track-index="${trilha++}">3,5%</div>\n`;
  html += `      <div id="n7l" class="clip fino" style="top:1180px;font-size:70px" data-start="${f(em("para", 15.5) - 0.05)}" data-duration="${f(fim - em("para", 15.5) + 0.05)}" data-track-index="${trilha++}">passou para</div>\n`;
  html += `      <div id="n7" class="clip num" style="top:1270px;font-size:330px" data-start="${f(t7 - 0.05)}" data-duration="${f(fim - t7 + 0.05)}" data-track-index="${trilha++}">7%</div>\n`;
  A(`tl.fromTo("#n35", { opacity: 0, filter: "blur(16px)" }, { opacity: 0.9, filter: "blur(0px)", duration: 0.4, ease: "power2.out" }, ${f(t35 - 0.05)});`);
  A(`tl.to("#n35", { opacity: 0.4, duration: 0.4 }, ${f(t7)});`);
  A(`tl.fromTo("#n7l", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3 }, ${f(em("para", 15.5) - 0.05)});`);
  A(`tl.fromTo("#n7", { opacity: 0, filter: "blur(18px)", scale: 1.06 }, { opacity: 1, filter: "blur(0px)", scale: 1, duration: 0.4, ease: "power2.out" }, ${f(t7 - 0.05)});`);
  A(`tl.to("#n35, #n7l, #n7", { opacity: 0, filter: "blur(10px)", duration: 0.2 }, ${f(fim - 0.2)});`);
  som("click-soft.mp3", t35 - 0.04, 0.15);
  som("impact-bass-1.mp3", t7 - 0.03, 0.1);
}

// ---------- nome: Keylle Lima / economista ----------
{
  const a = em("como", 42) - 0.05, b = 44.68;
  ocupado.push([a, b]);
  html += `      <div id="nome" class="clip fino" style="top:1210px" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="${trilha++}"><span class="pq">Keylle Lima</span><span class="gr">economista</span></div>\n`;
  A(`tl.fromTo("#nome .pq", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.35 }, ${f(a)});`);
  A(`tl.fromTo("#nome .gr", { opacity: 0, filter: "blur(14px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.4 }, ${f(em("economista") - 0.05)});`);
  A(`tl.to("#nome", { opacity: 0, filter: "blur(10px)", duration: 0.25 }, ${f(b - 0.25)});`);
}

// ---------- final: imagem escurece, frase fina sozinha no preto ----------
{
  const a = em("inversão") - 0.06;
  ocupado.push([a, DUR]);
  html += `      <div id="preto" class="clip" data-start="${f(VID - 1.4)}" data-duration="${f(DUR - VID + 1.4)}" data-track-index="${trilha++}"></div>\n`;
  A(`tl.fromTo("#preto", { opacity: 0 }, { opacity: 1, duration: 1.0, ease: "power1.inOut" }, ${f(VID - 1.4)});`);
  html += `      <div id="fim" class="clip fino" style="top:820px;z-index:40" data-start="${f(a)}" data-duration="${f(DUR - a)}" data-track-index="${trilha++}"><span class="gr" id="fim1">inversão</span><span class="pq" id="fim2">de prioridades?</span></div>\n`;
  A(`tl.fromTo("#fim1", { opacity: 0, filter: "blur(16px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.45 }, ${f(a)});`);
  A(`tl.fromTo("#fim2", { opacity: 0, filter: "blur(12px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.4 }, ${f(em("prioridades", 85) - 0.05)});`);
  A(`tl.fromTo("#fim", { y: 420 }, { y: 0, duration: 1.0, ease: "power2.inOut" }, ${f(VID - 1.4)});`);
  A(`tl.to("#fim", { opacity: 0, duration: 0.5 }, ${f(DUR - 0.5)});`);
  som("whoosh-cinematic.mp3", a - 0.1, 0.1);
}

// ---------- legenda fina: 1 a 3 palavras, palavra-chave maior ----------
const CH = new Set(["ajuste", "fiscal", "dobra", "retencao", "empresarios", "inovacao", "competitividade", "reduzindo", "arrecadacao", "prioridades", "responsabilidade", "indignacao", "parlamentares", "economia", "cresca", "sustentar"].map(nrm));
const pula = (p) => ocupado.some(([a, b]) => p.a >= a - 0.02 && p.a < b);
const vis = PAL.filter((p) => !pula(p));
const grupos = []; let g = [];
vis.forEach((p, i) => { const q = vis[i + 1]; g.push(p); if (!q || /[.,!?;:]$/.test(p.t) || q.a - p.b >= 0.35 || g.length >= 3 || pula({ a: (p.b + q.a) / 2 })) { grupos.push(g); g = []; } });
grupos.forEach((gr, i) => {
  const a = Math.max(0.02, gr[0].a - 0.05), prox = grupos[i + 1];
  let b = Math.min(prox ? prox[0].a - 0.03 : DUR, gr.at(-1).b + 0.45, DUR - 0.1);
  const blo = ocupado.find(([x]) => x > a); if (blo) b = Math.min(b, blo[0] - 0.02);
  if (b - a < 0.12) return;
  const ws = gr.map((p, k) => `<span class="w${CH.has(nrm(p.t)) ? " ch" : ""}" id="g${i}w${k}">${p.t.replace(/[,;:.]$/, "")}</span>`).join(" ");
  html += `      <div id="g${i}" class="clip leg" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="5">${ws}</div>\n`;
  gr.forEach((p, k) => A(`tl.fromTo("#g${i}w${k}", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power1.out" }, ${f(Math.max(a, p.a - 0.05))});`));
});

fs.writeFileSync(path.join(P, "index.html"), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@200;300;400;500&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #000; font-family: "Inter Tight", sans-serif; }
      #main { position: relative; width: 100%; height: 100%; overflow: hidden; }
      #cam { position: absolute; inset: 0; transform-origin: 50% 0%; }
      #fala { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: contrast(1.06) saturate(0.62) sepia(0.1) brightness(0.9); }
      #vig { position: absolute; inset: 0; z-index: 8; background: radial-gradient(ellipse 60% 11% at 50% 71%, rgba(0,0,0,0.26), transparent 100%), radial-gradient(ellipse 90% 75% at 50% 35%, transparent 50%, rgba(0,0,0,0.35) 100%); }
      .leg { position: absolute; left: 60px; right: 60px; top: 1290px; z-index: 20; text-align: center; color: #fff; font-weight: 400; font-size: 66px; line-height: 1.1; letter-spacing: -0.045em; text-shadow: 0 2px 18px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.35); }
      .w { display: inline-block; }
      .ch { font-weight: 400; font-size: 1.3em; letter-spacing: -0.05em; }
      .fino { position: absolute; left: 0; right: 0; z-index: 22; text-align: center; color: #fff; font-weight: 300; letter-spacing: -0.045em; text-shadow: 0 2px 18px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.35); }
      .fino .pq { display: block; font-size: 50px; opacity: 0.9; }
      .fino .gr { display: block; font-size: 120px; line-height: 1; }
      .num { position: absolute; left: 0; right: 0; z-index: 22; text-align: center; color: #fff; font-weight: 200; letter-spacing: -0.06em; line-height: 0.9; text-shadow: 0 2px 24px rgba(0,0,0,0.3); }
      .chapa { position: absolute; inset: 0; z-index: 30; display: flex; align-items: center; justify-content: center; font-weight: 300; font-size: 66px; letter-spacing: -0.045em; }
      .branca { background: #F4F3F0; color: #1a1a1a; }
      .preta { background: #0B0B0C; color: #F4F3F0; }
      #preto { position: absolute; inset: 0; background: #000; z-index: 21; opacity: 0; }
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="${W}" data-height="${H}">
      <div id="cam"><video id="fala" class="clip" src="assets/fala.mp4" data-start="0" data-duration="${VID}" data-track-index="0" data-has-audio="true"></video></div>
      <div id="vig"></div>
${html}    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
${js}      tl.set({}, {}, ${DUR});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`);
console.log("ok", nc, "chapas,", nsom, "sons");
