#!/usr/bin/env node
// Abertura do TCC v7: narração Onyx + imagem (~66 s, 1920x1080), 6 capítulos.
// Gera index.html e som.json (plano dos efeitos; quem mixa é mixar-tcc-v5.py). Uso: node gerar-tcc-v5.mjs <projeto>
import fs from "node:fs";
import path from "node:path";
const P = process.argv[2] || ".";
const DUR = 66;
const f = (n) => (+n).toFixed(3);
let html = "", js = "", trilha = 1;
const A = (s) => (js += "      " + s + "\n");
const SOM = []; // {arq, ini (no arquivo), dur, em, vol, fi, fo}
const som = (arq, em, dur, vol, o = {}) => SOM.push({ arq, em: +f(em), dur, vol, ini: o.ini || 0, fi: o.fi ?? 0.02, fo: o.fo ?? 0.05 });

// plano de imagem com movimento lento (Ken Burns). mov: [escala0, escala1, x0, x1, y0, y1]
const plano = (id, img, a, b, mov = [1.12, 1.0, 0, 0, 0, 0], pos = "50% 50%", extra = "") => {
  html += `      <div id="${id}" class="clip plano" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="${trilha++}"><img src="${img}" style="object-position:${pos}">${extra}</div>\n`;
  const [s0, s1, x0, x1, y0, y1] = mov;
  A(`tl.fromTo("#${id} img", { scale: ${s0}, x: ${x0}, y: ${y0} }, { scale: ${s1}, x: ${x1}, y: ${y1}, duration: ${f(b - a)}, ease: "none" }, ${f(a)});`);
};
const funde = (id, a, d = 0.5) => A(`tl.fromTo("#${id}", { opacity: 0 }, { opacity: 1, duration: ${d}, ease: "sine.inOut" }, ${f(a)});`);
// palavra pequena, letra lisa
const palavra = (id, txt, a, b, onde = "baixo") => {
  html += `      <div id="${id}" class="clip palavra ${onde}" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="${trilha++}">${txt}</div>\n`;
  A(`tl.fromTo("#${id}", { opacity: 0, y: 8, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "power2.out" }, ${f(a)});`);
  A(`tl.to("#${id}", { opacity: 0, filter: "blur(6px)", duration: 0.45, ease: "power2.in" }, ${f(b - 0.45)});`);
};
const CONCHA = "M0 -1 C 0.45 -0.85 0.55 -0.1 0.42 0.55 C 0.32 0.95 0.05 1.05 -0.15 0.95 C -0.42 0.75 -0.45 0.1 -0.3 -0.45 C -0.22 -0.8 -0.1 -0.98 0 -1 Z";
const mexilhao = (x, y, r, s, cls) => `<g class="${cls}"><g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="${CONCHA}" fill="url(#casca)"/><path d="M -0.05 -0.72 C 0.14 -0.3 0.2 0.2 0.1 0.62" fill="none" stroke="#C9CFDA" stroke-opacity="0.75" stroke-width="2" vector-effect="non-scaling-stroke"/></g></g>`;
let semente = 11; const rnd = () => ((semente = (semente * 9301 + 49297) % 233280) / 233280);

// ===================== 1. LAGOA (0 – 10) =====================
plano("p1a", "assets/img/canoa.jpg", 0.6, 4.0, [1.18, 1.06, 40, -30, 0, 0], "50% 60%");
funde("p1a", 0.6, 1.4);
plano("p1b", "assets/img/agua.jpg", 4.0, 6.3, [1.3, 1.15, 0, -120, 0, 0], "50% 70%");
plano("p1c", "assets/img/mangue1.jpg", 6.3, 8.4, [1.12, 1.28, 0, 0, 0, -20], "50% 55%");
plano("p1d", "assets/img/monte.jpg", 8.4, 10.2, [1.35, 1.2, -60, 0, 0, 0], "30% 70%");
palavra("w1", "lagoa", 1.6, 6.0);
som("agua.mp3", 0.0, 10.3, 0.55, { ini: 12, fi: 1.5, fo: 0.6 });
som("mangue.mp3", 0.4, 9.9, 0.35, { ini: 30, fi: 2, fo: 0.6 });
som("canoa.mp3", 1.2, 5.0, 0.6, { ini: 3, fi: 0.4, fo: 0.8 });
som("lama.mp3", 8.2, 2.1, 0.6, { ini: 4, fi: 0.1, fo: 0.4 });
som("sfx:whoosh-short.mp3", 3.85, 0.57, 0.12);

// ===================== 2. RUA (10 – 19) =====================
plano("p2a", "assets/img/rua.jpg", 10.2, 13.3, [1.1, 1.18, 40, -40, 0, 0]);
{
  let cs = ""; const N = 34;
  for (let k = 0; k < N; k++) cs += mexilhao((520 + rnd() * 880).toFixed(0), (760 + rnd() * 240).toFixed(0), (rnd() * 360).toFixed(0), (62 + rnd() * 30).toFixed(1), "cai");
  plano("p2b", "assets/img/cascas1.jpg", 13.3, 17.2, [1.25, 1.1, 0, 0, -30, 20], "50% 50%",
    `<div class="escurece"></div><svg class="tela" viewBox="0 0 1920 1080" style="filter: drop-shadow(0 10px 12px rgba(0,0,0,0.55))">${cs}</svg>`);
  // cascas caindo, cada vez mais rápido
  let t = 13.6, passo = 0.42;
  for (let k = 0; k < N; k++) {
    A(`tl.fromTo("#p2b .cai:nth-of-type(${k + 1})", { y: -1200, rotation: -40, opacity: 1 }, { y: 0, rotation: 0, duration: 0.42, ease: "power2.in" }, ${f(t)});`);
    t += passo; passo = Math.max(0.05, passo * 0.88);
  }
}
plano("p2c", "assets/img/cascas2.jpg", 17.2, 19.2, [1.4, 1.2, 0, 0, 0, 0], "50% 60%");
palavra("w2", "balde", 14.2, 18.6);
som("cidade.mp3", 10.2, 3.1, 0.4, { ini: 5, fi: 0.05, fo: 0.3 });
som("vendedor.mp3", 10.2, 3.1, 0.75, { ini: 2.5, fi: 0.05, fo: 0.3 });
som("cascas.mp3", 13.3, 5.9, 0.55, { ini: 2, fi: 0.3, fo: 0.3 });
som("cascas.mp3", 17.2, 2.0, 0.7, { ini: 14, fi: 0.05, fo: 0.25 });
som("sfx:whoosh.mp3", 10.1, 0.57, 0.18);

// ===================== 3. CASA (19 – 30) =====================
plano("p3a", "assets/img/maquina1.jpg", 19.2, 21.8, [1.2, 1.32, 0, -40, 0, 0], "50% 45%");
plano("p3b", "assets/img/agulha1.jpg", 21.8, 24.2, [1.4, 1.55, 0, 0, 0, 0], "40% 45%");
plano("p3c", "assets/img/agulha2.jpg", 24.2, 26.4, [1.3, 1.45, 0, 0, 0, 0], "55% 50%", `<div class="escurece" style="background:rgba(0,0,0,0.45)"></div>`);
plano("p3d", "assets/img/maquina2.jpg", 26.4, 30.2, [1.12, 1.32, 30, -40, 0, 0], "50% 50%");
html += `      <div id="costura" class="clip grande" data-start="24.200" data-duration="2.200" data-track-index="${trilha++}">costura</div>\n`;
A(`tl.fromTo("#costura", { opacity: 0, scale: 1.08, filter: "blur(12px)", letterSpacing: "0.3em" }, { opacity: 1, scale: 1, filter: "blur(0px)", letterSpacing: "0.22em", duration: 0.5, ease: "power3.out" }, 24.2);`);
A(`tl.to("#costura", { opacity: 0, filter: "blur(10px)", duration: 0.35, ease: "power2.in" }, 26.05);`);
som("maquina.mp3", 19.2, 5.0, 0.7, { ini: 3, fi: 0.15, fo: 0.2 });
som("maquina.mp3", 26.4, 3.9, 0.7, { ini: 9, fi: 0.1, fo: 0.3 });
som("sfx:impact-bass-1.mp3", 24.2, 1.8, 0.3);

// ===================== 4. QUARTO (27 – 38) =====================
{
  const V = "M -40 -200 C -25 -178 25 -178 40 -200 L 62 -122 C 52 -82 42 -42 46 -10 C 92 80 140 170 172 222 Q 0 252 -172 222 C -140 170 -92 80 -46 -10 C -42 -42 -52 -82 -62 -122 Z";
  const linhas = [V, "M -40 -200 L -48 -232 M 40 -200 L 48 -232", "M -46 -10 Q 0 4 46 -10", "M -20 40 C -10 120 -30 180 -50 238", "M 22 30 C 44 110 66 170 90 232", "M -150 210 C -60 236 60 236 150 210"];
  const lapis = linhas.map((d, k) => `<path class="risco" d="${d}" fill="none" stroke="#3B3436" stroke-width="${k ? 1.6 : 2.4}" stroke-linecap="round" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/><path class="risco" d="${d}" transform="translate(2 1.5)" fill="none" stroke="#3B3436" stroke-opacity="0.35" stroke-width="1.2" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/>`).join("");
  let cs = "", n = 0;
  for (let y = -205; y <= 240; y += 19) for (let x = -180 + (n % 2 ? 9 : 0); x <= 180; x += 21) { cs += mexilhao(x, y, (n * 53) % 360, 10, "cola"); n++; }
  html += `      <div id="p4" class="clip papel" data-start="30.2" data-duration="10.900" data-track-index="${trilha++}"><svg class="tela" viewBox="0 0 1920 1080"><defs><clipPath id="cpv"><path d="${V}"/></clipPath></defs><g id="croqui"><g transform="translate(960 470) scale(1.6)"><g clip-path="url(#cpv)">${cs}</g>${lapis}</g></g></svg><div id="tecido"><img src="assets/fotos/detalhe.jpg"><div id="brilho"></div></div></div>\n`;
  A(`tl.to("#p4 .risco", { strokeDashoffset: 0, duration: 1.1, ease: "power1.inOut", stagger: 0.32 }, 30.5);`);
  A(`tl.fromTo("#croqui", { scale: 1 }, { scale: 1.06, duration: 8, ease: "none", svgOrigin: "960 470" }, 30.2);`);
  // casca por casca, acelerando
  const ordem = Array.from({ length: n }, (_, k) => k); for (let k = n - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [ordem[k], ordem[j]] = [ordem[j], ordem[k]]; }
  let t = 34, passo = 0.5, k = 0;
  while (k < n && t < 38.4) {
    const lote = passo > 0.12 ? 1 : passo > 0.07 ? 3 : 8;
    for (let j = 0; j < lote && k < n; j++, k++) A(`tl.fromTo("#p4 .cola:nth-of-type(${ordem[k] + 1})", { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: 0.18, ease: "back.out(3)" }, ${f(t)});`);
    t += passo; passo = Math.max(0.045, passo * 0.86);
  }
  for (; k < n; k++) A(`tl.fromTo("#p4 .cola:nth-of-type(${ordem[k] + 1})", { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: 0.15 }, 38.3);`);
  // vira tecido que brilha
  A(`tl.fromTo("#tecido", { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1.05, duration: 0.9, ease: "power2.inOut" }, 38.6);`);
  A(`tl.fromTo("#tecido img", { scale: 1.0 }, { scale: 1.12, duration: 2.6, ease: "none" }, 38.6);`);
  A(`tl.fromTo("#brilho", { x: -1400 }, { x: 1600, duration: 1.3, ease: "power2.inOut" }, 39.3);`);
  palavra("w4", "casca por casca", 34.3, 38.6, "baixo tinta");
  som("lapis2.mp3", 30.4, 3.6, 0.7, { ini: 2, fi: 0.1, fo: 0.3 });
  som("cascas.mp3", 33.9, 4.8, 0.4, { ini: 6, fi: 2.5, fo: 0.4 });
  som("sfx:whoosh-short.mp3", 38.55, 0.57, 0.2);
  som("sfx:impact-bass-1.mp3", 39.2, 1.8, 0.16);
}

// ===================== 5. TAPETE VERMELHO (38 – 50) =====================
{
  let notifs = "";
  const N = 6;
  for (let k = 0; k < N; k++) notifs += `<div class="notif" id="nt${k}"><div class="ic"></div><div class="tx"><i style="width:${50 + ((k * 37) % 40)}%"></i><i style="width:${70 + ((k * 23) % 25)}%"></i></div></div>`;
  html += `      <div id="p5a" class="clip escuro" data-start="41.1" data-duration="5.900" data-track-index="${trilha++}"><div id="cel"><div id="tela"><img src="assets/fotos/marina.jpg"><div id="pilha">${notifs}</div></div></div></div>\n`;
  A(`tl.fromTo("#cel", { y: 160, rotation: -8, scale: 0.9, opacity: 0 }, { y: 0, rotation: -3, scale: 1, opacity: 1, duration: 0.7, ease: "power3.out" }, 41.15);`);
  A(`tl.fromTo("#tela img", { scale: 1.15 }, { scale: 1.0, duration: 5.5, ease: "none" }, 41.1);`);
  const tN = [41.9, 42.7, 43.3, 43.8, 44.2, 44.55];
  tN.forEach((t, k) => {
    A(`tl.fromTo("#nt${k}", { y: -140, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "back.out(1.6)" }, ${f(t)});`);
    A(`tl.fromTo("#cel", { x: -7 }, { x: 7, duration: 0.04, repeat: 5, yoyo: true, ease: "none", immediateRender: false }, ${f(t)});`);
    som("vibra.mp3", t, 0.45, 0.5, { ini: 0.2, fo: 0.08 });
  });
  A(`tl.to("#cel", { scale: 1.6, opacity: 0, duration: 1.2, ease: "power2.in" }, 45.7);`);
  palavra("w5", "São Paulo", 42, 45.7);
  som("riser.mp3", 44.6, 2.4, 0.45, { ini: 7.6, fi: 0.3, fo: 0.02 });
  // flashes
  plano("p5b", "assets/img/fotografos.jpg", 47, 48.8, [1.15, 1.25, 0, 0, 0, 0], "50% 40%");
  plano("p5c", "assets/img/tapete1.jpg", 48.8, 50, [1.2, 1.1, 0, 0, 0, 0], "50% 60%");
  plano("p5d", "assets/fotos/joyce-frente.jpg", 50, 53.2, [1.9, 1.45, 0, 0, -60, 0], "50% 55%");
  html += `      <div id="flashes" class="clip" data-start="47" data-duration="6.100" data-track-index="${trilha++}" style="position:absolute; inset:0; background:#fff; opacity:0; z-index:40; mix-blend-mode:screen"></div>\n`;
  const fl = [47, 47.35, 47.6, 48.05, 48.3, 48.8, 49.1, 49.5, 49.75, 50, 50.4, 50.9, 51.2, 51.7, 52.1, 52.45];
  fl.forEach((t, k) => {
    A(`tl.fromTo("#flashes", { opacity: ${k === 0 || t === 50 ? 1 : 0.75} }, { opacity: 0, duration: ${k === 0 ? 0.5 : 0.18}, ease: "power2.out", immediateRender: false }, ${f(t)});`);
    som(k % 3 ? "dslr.mp3" : "flashpo.mp3", t, 0.5, 0.35, { ini: (k % 3) * 0.6, fo: 0.15 });
  });
  palavra("w6", "São Paulo → Las Vegas", 47.4, 52.7);
  plano("p5e", "assets/fotos/joyce-lado.jpg", 53.2, 55.9, [1.5, 1.3, 0, 0, 0, -40], "50% 40%");
  som("plateia.mp3", 53.0, 3.0, 0.25, { ini: 7, fi: 0.4, fo: 0.6 });
  som("sfx:impact-bass-1.mp3", 47, 2.1, 0.5);
  som("paparazzi.mp3", 47, 6.0, 0.45, { ini: 1, fi: 0.05, fo: 0.4 });
  som("plateia.mp3", 47.3, 5.8, 0.35, { ini: 2, fi: 0.6, fo: 0.4 });
}

// ===================== 6. REPERCUSSÃO (55.9 – 59.6) =====================
{
  plano("p6a", "assets/img/jornal1.jpg", 55.9, 57.8, [1.15, 1.3, -60, 60, 0, 0]);
  plano("p6b", "assets/img/jornal2.jpg", 57.8, 59.6, [1.2, 1.4, 60, -80, 0, 0]);
  let cards = "";
  const N = 12;
  for (let k = 0; k < N; k++) cards += `<div class="card" id="cd${k}" style="left:${(140 + ((k * 431) % 1300)).toFixed(0)}px; top:${(110 + ((k * 277) % 700)).toFixed(0)}px"><div class="ic"></div><div class="tx"><i style="width:${55 + ((k * 31) % 40)}%"></i><i style="width:${40 + ((k * 17) % 50)}%"></i></div></div>`;
  html += `      <div id="p6c" class="clip" data-start="56.000" data-duration="3.600" data-track-index="${trilha++}" style="position:absolute; inset:0; z-index:30">${cards}</div>\n`;
  let t = 56.1, passo = 0.5;
  for (let k = 0; k < N; k++) { A(`tl.fromTo("#cd${k}", { opacity: 0, y: -30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.25, ease: "back.out(1.8)" }, ${f(t)});`); t += passo; passo = Math.max(0.1, passo * 0.8); }
  // burburinho crescendo, sem notificação; corta seco
  som("cidade.mp3", 55.9, 3.7, 0.35, { ini: 20, fi: 1.5, fo: 0.02 });
  som("plateia.mp3", 56.4, 3.2, 0.3, { ini: 4, fi: 2.5, fo: 0.02 });
  som("vibra.mp3", 57.2, 0.45, 0.25, { ini: 0.2, fo: 0.08 }); som("vibra.mp3", 58.4, 0.45, 0.3, { ini: 0.2, fo: 0.08 });
  html += `      <div id="cred" class="clip creditos" data-start="56.000" data-duration="3.600" data-track-index="${trilha++}">Fotos: Gshow (2025), Divulgação/@mariapaulafreire · Instagram @marinajhc com @saifii.br (2024) · Openverse/Flickr (CC BY 2.0): Mary Gillham Archive Project, oliver.dodd, James St. John, Michael Cory, Vox Efx, surrealis_uk, andrewmalone, nan palmero, DBerry2006, Markus Grossalber, Todd Huffman, DeltaNewsHub, m01229, massmatt · Sons: Freesound (CC0 / CC BY) · Narração: voz sintética</div>\n`;
  A(`tl.fromTo("#cred", { opacity: 0 }, { opacity: 0.8, duration: 0.5 }, 56.0);`);
}

// ===================== PERGUNTA (59.6 – 66): tela preta, a pergunta, silêncio =====================
html += `      <div id="perg" class="clip pergunta" data-start="59.600" data-duration="6.400" data-track-index="${trilha++}">Mas o que essa casca de sururu<br>foi dizer no Grammy?</div>\n`;
A(`tl.fromTo("#perg", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 1.0, ease: "power2.out" }, 59.9);`);

fs.writeFileSync(path.join(P, "som.json"), JSON.stringify(SOM, null, 1));
fs.writeFileSync(path.join(P, "index.html"), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: #000; }
      #main { position: relative; width: 100%; height: 100%; overflow: hidden; background: #000; font-family: "Inter", sans-serif; }
      .plano { position: absolute; inset: 0; overflow: hidden; background: #000; }
      .plano > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      .tela { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
      .escurece { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.55)); }
      .palavra { position: absolute; left: 0; right: 0; text-align: center; font-weight: 300; font-size: 34px; letter-spacing: 0.08em; color: #F3ECE6; z-index: 50; text-shadow: 0 2px 18px rgba(0,0,0,0.6); }
      .palavra.baixo { top: 930px; }
      .palavra.tinta { color: #2B2426; text-shadow: none; }
      .grito { position: absolute; left: 0; right: 0; top: 500px; text-align: center; font-weight: 600; font-size: 64px; letter-spacing: 0.02em; color: #F3ECE6; z-index: 50; text-shadow: 0 4px 30px rgba(0,0,0,0.7); }
      .papel { position: absolute; inset: 0; overflow: hidden; background: radial-gradient(ellipse at 50% 45%, #F3EBDF 0%, #E6DAC8 75%, #CDBFAA 100%); }
      #tecido { position: absolute; inset: 0; overflow: hidden; opacity: 0; }
      #tecido img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 45%; }
      #brilho { position: absolute; top: -20%; left: 0; width: 360px; height: 140%; transform: rotate(18deg); background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,245,235,0.55), rgba(255,255,255,0)); mix-blend-mode: screen; }
      .escuro { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, #241C22 0%, #0B0809 70%); overflow: hidden; }
      #cel { position: absolute; left: 750px; top: 90px; width: 420px; height: 860px; border-radius: 58px; background: #0A0A0A; padding: 14px; box-shadow: 0 0 0 3px #2A2A2A, 0 40px 120px rgba(0,0,0,0.8); }
      #tela { position: relative; width: 100%; height: 100%; border-radius: 46px; overflow: hidden; background: #111; }
      #tela > img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; filter: brightness(0.75); }
      #pilha { position: absolute; left: 14px; right: 14px; top: 40px; display: flex; flex-direction: column; gap: 10px; }
      .notif, .card { display: flex; gap: 14px; align-items: center; padding: 14px 16px; border-radius: 22px; background: rgba(245,240,240,0.82); backdrop-filter: blur(8px); }
      .notif .ic, .card .ic { width: 44px; height: 44px; border-radius: 12px; background: #1E1E1E; flex: none; }
      .tx { flex: 1; display: flex; flex-direction: column; gap: 8px; }
      .tx i { display: block; height: 10px; border-radius: 5px; background: rgba(40,40,40,0.45); }
      .card { position: absolute; width: 440px; box-shadow: 0 20px 60px rgba(0,0,0,0.45); }
      .creditos { position: absolute; left: 200px; right: 200px; top: 1010px; text-align: center; font-weight: 300; font-size: 14px; line-height: 1.5; color: #E8E0DA; z-index: 61; text-shadow: 0 1px 6px rgba(0,0,0,0.9); }
      .pergunta { position: absolute; left: 0; right: 0; top: 470px; text-align: center; font-weight: 300; font-size: 44px; line-height: 1.4; letter-spacing: 0.02em; color: #F3ECE6; }
      .grande { position: absolute; left: 0; right: 0; top: 430px; text-align: center; font-weight: 600; font-size: 170px; letter-spacing: 0.22em; text-transform: uppercase; color: #F3ECE6; z-index: 50; text-shadow: 0 8px 40px rgba(0,0,0,0.6); }
      #grao { position: absolute; inset: 0; z-index: 60; pointer-events: none; opacity: 0.32; mix-blend-mode: overlay; }
      #vinheta { position: absolute; inset: 0; z-index: 59; pointer-events: none; background: radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%); }
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1920" data-height="1080">
      <svg width="0" height="0" style="position:absolute"><defs>
        <linearGradient id="casca" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A5260"/><stop offset="0.4" stop-color="#14161C"/><stop offset="0.78" stop-color="#262B36"/><stop offset="1" stop-color="#7C8494"/></linearGradient>
        <filter id="ruido" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/><feColorMatrix type="saturate" values="0"/></filter>
      </defs></svg>
${html}      <div id="vinheta" class="clip" data-start="0" data-duration="59.6" data-track-index="${trilha++}"></div>
      <svg id="grao" class="clip" data-start="0" data-duration="59.6" data-track-index="${trilha++}" viewBox="0 0 1920 1080"><rect width="1920" height="1080" filter="url(#ruido)"/></svg>
      <audio id="som" class="clip" src="assets/som.wav" data-start="0" data-duration="${DUR}" data-track-index="${trilha++}" data-volume="1"></audio>
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
${js}      tl.set({}, {}, ${DUR});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`);
console.log(`ok: ${SOM.length} sons, ${trilha} trilhas`);
