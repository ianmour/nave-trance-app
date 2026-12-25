#!/usr/bin/env node
// Keylle Lima — ESTILO PRÓPRIO (estilo 5, "no jeito das referências"), aplicado ao vídeo do Sistema S (v2).
// Cor de cinema quente + gradiente leve no pé; ele enquadrado mais perto e mais alto; texto no peito, longe do rosto.
// Frases-chave em 3 tamanhos (pequena / GIGANTE / itálico azul), risco azul por cima da palavra, cartão branco de
// manchete, palavras soltas na parede acima da cabeça, tarja "economista". Sem música; efeitos baixos.
// Uso: node gerar-keylle-estilo5.mjs <projeto> <palavras.json>   (palavras.json = [{w,s,e}])
import fs from "node:fs";
import path from "node:path";

const [P, TJ] = process.argv.slice(2);
const W = 1080, H = 1920, VID = 86.6, DUR = 88.2;
const AZ = "#3D7BFF", AZC = "#8DB0FF";
const f = (n) => (+n).toFixed(3);
const nrm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const CORRIGE = { "reconheça": "reconheço", "Porque": "Por que", "à": "às" };
const PAL = JSON.parse(fs.readFileSync(TJ, "utf8")).map((x) => ({ t: CORRIGE[x.w] || x.w, a: x.s, b: x.e }));
// pontuação que o whisper errou
const pont = (depois, novo) => { const p = PAL.find((q) => q.a >= depois); p.t = novo; };
pont(49.8, "prioridades?"); pont(63.0, "responsabilidade?"); pont(85.4, "prioridades?");
const em = (palavra, depois = 0) => { const p = PAL.find((q) => q.a >= depois && nrm(q.t) === nrm(palavra)); if (!p) throw new Error("palavra " + palavra + " " + depois); return p.a; };

let html = "", js = "", trilha = 10;
const A = (s) => (js += "      " + s + "\n");
let nsom = 0;
const som = (arq, t, vol) => (html += `      <audio id="sfx${nsom++}" class="clip" src="assets/sfx/${arq}" data-start="${f(t)}" data-duration="${f(Math.min(2.5, DUR - t))}" data-track-index="${trilha++}" data-volume="${vol}"></audio>\n`);
const ocupado = []; // trechos em que a legenda pequena some (texto grande na tela)

// ---------- câmera ----------
// B = enquadramento base (mais perto e mais alto), T = fechado, X = bem fechado
const CAM = { B: [1.12, -190], T: [1.3, -330], X: [1.4, -410] };
const cortes = [[0, "B"], [7.85, "T"], [14.1, "B"], [16.8, "T"], [18.62, "B"], [33.45, "T"], [35.45, "B"], [40.66, "T"], [44.7, "B"], [50.78, "T"], [53.6, "B"], [61.0, "T"], [64.05, "B"], [72.66, "X"], [73.68, "B"], [78.48, "T"], [82.58, "B"]];
cortes.forEach(([t, k], i) => { A(`tl.set("#cam", { scale: ${CAM[k][0]}, y: ${CAM[k][1]} }, ${f(t)});`); if (i && i % 2 === 0) som("whoosh-short.mp3", t - 0.1, 0.08); });
A(`tl.fromTo("#cam", { scale: 1.12, y: -190 }, { scale: 1.2, y: -260, duration: 7.8, ease: "none" }, 0);`); // gancho
A(`tl.fromTo("#cam", { scale: 1.12, y: -190 }, { scale: 1.27, y: -310, duration: 8.5, ease: "none" }, 64.05);`); // indignação
A(`tl.fromTo("#cam", { scale: 1.12, y: -190 }, { scale: 1.22, y: -280, duration: 3.9, ease: "none" }, 82.58);`); // final

// ---------- bloco: frase em 3 tamanhos, no peito ----------
let nb = 0;
const gig = (txt) => Math.round(Math.min(190, 950 / (txt.length * 0.68)));
function bloco(linhas, fim, top = 1215) {
  const id = "b" + nb++, a = linhas[0].t - 0.08;
  ocupado.push([a, fim]);
  html += `      <div id="${id}" class="clip bl" style="top:${top}px" data-start="${f(a)}" data-duration="${f(fim - a)}" data-track-index="${trilha++}">${linhas.map((l, i) => {
    const st = l.k === "g" ? ` style="font-size:${l.tam || gig(l.x)}px"` : l.tam ? ` style="font-size:${l.tam}px"` : "";
    return `<div class="${l.k}" id="${id}l${i}"${st}><span class="${l.risco ? "risco" : ""}">${l.x}${l.risco ? `<i id="${id}r${i}"></i>` : ""}</span></div>`;
  }).join("")}</div>\n`;
  linhas.forEach((l, i) => {
    const ent = l.k === "g" ? `{ opacity: 0, scale: 1.12, filter: "blur(16px)" }` : `{ opacity: 0, y: 18, filter: "blur(10px)" }`;
    A(`tl.fromTo("#${id}l${i}", ${ent}, { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", duration: ${l.k === "g" ? 0.3 : 0.28}, ease: "power3.out" }, ${f(l.t - 0.06)});`);
    if (l.k === "g") som("pop.mp3", l.t - 0.06, 0.1);
    if (l.risco) {
      A(`tl.fromTo("#${id}r${i}", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power2.inOut" }, ${f(l.risco)});`);
      A(`tl.to("#${id}l${i}", { opacity: 0.55, duration: 0.3 }, ${f(l.risco)});`);
      som("whoosh-short.mp3", l.risco - 0.05, 0.1);
    }
  });
  if (fim < DUR) A(`tl.to("#${id}", { opacity: 0, filter: "blur(10px)", duration: 0.22, ease: "power2.in" }, ${f(fim - 0.22)});`);
}

// 1. gancho
bloco([{ k: "p", x: "fazer um", t: em("fazer") }, { k: "g", x: "AJUSTE", t: em("ajuste") }, { k: "s", x: "fiscal", t: em("fiscal") }], 3.98);
bloco([{ k: "p", x: "buscar mais recursos de", t: em("recursos") }, { k: "g", x: "QUEM PRODUZ?", t: em("quem") }], 7.82);

// 2. manchete: Congresso aprovou
{
  const a = em("Congresso") - 0.05, fim = 13.95;
  html += `      <div id="card" class="clip cartao" data-start="${f(a)}" data-duration="${f(fim - a)}" data-track-index="${trilha++}"><div class="k">Economia</div><div class="m">Congresso aprova: retenção do Sistema S passa de 3,5% para 7%</div><div class="ft">Congresso Nacional · medida aprovada</div></div>\n`;
  A(`tl.fromTo("#card", { opacity: 0, y: 50, scale: 0.94, filter: "blur(8px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.42, ease: "power3.out" }, ${f(a)});`);
  A(`tl.to("#card", { opacity: 0, y: -20, filter: "blur(8px)", duration: 0.25, ease: "power2.in" }, ${f(fim - 0.25)});`);
  som("notification.mp3", a, 0.18);
}
// 3. 3,5% riscado → 7%
bloco([{ k: "p", x: "passou de", t: em("passou") }, { k: "g", x: "3,5%", t: em("3,5%"), tam: 200, risco: em("7%") - 0.1 }, { k: "s", x: "para 7%", t: em("7%"), tam: 150 }], 16.78);
som("impact-bass-1.mp3", em("7%"), 0.22);
// 4. detalhe importante
bloco([{ k: "p", x: "um detalhe", t: em("detalhe") }, { k: "g", x: "IMPORTANTE", t: em("importante") }], 18.6);
// 5. empresários
bloco([{ k: "p", x: "pagas pelos próprios", t: em("pagas") }, { k: "g", x: "EMPRESÁRIOS", t: em("empresários") }, { k: "s", x: "setor produtivo", t: em("setor") }], 25.84);

// 6. palavras soltas acima da cabeça: o que esses recursos fazem
{
  const it = [["Qualificação", em("qualificar"), 95, 70, 0, 1], ["Inovação", em("inovação"), 175, 62, 0, 1], ["Competitividade", em("competitividade"), 245, 50, 0, 1]];
  const fim = em("Mas", 33) - 0.05;
  it.forEach(([x, t, top, tam], i) => {
    html += `      <div id="fl${i}" class="clip fl" style="top:${top}px;font-size:${tam}px" data-start="${f(t - 0.06)}" data-duration="${f(fim - t + 0.06)}" data-track-index="${trilha++}">${x}</div>\n`;
    A(`tl.fromTo("#fl${i}", { opacity: 0, y: 20, filter: "blur(14px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.35, ease: "power3.out" }, ${f(t - 0.06)});`);
    som("click-soft.mp3", t - 0.04, 0.22);
  });
  A(`tl.to("#fl0", { opacity: 0.7, filter: "blur(1.5px)", duration: 0.4 }, ${f(it[1][1])});`);
  A(`tl.to("#fl0", { opacity: 0.5, filter: "blur(3px)", duration: 0.4 }, ${f(it[2][1])});`);
  A(`tl.to("#fl1", { opacity: 0.7, filter: "blur(1.5px)", duration: 0.4 }, ${f(it[2][1])});`);
  A(`tl.to(".fl", { opacity: 0, filter: "blur(12px)", duration: 0.25 }, ${f(fim - 0.25)});`);
}
// 7. quem produz riscado
bloco([{ k: "p", x: "reduzindo os recursos de", t: em("reduzindo") }, { k: "g", x: "QUEM PRODUZ", t: em("quem", 37), risco: em("ampliar") }, { k: "s", x: "para ampliar a arrecadação", t: em("ampliar"), tam: 84 }], 40.62);
// 8. tarja economista
{
  const a = em("como", 42) - 0.05, fim = 44.68;
  html += `      <div id="tarja" class="clip" data-start="${f(a)}" data-duration="${f(fim - a)}" data-track-index="${trilha++}"><i></i><b>KEYLLE LIMA</b><span>economista</span></div>\n`;
  A(`tl.fromTo("#tarja i", { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "power3.out" }, ${f(a)});`);
  A(`tl.fromTo("#tarja b, #tarja span", { opacity: 0, x: -20, filter: "blur(8px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.35, stagger: 0.12, ease: "power3.out" }, ${f(a + 0.1)});`);
  A(`tl.to("#tarja", { opacity: 0, duration: 0.25 }, ${f(fim - 0.25)});`);
  som("whoosh.mp3", a - 0.05, 0.08);
}
// 9. prioridades
bloco([{ k: "p", x: "quais são as nossas", t: em("quais") }, { k: "g", x: "PRIORIDADES?", t: em("prioridades", 49) }], 50.75);

// 10. cartão: o que uma empresa faz
{
  const a = em("ela", 53) - 0.05, fim = em("Por que", 60) - 0.08;
  const it = [["Rever a estrutura", em("rever")], ["Eliminar desperdícios", em("eliminar")], ["Melhorar prioridades", em("melhorar", 56)], ["Fazer escolhas certas", em("fazer", 58)]];
  html += `      <div id="ck" class="clip cartao" style="top:1110px" data-start="${f(a)}" data-duration="${f(fim - a)}" data-track-index="${trilha++}"><div class="k">Numa empresa em crise</div>${it.map((x, i) => `<div class="li" id="li${i}"><span class="bx"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>${x[0]}</div>`).join("")}</div>\n`;
  A(`tl.fromTo("#ck", { opacity: 0, y: 50, scale: 0.94, filter: "blur(8px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.42, ease: "power3.out" }, ${f(a)});`);
  it.forEach(([, t], i) => {
    A(`tl.fromTo("#li${i}", { opacity: 0.28 }, { opacity: 1, duration: 0.2 }, ${f(t - 0.05)});`);
    A(`tl.fromTo("#li${i} .bx", { backgroundColor: "#E3E7EF", scale: 0.7 }, { backgroundColor: "${AZ}", scale: 1, duration: 0.28, ease: "back.out(2.5)" }, ${f(t - 0.05)});`);
    som("click-soft.mp3", t - 0.05, 0.25);
  });
  A(`tl.to("#ck", { opacity: 0, y: -20, filter: "blur(8px)", duration: 0.25, ease: "power2.in" }, ${f(fim - 0.25)});`);
}
// 11. Estado
bloco([{ k: "p", x: "por que não exigimos do", t: em("exigimos") }, { k: "g", x: "ESTADO", t: em("Estado", 62) }, { k: "s", x: "a mesma responsabilidade?", t: em("mesma"), tam: 84 }], 64.05);
// 12. setor produtivo → SERÁ MESMO?
bloco([{ k: "p", x: "dizem defender o", t: em("dizem") }, { k: "g", x: "SETOR PRODUTIVO", t: em("setor", 71) }], 72.62);
som("riser.mp3", em("Será") - 2.3, 0.1);
bloco([{ k: "g", x: "SERÁ", t: em("Será"), tam: 210 }, { k: "s", x: "mesmo?", t: em("mesmo", 72), tam: 170 }], 73.66, 1180);
som("impact-bass-2.mp3", em("Será") - 0.04, 0.22);
// 13. Estado x economia
bloco([{ k: "p", x: "um Estado que trabalhe para que a", t: em("trabalhe") }, { k: "g", x: "ECONOMIA", t: em("economia", 77) }, { k: "s", x: "cresça", t: em("cresça") }], 78.5);
bloco([{ k: "p", x: "apenas para sustentar o", t: em("apenas") }, { k: "g", x: "ESTADO", t: em("Estado", 82) }], 82.6);
// 14. final: inversão de prioridades
bloco([{ k: "p", x: "até quando vamos aceitar essa", t: em("aceitar") }, { k: "g", x: "INVERSÃO", t: em("inversão") }, { k: "s", x: "de prioridades?", t: em("prioridades", 85) }], DUR);
som("whoosh-cinematic.mp3", em("inversão") - 0.1, 0.16);
// fim: a imagem escurece e a frase final fica sozinha no preto por ~1,5 s
html += `      <div id="preto" class="clip" data-start="${f(VID - 0.5)}" data-duration="${f(DUR - VID + 0.5)}" data-track-index="${trilha++}"></div>\n`;
A(`tl.fromTo("#preto", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "none" }, ${f(VID - 0.5)});`);
A(`tl.to("#b12", { opacity: 0, duration: 0.5, ease: "none" }, ${f(DUR - 0.5)});`);

// ---------- legenda pequena (fora dos blocos) ----------
const pula = (p) => ocupado.some(([a, b]) => p.a >= a - 0.02 && p.a < b);
const vis = PAL.filter((p) => !pula(p));
const grupos = []; let g = [];
vis.forEach((p, i) => { const q = vis[i + 1]; g.push(p); if (!q || /[.,!?;:]$/.test(p.t) || q.a - p.b >= 0.35 || g.length >= 3 || pula({ a: (p.b + q.a) / 2 })) { grupos.push(g); g = []; } });
grupos.forEach((gr, i) => {
  const a = Math.max(0.02, gr[0].a - 0.05), prox = grupos[i + 1];
  let b = Math.min(prox ? prox[0].a - 0.03 : DUR, gr.at(-1).b + 0.45, DUR - 0.1);
  const blo = ocupado.find(([x]) => x > a); if (blo) b = Math.min(b, blo[0] - 0.02);
  if (b - a < 0.12) return;
  const ws = gr.map((p, k) => `<span class="w" id="g${i}w${k}">${p.t.replace(/[,;:.]$/, "")}</span>`).join(" ");
  html += `      <div id="g${i}" class="clip leg" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="5">${ws}</div>\n`;
  gr.forEach((p, k) => A(`tl.fromTo("#g${i}w${k}", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }, ${f(Math.max(a, p.a - 0.04))});`));
});

fs.writeFileSync(path.join(P, "index.html"), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;800&family=Instrument+Serif:ital@1&family=Inter:wght@500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #000; font-family: "Poppins", sans-serif; }
      #main { position: relative; width: 100%; height: 100%; overflow: hidden; }
      #cam { position: absolute; inset: 0; transform-origin: 50% 0%; }
      #fala { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: contrast(1.1) saturate(0.88) sepia(0.16) brightness(0.97); }
      #vig { position: absolute; inset: 0; z-index: 8; pointer-events: none; background: radial-gradient(ellipse 85% 70% at 50% 35%, transparent 45%, rgba(12,7,3,0.45) 100%), linear-gradient(180deg, transparent 62%, rgba(12,7,3,0.38) 85%, rgba(12,7,3,0.5)); }
      .leg { position: absolute; left: 60px; right: 60px; top: 1475px; z-index: 20; text-align: center; font-weight: 600; font-size: 50px; line-height: 1.15; letter-spacing: -0.01em; color: #fff; text-shadow: 0 2px 16px rgba(0,0,0,0.7), 0 1px 4px rgba(0,0,0,0.5); }
      .w { display: inline-block; }
      .bl { position: absolute; left: 0; right: 0; z-index: 22; text-align: center; color: #fff; text-shadow: 0 4px 30px rgba(0,0,0,0.55), 0 2px 8px rgba(0,0,0,0.45); }
      .bl > div { will-change: transform, filter, opacity; }
      .p { font-weight: 500; font-size: 56px; letter-spacing: -0.01em; text-shadow: 0 2px 10px rgba(0,0,0,0.55), 0 4px 30px rgba(0,0,0,0.5); }
      .g { font-weight: 800; line-height: 1.08; letter-spacing: -0.04em; text-transform: uppercase; }
      .s { font-family: "Instrument Serif", serif; font-style: italic; font-size: 110px; line-height: 1.02; color: ${AZC}; }
      .risco { position: relative; display: inline-block; }
      .risco i { position: absolute; left: -14px; right: -14px; top: 50%; height: 14px; margin-top: -7px; background: ${AZ}; border-radius: 3px; transform-origin: 0 50%; rotate: -2deg; box-shadow: 0 0 18px rgba(61,123,255,0.6); }
      .cartao { position: absolute; left: 110px; right: 110px; top: 1215px; z-index: 22; background: #fff; color: #111; border-radius: 28px; padding: 30px 38px 28px; box-shadow: 0 24px 60px rgba(0,0,0,0.35); font-family: "Inter", sans-serif; }
      .cartao .k { display: inline-block; font-size: 19px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; background: #E8F0FF; color: ${AZ}; padding: 6px 12px; border-radius: 6px; margin-bottom: 14px; }
      #card { text-align: center; }
      #card .m { font-size: 42px; font-weight: 600; line-height: 1.25; letter-spacing: -0.015em; }
      #card .ft { font-size: 21px; color: #8a8a8a; margin-top: 12px; }
      #ck .li { display: flex; align-items: center; gap: 20px; font-size: 40px; font-weight: 600; letter-spacing: -0.02em; margin-top: 14px; }
      #ck .bx { width: 46px; height: 46px; border-radius: 13px; display: grid; place-items: center; flex: none; }
      #ck .bx svg { width: 32px; height: 32px; }
      .fl { position: absolute; left: 0; right: 0; z-index: 18; text-align: center; color: #fff; font-weight: 600; text-transform: uppercase; letter-spacing: 0.03em; text-shadow: 0 2px 8px rgba(30,18,8,0.55), 0 4px 34px rgba(30,18,8,0.55); }
      #tarja { position: absolute; left: 80px; top: 1150px; z-index: 22; color: #fff; padding: 22px 34px 24px; border-radius: 18px; background: rgba(10,18,40,0.78); backdrop-filter: blur(12px); }
      #tarja i { display: block; width: 90px; height: 5px; background: ${AZ}; margin-bottom: 16px; transform-origin: 0 50%; }
      #tarja b { display: block; font-weight: 600; font-size: 40px; letter-spacing: 0.14em; }
      #tarja span { display: block; font-family: "Instrument Serif", serif; font-style: italic; font-size: 64px; color: ${AZC}; line-height: 1; margin-top: 2px; }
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
console.log("ok", nb, "blocos,", nsom, "sons");
