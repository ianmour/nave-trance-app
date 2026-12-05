#!/usr/bin/env node
// Vídeo de abertura do TCC (1920x1080, ~64 s), motion no estilo dos slides (Poppins 300/800, paleta berinjela/ameixa/oliva,
// conchas de sururu nacaradas, traço em linha). Narração já mixada em assets/narracao.wav. Uso: node gerar-tcc-abertura.mjs <projeto>
import fs from "node:fs";
import path from "node:path";
const P = process.argv[2] || ".";
const C = { ber: "#2E1C2C", ame: "#5C3456", mal: "#8E6585", lil: "#C9A9C1", per: "#F4ECF1", lodo: "#4E4A2A", oli: "#7D7845", olc: "#A39D63", fun: "#E9DFE2", lin: "#DCCAD6" };
const DUR = 64;
const f = (n) => (+n).toFixed(3);
const CONCHA = "M0 -1 C 0.45 -0.85 0.55 -0.1 0.42 0.55 C 0.32 0.95 0.05 1.05 -0.15 0.95 C -0.42 0.75 -0.45 0.1 -0.3 -0.45 C -0.22 -0.8 -0.1 -0.98 0 -1 Z";
// concha fechada; cls vai num <g> sem transform (para o GSAP animar), a posição fica no <g> de dentro
const concha = (x, y, r, s, fill, cls = "", extra = "") =>
  `<g class="${cls}" ${extra}><g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="${CONCHA}" fill="${fill}"/><path d="M -0.05 -0.72 C 0.14 -0.3 0.2 0.2 0.1 0.62" fill="none" stroke="${C.per}" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g></g>`;
const brilho = (x, y, s, fill, cls = "") => `<g class="${cls}"><path transform="translate(${x} ${y}) scale(${s})" d="M0 -1 Q 0.22 -0.22 1 0 Q 0.22 0.22 0 1 Q -0.22 0.22 -1 0 Q -0.22 -0.22 0 -1 Z" fill="${fill}"/></g>`;
const METADE = (g) => `<path d="M0 0 C 30 10 62 80 64 150 C 66 205 40 238 8 240 C -28 240 -50 200 -48 150 C -45 85 -25 20 0 0 Z" fill="${C.ber}"/><path d="M0 18 C 24 28 48 88 50 150 C 51 196 32 222 8 224 C -20 224 -36 192 -34 150 C -32 92 -18 36 0 18 Z" fill="url(#${g})"/><path d="M8 50 C 24 100 30 160 18 205" fill="none" stroke="${C.per}" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`;
// concha aberta (duas metades); as metades .mA/.mB giram a partir da dobradiça
const conchaAberta = (id, x, y, s) => `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><g transform="translate(0 -120)"><g class="mA">${METADE("nacar")}</g></g><g transform="translate(0 -120)"><g class="mB">${METADE("nacar2")}</g></g><circle cx="0" cy="-118" r="12" fill="${C.ame}"/></g></g>`;
const traco = (d, cor, w, cls, extra = "") => `<path class="${cls}" d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1" ${extra}/>`;
const onda = (y, amp, per) => { let d = `M -600 ${y}`; for (let x = -600; x < 2600; x += per) d += ` q ${per / 4} ${-amp} ${per / 2} 0 q ${per / 4} ${amp} ${per / 2} 0`; return d; };
const VESTIDO = "M -40 -200 C -25 -178 25 -178 40 -200 L 62 -122 C 52 -82 42 -42 46 -10 C 92 80 140 170 172 222 Q 0 252 -172 222 C -140 170 -92 80 -46 -10 C -42 -42 -52 -82 -62 -122 Z";
const ALCAS = "M -40 -200 L -48 -232 M 40 -200 L 48 -232 M -46 -10 Q 0 4 46 -10";
const PIN = "M 0 0 C -6 -14 -26 -28 -26 -48 A 26 26 0 1 1 26 -48 C 26 -28 6 -14 0 0 Z";
const pin = (id, x, y, nome, lado = 1) => `<g id="${id}"><g transform="translate(${x} ${y})"><path d="${PIN}" fill="${C.lil}"/><circle cx="0" cy="-48" r="10" fill="${C.ber}"/><text x="${lado * 44}" y="-36" font-family="Poppins" font-weight="600" font-size="34" fill="${C.per}" text-anchor="${lado > 0 ? "start" : "end"}">${nome}</text></g></g>`;

// ---------- tempos (fala medida no narracao.wav) ----------
const CENAS = [0, 8.3, 14.9, 24.1, 41.1, 45.75, 53.05];
const fimCena = (i) => (i + 1 < CENAS.length ? CENAS[i + 1] + 0.8 : DUR);
const sons = []; // [arquivo, início, volume, duração]
const SD = { "whoosh-short": 0.57, whoosh: 0.57, "whoosh-cinematic": 3.5, pop: 0.72, "click-soft": 0.37, click: 0.37, riser: 2.6, "impact-bass-1": 2.1, "key-press": 0.43 };
const som = (n, t, v) => sons.push([n, t, v]);

let js = "";
const A = (s) => (js += "      " + s + "\n");
const sobe = (sel, t, d = 0.7, y = 30) => A(`tl.fromTo(${JSON.stringify(sel)}, { opacity: 0, y: ${y} }, { opacity: 1, y: 0, duration: ${d}, ease: "power3.out" }, ${f(t)});`);
const some = (sel, t, d = 0.4) => A(`tl.to(${JSON.stringify(sel)}, { opacity: 0, y: -20, duration: ${d}, ease: "power2.in" }, ${f(t)});`);
const desenha = (sel, t, d, st = 0) => A(`tl.to(${JSON.stringify(sel)}, { strokeDashoffset: 0, duration: ${d}, ease: "power2.inOut"${st ? `, stagger: ${st}` : ""} }, ${f(t)});`);
const salta = (sel, t, st = 0, orig = "50% 50%") => A(`tl.fromTo(${JSON.stringify(sel)}, { scale: 0, opacity: 0, transformOrigin: "${orig}" }, { scale: 1, opacity: 1, duration: 0.55, ease: "back.out(2)"${st ? `, stagger: ${st}` : ""} }, ${f(t)});`);
const flutua = (sel, a, b, amp = 8) => { const n = Math.max(1, Math.floor((b - a) / 2.6)); A(`tl.fromTo(${JSON.stringify(sel)}, { y: ${-amp}, rotation: -2 }, { y: ${amp}, rotation: 2, duration: 2.6, ease: "sine.inOut", repeat: ${n - 1}, yoyo: true, stagger: { each: 0.37, from: "random" } }, ${f(a)});`); };
const fundoConchas = (cor, seed) => { let s = "", r = seed; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 9; i++) { const x = 60 + rnd() * 1800, y = 40 + rnd() * 1000; s += i % 3 ? brilho(x.toFixed(0), y.toFixed(0), 10 + rnd() * 8, cor, "fl") : concha(x.toFixed(0), y.toFixed(0), (rnd() * 360).toFixed(0), (14 + rnd() * 8).toFixed(1), cor, "fl"); }
  return s; };
// entrada de cada cena: círculo ou cortina
const entra = (i, tipo, som1 = "whoosh-short") => {
  const t = CENAS[i]; if (!i) return;
  if (tipo === "circ") A(`tl.fromTo("#c${i}", { clipPath: "circle(0% at 50% 55%)" }, { clipPath: "circle(75% at 50% 55%)", duration: 0.8, ease: "power3.inOut" }, ${f(t)});`);
  else if (tipo === "esq") A(`tl.fromTo("#c${i}", { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "power3.inOut" }, ${f(t)});`);
  else A(`tl.fromTo("#c${i}", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "power3.inOut" }, ${f(t)});`);
  som(som1, t + 0.05, 0.22);
};
let html = "";
const cena = (i, bg, corpo) => (html += `      <div id="c${i}" class="clip cena" data-start="${f(CENAS[i])}" data-duration="${f(fimCena(i) - CENAS[i])}" data-track-index="${1 + (i % 2)}" style="background:${bg}; z-index:${i + 1}">\n${corpo}\n      </div>\n`);

// ================= CENA 0 — Fernão Velho / Lagoa Mundaú (0 – 8.3) =================
{
  const ondas = [0, 1, 2, 3].map((k) => `<g class="onda"><path d="${onda(880 + k * 52, 12 - k * 2, 220 - k * 30)}" fill="none" stroke="${C.per}" stroke-opacity="${0.85 - k * 0.17}" stroke-width="3" stroke-linecap="round" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1" class="ondaT"/></g>`).join("");
  const mangue = [
    "M -220 -330 C -260 -420 -160 -500 -80 -470 C -40 -560 90 -560 120 -480 C 200 -510 280 -430 240 -360 C 300 -320 260 -230 180 -250 C 140 -200 40 -210 20 -250 C -40 -200 -160 -220 -170 -270 C -250 -260 -280 -320 -220 -330 Z",
    "M -20 -250 C -10 -180 -20 -120 -10 -60", "M 40 -250 C 30 -180 40 -120 30 -60",
    "M -10 -60 C -60 -60 -110 -20 -130 0", "M 0 -70 C -20 -40 -40 -20 -50 0", "M 30 -60 C 60 -40 80 -20 90 0", "M 30 -70 C 90 -70 150 -30 170 0",
    "M -15 -120 C -90 -110 -170 -50 -200 0", "M 40 -120 C 120 -110 200 -50 230 0",
    "M -120 -380 C -60 -400 0 -360 40 -300", "M 140 -420 C 100 -380 60 -330 50 -280",
  ].map((d) => traco(d, C.per, 3, "mg")).join("");
  const canoa = traco("M -170 -14 C -110 22 110 22 170 -14 L 150 -24 C 70 -8 -70 -8 -150 -24 Z", C.per, 3, "cn") + traco("M 30 -110 L 100 16", C.olc, 4, "cn") + `<circle class="cnp" cx="-20" cy="-60" r="14" fill="none" stroke="${C.per}" stroke-width="3"/>` + traco("M -20 -46 L -20 -14 M -20 -34 L 20 -56", C.per, 3, "cn");
  const balde = (k, x) => {
    let cs = "";
    const pos = [[-50, -160, 40], [-20, -170, -30], [12, -166, 80], [44, -160, -60], [-34, -180, 120], [4, -186, 10], [30, -178, -110]];
    pos.forEach(([dx, dy, r], j) => (cs += concha(dx, dy, r, 17, `url(#${j % 2 ? "nacar" : "nacar2"})`, `cai cai${k}`)));
    return `<g class="balde" id="balde${k}"><g transform="translate(${x} 860)"><ellipse cx="0" cy="-150" rx="85" ry="14" fill="#2B2817"/>${cs}<path d="M -85 -150 L 85 -150 L 65 0 L -65 0 Z" fill="#3E3A22" stroke="${C.per}" stroke-width="3" stroke-linejoin="round"/><path d="M -85 -150 A 85 14 0 0 0 85 -150" fill="none" stroke="${C.per}" stroke-width="3"/><path d="M -72 -100 L 72 -100" stroke="${C.olc}" stroke-width="3" opacity="0.6"/><path d="M -82 -150 C -82 -250 82 -250 82 -150" fill="none" stroke="${C.per}" stroke-width="3"/></g></g>`;
  };
  const porta = traco("M 1250 860 L 1250 420 C 1250 300 1560 300 1560 420 L 1560 860", C.olc, 4, "pt") + traco("M 1280 860 L 1280 430 C 1280 335 1530 335 1530 430 L 1530 860", C.olc, 2, "pt") + traco("M 960 860 L 1900 860", C.olc, 3, "pt") + traco("M 1650 470 L 1830 470 L 1830 650 L 1650 650 Z M 1740 470 L 1740 650 M 1650 560 L 1830 560", C.olc, 3, "pt");
  cena(0, C.lodo, `        <svg class="tela" viewBox="0 0 1920 1080">${fundoConchas("#5A5634", 7)}<g id="mangue"><g transform="translate(1680 870)">${mangue}</g></g><g id="canoa"><g transform="translate(860 905)">${canoa}</g></g>${porta}${balde(0, 1150)}${balde(1, 1405)}${balde(2, 1660)}${ondas}</svg>
        <div class="t" id="r0" style="left:128px; top:120px;"><p class="rotulo" style="color:${C.olc}">Fernão Velho · Maceió, AL</p></div>
        <div class="t h" id="h0a" style="left:128px; top:200px; color:${C.per}; font-size:118px;"><span class="w">Fernão</span> <span class="w"><b>Velho</b></span></div>
        <div class="t h" id="h0b" style="left:128px; top:352px; color:${C.per}; font-size:84px;"><span class="w">às margens da</span><br><span class="w"><b>Lagoa Mundaú</b></span></div>
        <div class="t h" id="h0c" style="left:128px; top:250px; color:${C.per}; font-size:92px;"><span class="w">baldes de</span><br><span class="w"><b>cascas</b></span><br><span class="w"><b>de sururu</b></span></div>
        <div class="t" id="h0d" style="left:132px; top:590px; color:${C.olc}; font-size:40px; font-weight:300;">nas portas das casas</div>`);
  sobe("#r0", 0.5);
  A(`tl.fromTo("#h0a .w", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.28 }, 0.7);`);
  A(`tl.fromTo("#h0b .w", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.36 }, 1.9);`);
  desenha("#c0 .ondaT", 0.2, 1.6, 0.15);
  A(`tl.fromTo("#c0 .onda", { x: 0 }, { x: -440, duration: 8.6, ease: "none" }, 0);`);
  desenha("#c0 .mg", 1.0, 1.6, 0.06);
  desenha("#c0 .cn", 2.4, 0.8, 0.1); A(`tl.fromTo("#c0 .cnp", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 2.8);`);
  A(`tl.fromTo("#canoa", { y: -4, rotation: -1.5 }, { y: 5, rotation: 1.5, duration: 1.6, ease: "sine.inOut", repeat: 4, yoyo: true, transformOrigin: "50% 100%" }, 0.3);`);
  A(`tl.fromTo("#canoa", { x: 0 }, { x: -140, duration: 8, ease: "none" }, 0.3);`);
  // virada para os baldes
  some("#h0a", 4.15); some("#h0b", 4.2);
  A(`tl.to("#mangue", { x: 420, opacity: 0, duration: 0.7, ease: "power2.in" }, 4.0);`);
  A(`tl.fromTo("#h0c .w", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", stagger: 0.32 }, 4.45);`);
  desenha("#c0 .pt", 4.3, 1.0, 0.08);
  salta("#c0 .balde", 4.5, 0.18, "50% 100%");
  [0, 1, 2].forEach((k) => {
    A(`tl.fromTo("#c0 .cai${k}", { y: -760, opacity: 1 }, { y: 0, duration: 0.55, ease: "power2.in", stagger: 0.09 }, ${f(5.0 + k * 0.32)});`);
    som("click-soft", 5.5 + k * 0.32, 0.16); som("click-soft", 5.75 + k * 0.32, 0.12);
  });
  sobe("#h0d", 6.45);
  flutua("#c0 .fl", 0, 8.9, 10);
  som("whoosh", 0.45, 0.16); som("pop", 4.5, 0.14); som("pop", 4.68, 0.12); som("pop", 4.86, 0.12); som("key-press", 6.45, 0.1);
}

// ================= CENA 1 — Rúbia Safira enxerga matéria-prima (8.3 – 14.9) =================
{
  const i = 1;
  cena(i, C.per, `        <svg class="tela" viewBox="0 0 1920 1080">${fundoConchas(C.lin, 21)}${conchaAberta("ca1", 390, 600, 1.75)}<g id="ligacao">${traco("M 520 330 C 600 230 700 230 760 300", C.mal, 3, "lg", 'stroke-dasharray="1"')}</g><g transform="translate(905 520) scale(1.3)">${traco(VESTIDO, C.ber, 3.5, "cq")}${traco(ALCAS, C.ber, 3, "cq")}${traco("M -30 40 C -10 120 -20 180 -40 236 M 20 30 C 40 110 60 170 80 230", C.mal, 2, "cq")}</g></svg>
        <div class="foto" id="f1" style="left:1340px; top:140px; width:440px; height:542px;"><img src="assets/fotos/rubia-insta.jpg"></div>
        <div class="t" id="r1" style="left:1340px; top:712px;"><p class="rotulo" style="color:${C.mal}">Rúbia Safira · Saifi</p></div>
        <div class="t" id="r1b" style="left:1340px; top:760px; font-size:32px; font-weight:300; color:${C.ame}">estilista alagoana</div>
        <div class="t h" id="h1" style="left:128px; top:850px; color:${C.ber}; font-size:104px;"><span class="w">enxergou</span> <span class="w"><b>matéria-prima</b></span></div>`);
  entra(i, "circ");
  salta("#ca1", 8.6, 0, "50% 50%");
  A(`tl.fromTo("#ca1 .mA", { rotation: 0, transformOrigin: "43% 0%" }, { rotation: -26, duration: 0.9, ease: "back.out(1.6)" }, 9.2);`);
  A(`tl.fromTo("#ca1 .mB", { rotation: 0, transformOrigin: "43% 0%" }, { rotation: 26, duration: 0.9, ease: "back.out(1.6)" }, 9.2);`);
  desenha("#c1 .lg", 9.6, 0.6);
  desenha("#c1 .cq", 9.9, 1.4, 0.15);
  A(`tl.fromTo("#f1", { clipPath: "inset(100% 0% 0% 0% round 34px)", y: 40 }, { clipPath: "inset(0% 0% 0% 0% round 34px)", y: 0, duration: 0.8, ease: "power3.out" }, 10.4);`);
  A(`tl.fromTo("#f1 img", { scale: 1.25 }, { scale: 1, duration: 4.8, ease: "power1.out" }, 10.4);`);
  sobe("#r1", 10.7); sobe("#r1b", 10.95);
  A(`tl.fromTo("#h1 .w", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.55 }, 12.8);`);
  A(`tl.to("#ca1", { y: -16, duration: 2.6, ease: "sine.inOut", repeat: 1, yoyo: true }, 9.6);`);
  flutua("#c1 .fl", 8.3, 15.7);
  som("pop", 9.2, 0.16); som("whoosh-short", 10.4, 0.14); som("key-press", 10.7, 0.1); som("click", 12.85, 0.12); som("click", 13.45, 0.14);
}

// ================= CENA 2 — o vestido: 7 dias, 3 dias, casca por casca (14.9 – 24.1) =================
{
  const i = 2;
  let cs = "", n = 0;
  for (let y = -205; y <= 240; y += 22) for (let x = -180 + ((y / 22) % 2 ? 11 : 0); x <= 180; x += 24) { cs += concha(x, y, (n * 47) % 360, 12, `url(#${n % 3 ? "nacar" : "nacar2"})`, "pc"); n++; }
  const slot = (id, ate) => `<div class="slot" id="${id}"><div class="col">${Array.from({ length: ate + 1 }, (_, k) => `<div>${k}</div>`).join("")}</div></div>`;
  cena(i, C.fun, `        <svg class="tela" viewBox="0 0 1920 1080"><defs><clipPath id="cpv"><path d="${VESTIDO}" transform="translate(960 560) scale(1.55)"/></clipPath></defs>${fundoConchas(C.lin, 33)}<g clip-path="url(#cpv)"><g transform="translate(960 560) scale(1.55)">${cs}</g></g><g transform="translate(960 560) scale(1.55)">${traco(VESTIDO, C.ber, 3, "vs")}${traco(ALCAS, C.ber, 3, "vs")}</g></svg>
        <div class="t" id="r2" style="left:128px; top:110px;"><p class="rotulo" style="color:${C.mal}; font-size:26px; letter-spacing:5px">Com as cascas de dona Cláudia · marisqueira do Vergel</p></div>
        <div class="t cont" id="k7" style="left:128px; top:260px;">${slot("s7", 7)}<div class="leg"><b>dias</b><br>de produção</div></div>
        <div class="t cont" id="k3" style="left:128px; top:560px;">${slot("s3", 3)}<div class="leg"><b>dias</b><br>colando casca<br>por casca</div></div>
        <div class="foto" id="f2" style="left:1380px; top:200px; width:410px; height:546px;"><img src="assets/fotos/detalhe.jpg"></div>
        <div class="t" id="r2b" style="left:1380px; top:776px;"><p class="rotulo" style="color:${C.mal}; font-size:24px">nasce um vestido</p></div>`);
  entra(i, "esq");
  sobe("#r2", 15.4);
  desenha("#c2 .vs", 15.5, 1.6, 0.2);
  A(`tl.fromTo("#f2", { clipPath: "inset(0% 0% 100% 0% round 34px)" }, { clipPath: "inset(0% 0% 0% 0% round 34px)", duration: 0.85, ease: "power3.out" }, 18.4);`);
  A(`tl.fromTo("#f2 img", { scale: 1.3 }, { scale: 1.02, duration: 5.6, ease: "power1.out" }, 18.4);`);
  sobe("#r2b", 18.8);
  sobe("#k7", 19.8, 0.5, 20); A(`tl.fromTo("#s7 .col", { y: 0 }, { y: -7 * 200, duration: 0.9, ease: "power3.out" }, 19.9);`);
  sobe("#k3", 21.3, 0.5, 20); A(`tl.fromTo("#s3 .col", { y: 0 }, { y: -3 * 200, duration: 0.7, ease: "power3.out" }, 21.4);`);
  A(`tl.fromTo("#c2 .pc", { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.5)", stagger: { amount: 5.0, from: "end" } }, 18.6);`);
  flutua("#c2 .fl", 14.9, 24.9);
  for (let t = 18.7; t < 23.6; t += 0.42) som("click-soft", +t.toFixed(2), 0.07);
  som("whoosh-short", 18.4, 0.12); som("key-press", 19.9, 0.12); som("key-press", 21.4, 0.12); som("pop", 23.3, 0.12);
}

// ================= CENA 3 — mapa: Maceió → São Paulo → Las Vegas; Grammy (24.1 – 41.1) =================
{
  const i = 3;
  const P1 = "M 1560 560 C 1500 700 1330 800 1180 840", P2 = "M 1180 840 C 700 960 300 720 360 250";
  const pontilhado = (d, id) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><path class="mk" d="${d}" fill="none" stroke="#fff" stroke-width="40" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/></mask><path d="${d}" fill="none" stroke="${C.lil}" stroke-width="9" stroke-linecap="round" stroke-dasharray="0.1 24" mask="url(#${id})"/>`;
  const aneis = [260, 470, 700].map((r) => `<circle cx="960" cy="560" r="${r}" fill="none" stroke="${C.mal}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="2 14"/>`).join("");
  cena(i, C.ber, `        <svg class="tela" viewBox="0 0 1920 1080"><g id="mapa">${aneis}${fundoConchas("#43293F", 45)}${pontilhado(P1, "m1")}${pontilhado(P2, "m2")}${pin("pMCZ", 1560, 560, "Maceió")}${pin("pSP", 1180, 840, "São Paulo")}${pin("pLV", 360, 250, "Las Vegas")}</g></svg>
        <div class="t" id="ano" style="right:128px; top:100px; text-align:right; color:${C.per}"><div class="rotulo" id="anoR1" style="color:${C.lil}">TikTok Awards</div><div class="rotulo" id="anoR2" style="color:${C.lil}; position:absolute; right:0; top:0; white-space:nowrap">novembro · Grammy Latino</div><div class="ano">202<div class="slot sl2"><div class="col"><div>4</div><div>5</div></div></div></div></div>
        <div class="foto" id="f3" style="left:740px; top:250px; width:330px; height:410px;"><img src="assets/fotos/marina.jpg"></div>
        <div class="t" id="r3" style="left:740px; top:684px; font-size:30px; color:${C.per}; font-weight:300"><b>Marina Candia</b> · TikTok Awards</div>
        <div id="grammy" style="position:absolute; left:1060px; top:0; width:860px; height:1080px; overflow:hidden; z-index:3"><img src="assets/fotos/joyce-frente.jpg" style="width:100%; height:100%; object-fit:cover; object-position:50% 22%"><div id="veu" style="position:absolute; inset:0; background:${C.ame}; mix-blend-mode:multiply"></div></div>
        <div class="foto" id="f3b" style="left:800px; top:130px; width:250px; height:333px; z-index:4"><img src="assets/fotos/joyce-lado.jpg"></div>
        <div class="t h" id="h3" style="left:128px; top:640px; color:${C.per}; font-size:110px; z-index:4"><span class="w" style="font-size:56px">tapete vermelho do</span><br><span class="w"><b>Grammy</b></span><br><span class="w"><b>Latino</b></span></div>
        <div class="t" id="h3b" style="left:132px; top:990px; color:${C.lil}; font-size:38px; font-weight:300; z-index:4">vestido por <b style="color:${C.per}">Joyce Alane</b></div>`);
  entra(i, "cima");
  salta("#pMCZ", 24.7, 0, "50% 100%");
  sobe("#ano", 25.4, 0.6); A(`tl.set("#anoR2", { opacity: 0 }, 24.1); tl.set("#anoR1", { opacity: 0 }, 24.1);`);
  desenha("#m1 .mk", 26.4, 1.8);
  salta("#pSP", 28.0, 0, "50% 100%");
  sobe("#anoR1", 28.3, 0.5, 12);
  A(`tl.fromTo("#f3", { clipPath: "inset(0% 0% 100% 0% round 34px)", rotation: -6 }, { clipPath: "inset(0% 0% 0% 0% round 34px)", rotation: -3, duration: 0.8, ease: "power3.out" }, 29.5);`);
  sobe("#r3", 29.9, 0.5, 12);
  A(`tl.to(["#f3", "#r3"], { opacity: 0, y: 50, duration: 0.45, ease: "power2.in" }, 31.35);`);
  some("#anoR1", 31.8, 0.3); sobe("#anoR2", 32.1, 0.5, 12);
  A(`tl.to(".sl2 .col", { y: -170, duration: 0.7, ease: "power3.inOut" }, 33.2);`);
  desenha("#m2 .mk", 34.0, 2.2);
  A(`tl.fromTo("#mapa", { scale: 1, transformOrigin: "50% 50%" }, { scale: 1.06, x: 60, duration: 10, ease: "sine.inOut" }, 26.0);`);
  salta("#pLV", 36.1, 0, "50% 100%");
  A(`tl.to("#ano", { opacity: 0, duration: 0.3 }, 36.4);`);
  A(`tl.fromTo("#grammy", { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power3.inOut" }, 36.5);`);
  A(`tl.fromTo("#grammy img", { scale: 1.25 }, { scale: 1.04, duration: 5, ease: "power1.out" }, 36.5);`);
  A(`tl.fromTo("#veu", { opacity: 0.9 }, { opacity: 0.12, duration: 2.2, ease: "power2.out" }, 37.3);`);
  A(`tl.to("#mapa", { opacity: 0.45, duration: 0.6 }, 36.6);`);
  A(`tl.fromTo("#h3 .w", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", stagger: 0.42 }, 36.75);`);
  A(`tl.fromTo("#f3b", { clipPath: "inset(100% 0% 0% 0% round 30px)", rotation: 0 }, { clipPath: "inset(0% 0% 0% 0% round 30px)", rotation: -5, duration: 0.7, ease: "power3.out" }, 39.5);`);
  sobe("#h3b", 39.6, 0.5, 14);
  flutua("#c3 .fl", 24.1, 41.9);
  som("pop", 24.7, 0.14); som("key-press", 25.4, 0.1); som("whoosh-short", 26.4, 0.1); som("pop", 28.0, 0.14); som("whoosh-short", 29.5, 0.12); som("whoosh-short", 31.35, 0.1);
  som("key-press", 33.2, 0.12); som("riser", 33.9, 0.16); som("pop", 36.1, 0.16); som("whoosh", 36.5, 0.2); som("impact-bass-1", 37.75, 0.32); som("whoosh-short", 39.5, 0.12);
}

// ================= CENA 4 — descarte → criação → tapete vermelho (41.1 – 45.75) =================
{
  const i = 4;
  const no = (k, x, icone, nome) => `<g class="no" id="no${k}"><g transform="translate(${x} 520)"><circle r="118" fill="${C.ber}" stroke="${C.lil}" stroke-width="3"/>${icone}</g></g>`;
  const icConcha = `<g transform="rotate(30) scale(78)"><path d="${CONCHA}" fill="url(#nacar)"/><path d="M -0.05 -0.72 C 0.14 -0.3 0.2 0.2 0.1 0.62" fill="none" stroke="${C.per}" stroke-width="3" vector-effect="non-scaling-stroke"/></g>`;
  const icAgulha = `<path d="M -50 60 L 52 -62" stroke="${C.per}" stroke-width="9" stroke-linecap="round"/><ellipse cx="44" cy="-52" rx="5" ry="12" transform="rotate(40 44 -52)" fill="${C.ber}"/><path d="M 46 -56 C 90 -40 70 10 20 10 C -30 10 -40 60 -10 80" fill="none" stroke="${C.lil}" stroke-width="4" stroke-linecap="round"/>`;
  const icTapete = `<path d="M -26 -70 L 26 -70 L 70 70 L -70 70 Z" fill="#9C3B3F"/><path d="M -26 -70 L 26 -70" stroke="${C.per}" stroke-width="3"/><g fill="${C.lil}"><rect x="-92" y="-10" width="8" height="80" rx="3"/><rect x="84" y="-10" width="8" height="80" rx="3"/><circle cx="-88" cy="-14" r="9"/><circle cx="88" cy="-14" r="9"/></g><path d="M -88 -6 C -60 20 -40 20 -24 -6 M 88 -6 C 60 20 40 20 24 -6" fill="none" stroke="${C.lil}" stroke-width="4"/>`;
  cena(i, C.ame, `        <svg class="tela" viewBox="0 0 1920 1080">${fundoConchas("#683D62", 58)}${traco("M 360 520 L 1560 520", C.lil, 4, "lt", 'stroke-dasharray="1"')}${no(0, 360, icConcha)}${no(1, 960, icAgulha)}${no(2, 1560, icTapete)}<circle id="bola" cx="360" cy="520" r="14" fill="${C.per}"/></svg>
        <div class="t lb" id="l0" style="left:160px; top:680px; width:400px">descarte</div>
        <div class="t lb" id="l1" style="left:760px; top:680px; width:400px">criação</div>
        <div class="t lb" id="l2" style="left:1310px; top:680px; width:500px">tapete vermelho</div>`);
  entra(i, "circ");
  salta("#no0", 41.75); sobe("#l0", 41.95, 0.5, 16);
  desenha("#c4 .lt", 42.2, 2.2);
  A(`tl.fromTo("#bola", { x: 0 }, { x: 1200, duration: 2.3, ease: "power2.inOut" }, 42.15);`);
  salta("#no1", 42.45); sobe("#l1", 42.6, 0.5, 16);
  A(`tl.fromTo("#no1", { scale: 1 }, { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out", transformOrigin: "50% 50%", immediateRender: false }, 43.45);`);
  salta("#no2", 44.15); sobe("#l2", 44.3, 0.5, 16);
  flutua("#c4 .fl", 41.1, 46.55);
  som("pop", 41.75, 0.15); som("pop", 42.45, 0.15); som("click", 43.45, 0.12); som("pop", 44.15, 0.17);
}

// ================= CENA 5 — a pergunta (45.75 – 53.05) =================
{
  const i = 5;
  cena(i, C.per, `        <svg class="tela" viewBox="0 0 1920 1080">${fundoConchas(C.lin, 77)}${conchaAberta("ca5", 1650, 470, 1.75)}${traco("M 150 548 C 450 532 700 560 890 538", C.mal, 8, "sub")}</svg>
        <div class="t h" id="h5" style="left:128px; top:250px; color:${C.ber}; font-size:96px;"><span class="w">Mas o que essa peça</span><br><span class="w" style="font-size:180px; color:${C.ame}"><b>comunica?</b></span></div>
        <div class="t" id="chips" style="left:128px; top:680px;"><span class="chip" id="cp0" style="background:${C.lil}">sururu</span><span class="mais" id="cp1">+</span><span class="chip" id="cp2" style="background:${C.lil}">cultura alagoana</span><span class="mais" id="cp3">→</span><span class="chip" id="cp4" style="background:${C.ber}; color:${C.per}">comunicação da marca</span></div>`);
  entra(i, "esq");
  A(`tl.fromTo("#h5 .w", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 1.0 }, 46.3);`);
  desenha("#c5 .sub", 47.9, 0.6);
  salta("#ca5", 46.6);
  A(`tl.fromTo("#ca5 .mA", { rotation: 0, transformOrigin: "43% 0%" }, { rotation: -22, duration: 1, ease: "back.out(1.6)" }, 47.4);`);
  A(`tl.fromTo("#ca5 .mB", { rotation: 0, transformOrigin: "43% 0%" }, { rotation: 22, duration: 1, ease: "back.out(1.6)" }, 47.4);`);
  A(`tl.to("#ca5", { y: -18, duration: 2.4, ease: "sine.inOut", repeat: 2, yoyo: true }, 47.0);`);
  [[0, 49.1], [1, 49.7], [2, 49.95], [3, 50.9], [4, 51.2]].forEach(([k, t]) => { salta(`#cp${k}`, t, 0, "50% 50%"); som(k % 2 ? "click-soft" : "pop", t, 0.13); });
  flutua("#c5 .fl", 45.75, 53.85);
  som("click", 47.4, 0.15);
}

// ================= CENA 6 — capa (53.05 – 64) =================
{
  const i = 6;
  let capa = fs.readFileSync(path.join(P, "capa.svg"), "utf8");
  cena(i, C.fun, `        ${capa}
        <div class="t" id="r6" style="left:128px; top:150px; width:960px;"><p class="rotulo" style="color:${C.mal}">Publicidade e Propaganda · UNIMA Afya</p></div>
        <div class="t" style="left:128px; top:215px; width:1000px;"><h2 style="font-size:92px; color:${C.ber}"><span class="w">do mangue</span><br><span class="w">alagoano</span><br><span class="w"><b>ao Grammy Latino</b></span></h2></div>
        <div class="t" id="s6" style="left:128px; top:530px; width:920px;"><p style="font-size:38px; line-height:1.35; color:${C.ame}">uma análise publicitária do processo criativo da estilista <b>Rúbia Safira</b> na produção do vestido feito com cascas de sururu</p></div>
        <div class="t" id="n6" style="left:128px; top:830px; width:980px;"><p style="font-size:28px; line-height:1.35; color:${C.ame}">Glória Stephany · Ian Moura · Laura Simões · Nayanne Araújo<br>Orientadora: Prof.ª Esp. Amanda Karla Rocha Silva · Maceió, 2026</p></div>
        <div class="t" id="cr6" style="left:128px; top:950px; width:1300px;"><p style="font-size:19px; line-height:1.45; color:${C.mal}">Fotos: Joyce Alane e detalhe do vestido — Gshow (2025), Divulgação/@mariapaulafreire<br>Marina Candia — Instagram @marinajhc, em colaboração com @saifii.br (2024) · Rúbia Safira — Instagram @rubiasafiraa (2025) · Narração gerada por voz sintética</p></div>`);
  entra(i, "cima", "whoosh-cinematic");
  sobe("#r6", 53.5);
  A(`tl.fromTo("#c6 h2 .w", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.65, ease: "power3.out", stagger: 0.5 }, 53.6);`);
  A(`tl.fromTo("#capaFoto", { clipPath: "inset(100% 0% 0% 0% round 34px)" }, { clipPath: "inset(0% 0% 0% 0% round 34px)", duration: 0.9, ease: "power3.out" }, 54.0);`);
  salta("#capaC1", 54.5, 0, "50% 50%"); salta("#capaC2", 54.8, 0, "50% 50%"); salta("#capaLeque", 55.1, 0, "50% 100%");
  sobe("#s6", 56.2); sobe("#n6", 57.6); sobe("#cr6", 60.6, 0.6, 10);
  flutua("#c6 .fl", 53.05, 64, 7);
  som("pop", 54.5, 0.12); som("pop", 54.8, 0.12); som("pop", 55.1, 0.1); som("key-press", 56.2, 0.08);
}

// ---------- áudio ----------
let aud = `      <audio id="narr" class="clip" src="assets/narracao.wav" data-start="0" data-duration="${DUR}" data-track-index="40" data-volume="1"></audio>\n`;
sons.forEach(([n, t, v], k) => (aud += `      <audio id="sfx${k}" class="clip" src="assets/sfx/${n}.mp3" data-start="${f(t)}" data-duration="${f(Math.min(SD[n], DUR - t))}" data-track-index="${50 + k}" data-volume="${v}"></audio>\n`));

fs.writeFileSync(path.join(P, "index.html"), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;600;800&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: ${C.fun}; }
      #main { position: relative; width: 100%; height: 100%; overflow: hidden; font-family: "Poppins", sans-serif; }
      .cena { position: absolute; inset: 0; overflow: hidden; }
      .tela { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
      .t { position: absolute; }
      .h { font-weight: 300; line-height: 0.98; letter-spacing: -2px; }
      .h b, h2 b { font-weight: 800; }
      h2 { font-weight: 300; line-height: 0.95; letter-spacing: -2px; }
      .w { display: inline-block; }
      .rotulo { font-size: 30px; font-weight: 600; letter-spacing: 6px; text-transform: uppercase; white-space: nowrap; }
      .foto { position: absolute; border-radius: 34px; overflow: hidden; box-shadow: 0 24px 60px rgba(46,28,44,0.35); }
      .foto img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .cont { display: flex; align-items: center; gap: 28px; color: ${C.ame}; }
      .slot { height: 200px; overflow: hidden; font-size: 210px; font-weight: 800; line-height: 200px; letter-spacing: -6px; }
      .slot .col div { height: 200px; }
      .leg { font-size: 40px; font-weight: 300; line-height: 1.12; }
      .leg b { font-weight: 800; font-size: 56px; }
      .ano { font-size: 170px; font-weight: 800; line-height: 170px; letter-spacing: -5px; display: flex; justify-content: flex-end; margin-top: 10px; }
      .sl2 { height: 170px; font-size: 170px; line-height: 170px; letter-spacing: -5px; }
      .sl2 .col div { height: 170px; }
      .lb { text-align: center; font-size: 52px; font-weight: 800; color: ${C.per}; letter-spacing: -1px; }
      .chip { display: inline-block; padding: 14px 34px; border-radius: 999px; font-size: 42px; font-weight: 600; color: ${C.ber}; vertical-align: middle; }
      .mais { display: inline-block; margin: 0 22px; font-size: 52px; font-weight: 300; color: ${C.ame}; vertical-align: middle; }
      #grao { position: absolute; inset: 0; z-index: 30; pointer-events: none; opacity: 0.55; mix-blend-mode: multiply; }
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1920" data-height="1080">
      <svg width="0" height="0" style="position:absolute"><defs>
        <linearGradient id="nacar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.per}"/><stop offset="0.55" stop-color="${C.lil}"/><stop offset="1" stop-color="${C.mal}"/></linearGradient>
        <linearGradient id="nacar2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.per}"/><stop offset="0.6" stop-color="${C.lin}"/><stop offset="1" stop-color="${C.mal}"/></linearGradient>
        <filter id="ruido" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 0.18  0 0 0 0 0.11  0 0 0 0 0.17  0 0 0 0.9 -0.38"/></filter>
      </defs></svg>
${html}      <svg id="grao" viewBox="0 0 1920 1080"><rect width="1920" height="1080" filter="url(#ruido)"/></svg>
${aud}    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
${js}      tl.set({}, {}, ${DUR});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`);
console.log(`ok: ${CENAS.length} cenas, ${sons.length} efeitos`);
