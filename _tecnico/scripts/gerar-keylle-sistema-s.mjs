#!/usr/bin/env node
// Keylle Lima — "Você já parou para pensar…" (Sistema S). Vídeo falado de cliente: legenda branca palavra a palavra,
// zoom seco aberto/fechado, poucos elementos que explicam a fala (notificação, 3,5% → 7%, checklist, barras,
// "SERÁ MESMO?" acima da cabeça, "PRIORIDADES" virando de cabeça para baixo). Sem música; efeitos baixos.
// Uso: node gerar-keylle-sistema-s.mjs <projeto> <palavras-final.json>
import fs from "node:fs";
import path from "node:path";

const [P, TJ] = process.argv.slice(2);
const W = 1080, H = 1920, DUR = 86.1;
const AZ = "#4C8DFF", VERM = "#FF5A5F";
const f = (n) => (+n).toFixed(3);
const nrm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const PAL = JSON.parse(fs.readFileSync(TJ, "utf8")).transcription.map((x) => ({ t: x.text.trim(), a: x.offsets.from / 1000, b: x.offsets.to / 1000 }));
const em = (palavra, depois = 0) => PAL.find((p) => p.a >= depois && nrm(p.t) === nrm(palavra)).a;

let html = "", js = "", trilha = 10;
const A = (s) => (js += "      " + s + "\n");
let nsom = 0;
const som = (arq, t, vol) => (html += `      <audio id="sfx${nsom++}" class="clip" src="assets/sfx/${arq}" data-start="${f(t)}" data-duration="${f(Math.min(2.5, DUR - t))}" data-track-index="${trilha++}" data-volume="${vol}"></audio>\n`);

// ---------- câmera: zoom seco aberto ↔ fechado nos inícios de frase ----------
const inicios = [7.84, 16.76, 25.85, 33.36, 40.56, 44.6, 50.77, 55.46, 60.8];
let fechado = false;
A(`tl.set("#cam", { scale: 1 }, 0);`);
A(`tl.fromTo("#cam", { scale: 1 }, { scale: 1.07, duration: 7.8, ease: "none" }, 0);`); // gancho: empurrão lento
inicios.forEach((t) => { fechado = !fechado; A(`tl.set("#cam", { scale: ${fechado ? 1.17 : 1} }, ${f(t)});`); });
A(`tl.set("#cam", { scale: 1 }, 63.9);`);
A(`tl.fromTo("#cam", { scale: 1 }, { scale: 1.13, duration: 8.2, ease: "none" }, 63.9);`); // indignação: empurrão lento
A(`tl.set("#cam", { scale: 1 }, 72.15);`);
A(`tl.set("#cam", { scale: 1.17 }, 73.2);`);
A(`tl.set("#cam", { scale: 1 }, 78.12);`);
[16.76, 33.36, 50.77].forEach((t) => som("whoosh-short.mp3", t - 0.12, 0.12));

// ---------- 1. notificação: Congresso aprovou ----------
{
  const a = em("Congresso"), b = em("retenção");
  html += `      <div id="notif" class="clip" data-start="${f(a - 0.1)}" data-duration="${f(b - a + 1.2)}" data-track-index="${trilha++}">
        <div class="ic"><svg viewBox="0 0 40 40"><path d="M5 34h30M8 30h24M10 16v12M16 16v12M24 16v12M30 16v12M6 14l14-8 14 8z" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg></div>
        <div class="tx"><b>Congresso Nacional</b><span>Medida aprovada · retenção do Sistema S dobra</span></div><i>agora</i>
      </div>\n`;
  A(`tl.fromTo("#notif", { y: -260, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }, ${f(a - 0.1)});`);
  A(`tl.to("#notif", { y: -260, opacity: 0, duration: 0.35, ease: "power2.in" }, ${f(b + 0.75)});`);
  som("notification.mp3", a - 0.05, 0.25);
}

// ---------- 2. tela cheia: 3,5% → 7% ----------
{
  const a = em("destinados", 11) - 0.05, t35 = em("3,5"), t7 = em("7%"), fim = 16.72;
  html += `      <div id="tc" class="clip" data-start="${f(a)}" data-duration="${f(fim - a)}" data-track-index="${trilha++}">
        <div class="rot">Sistema S</div><div class="sub">retenção de recursos</div>
        <div class="nums"><span id="n35">3,5%</span><span id="seta">→</span><span id="n7">7%</span></div>
        <div id="x2">o dobro</div>
      </div>\n`;
  A(`tl.fromTo("#tc", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.5, ease: "power3.inOut" }, ${f(a)});`);
  A(`tl.fromTo("#tc .rot, #tc .sub", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.12, ease: "power2.out" }, ${f(a + 0.35)});`);
  A(`tl.fromTo("#n35", { opacity: 0, scale: 0.9, filter: "blur(10px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.35, ease: "power2.out" }, ${f(t35 - 0.05)});`);
  A(`tl.fromTo("#seta", { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.3 }, ${f(t35 + 0.5)});`);
  A(`tl.fromTo("#n7", { opacity: 0, scale: 1.5, filter: "blur(14px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.3, ease: "power3.out" }, ${f(t7)});`);
  A(`tl.to("#n35", { opacity: 0.35, duration: 0.3 }, ${f(t7)});`);
  A(`tl.fromTo("#x2", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(2)" }, ${f(t7 + 0.25)});`);
  A(`tl.to("#tc", { clipPath: "inset(0 0 100% 0)", duration: 0.35, ease: "power3.in" }, ${f(fim - 0.35)});`);
  som("whoosh.mp3", a - 0.1, 0.15);
  som("pop.mp3", t35 - 0.05, 0.2);
  som("impact-bass-1.mp3", t7, 0.3);
}

// ---------- 3. checklist: para que servem os recursos ----------
{
  const a = em("São", 25) - 0.05, fim = em("Mas", 33) - 0.1;
  const itens = [["Qualificar trabalhadores", em("qualificar")], ["Estimular a inovação", em("estimular")], ["Melhorar a competitividade", em("melhorar", 30)]];
  html += `      <div id="ck" class="clip cartao" data-start="${f(a)}" data-duration="${f(fim - a)}" data-track-index="${trilha++}"><div class="tt">O que esses recursos fazem</div>${itens.map((it, i) => `<div class="li" id="li${i}"><span class="bx"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>${it[0]}</div>`).join("")}</div>\n`;
  A(`tl.fromTo("#ck", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, ${f(a)});`);
  itens.forEach((it, i) => {
    A(`tl.fromTo("#li${i}", { opacity: 0.25 }, { opacity: 1, duration: 0.2 }, ${f(it[1])});`);
    A(`tl.fromTo("#li${i} .bx", { background: "rgba(255,255,255,0.12)", scale: 0.7 }, { background: "${AZ}", scale: 1, duration: 0.25, ease: "back.out(2.5)" }, ${f(it[1])});`);
    som("click-soft.mp3", it[1], 0.3);
  });
  A(`tl.to("#ck", { opacity: 0, y: 30, duration: 0.3, ease: "power2.in" }, ${f(fim - 0.3)});`);
}

// ---------- 4. barras: quem produz ↓ · Estado ↑ ----------
{
  const a = em("Estamos", 35) - 0.05, tq = em("quem", 37), tA = em("arrecadação"), fim = em("Não", 40) - 0.1;
  html += `      <div id="br" class="clip cartao" data-start="${f(a)}" data-duration="${f(fim - a)}" data-track-index="${trilha++}">
        <div class="lin"><span class="nm">Quem produz</span><div class="tr"><div class="bar" id="b1" style="background:${VERM}"></div></div></div>
        <div class="lin"><span class="nm">Estado</span><div class="tr"><div class="bar" id="b2" style="background:${AZ}"></div></div></div>
      </div>\n`;
  A(`tl.fromTo("#br", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, ${f(a)});`);
  A(`tl.fromTo("#b1", { width: "80%" }, { width: "80%", duration: 0.01 }, ${f(a)});`);
  A(`tl.fromTo("#b2", { width: "40%" }, { width: "40%", duration: 0.01 }, ${f(a)});`);
  A(`tl.to("#b1", { width: "38%", duration: 0.9, ease: "power2.inOut" }, ${f(tq - 0.3)});`);
  A(`tl.to("#b2", { width: "92%", duration: 0.9, ease: "power2.inOut" }, ${f(tA - 0.1)});`);
  A(`tl.to("#br", { opacity: 0, y: 30, duration: 0.3, ease: "power2.in" }, ${f(fim - 0.3)});`);
  som("pop.mp3", a, 0.15);
  som("whoosh-short.mp3", tq - 0.3, 0.12);
  som("whoosh-short.mp3", tA - 0.1, 0.12);
}

// ---------- 5. indignação → SERÁ MESMO? acima da cabeça ----------
{
  som("riser.mp3", em("indignação") - 2.4, 0.12);
  const a = em("Será"), fim = em("Na", 73) - 0.05;
  html += `      <div id="sm" class="clip grande" data-start="${f(a - 0.05)}" data-duration="${f(fim - a + 0.05)}" data-track-index="${trilha++}"><span id="sm1">SERÁ</span><span id="sm2">MESMO?</span></div>\n`;
  A(`tl.fromTo("#sm1", { opacity: 0, filter: "blur(14px)", scale: 1.08 }, { opacity: 1, filter: "blur(0px)", scale: 1, duration: 0.25, ease: "power2.out" }, ${f(a - 0.05)});`);
  A(`tl.fromTo("#sm2", { opacity: 0, filter: "blur(14px)", scale: 1.08 }, { opacity: 1, filter: "blur(0px)", scale: 1, duration: 0.25, ease: "power2.out" }, ${f(em("mesmo", 72) - 0.05)});`);
  som("impact-bass-2.mp3", a - 0.03, 0.25);
}

// ---------- 6. final: PRIORIDADES vira de cabeça para baixo ----------
{
  const a = em("aceitar", 83) - 0.1, ti = em("inversão");
  html += `      <div id="fim" class="clip grande" data-start="${f(a)}" data-duration="${f(DUR - a)}" data-track-index="${trilha++}"><span class="peq">a inversão de</span><span id="pri">PRIORIDADES</span></div>\n`;
  A(`tl.fromTo("#fim .peq", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, ${f(ti - 0.05)});`);
  A(`tl.fromTo("#pri", { opacity: 0, filter: "blur(12px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3, ease: "power2.out" }, ${f(a)});`);
  A(`tl.to("#pri", { rotation: 180, duration: 0.7, ease: "back.inOut(1.4)" }, ${f(ti + 0.1)});`);
  som("whoosh-cinematic.mp3", ti, 0.2);
  html += `      <div id="preto" class="clip" data-start="${f(DUR - 0.7)}" data-duration="0.7" data-track-index="${trilha++}"></div>\n`;
  A(`tl.fromTo("#preto", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "none" }, ${f(DUR - 0.7)});`);
}

// ---------- legenda: frase reservada, palavras surgindo uma a uma ----------
const CH = new Set(["dobra", "7", "empresarios", "inovacao", "arrecadacao", "economista", "indignacao", "estado"].map(nrm));
const pula = (p) => (p.a >= 72.1 && p.a < 73.15) || p.a >= 84.3; // já aparece em letra grande
const grupos = []; let g = [];
PAL.forEach((p, i) => { const q = PAL[i + 1]; g.push(p); if (!q || /[.,!?;:]$/.test(p.t) || q.a - p.b >= 0.35 || g.length >= 3) { grupos.push(g); g = []; } });
grupos.filter((gr) => !gr.every(pula)).forEach((gr, i, arr) => {
  const a = Math.max(0.02, gr[0].a - 0.05), prox = arr[i + 1];
  const b = Math.min(prox ? prox[0].a - 0.03 : DUR, gr.at(-1).b + 0.5, DUR - 0.1);
  if (b - a < 0.1) return;
  const ws = gr.map((p, k) => `<span class="w${CH.has(nrm(p.t)) ? " ch" : ""}" id="g${i}w${k}">${p.t.replace(/[,;:]$/, "")}</span>`).join(" ");
  html += `      <div id="g${i}" class="clip leg" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="5"><div class="cx">${ws}</div></div>\n`;
  gr.forEach((p, k) => A(`tl.fromTo("#g${i}w${k}", { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none" }, ${f(Math.max(a, p.a - 0.04))});`));
});

fs.writeFileSync(path.join(P, "index.html"), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #000; font-family: "Inter", sans-serif; }
      #main { position: relative; width: 100%; height: 100%; overflow: hidden; }
      #cam { position: absolute; inset: 0; transform-origin: 50% 30%; }
      #fala { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      .leg { position: absolute; left: 70px; width: 940px; top: 1180px; text-align: center; z-index: 20; }
      .cx { display: inline-block; padding: 8px 26px 12px; border-radius: 26px; background: rgba(14,14,20,0.42); font-weight: 500; font-size: 60px; line-height: 1.18; letter-spacing: -0.025em; color: #fff; text-shadow: 0 2px 8px rgba(0,0,0,0.5); }
      .w { display: inline-block; }
      .ch { font-weight: 700; font-size: 1.2em; }
      #notif { position: absolute; left: 40px; right: 40px; top: 60px; height: 150px; z-index: 30; display: flex; align-items: center; gap: 24px; padding: 0 30px; border-radius: 40px; background: rgba(28,28,32,0.78); backdrop-filter: blur(20px); color: #fff; box-shadow: 0 12px 40px rgba(0,0,0,0.35); }
      #notif .ic { width: 84px; height: 84px; border-radius: 20px; background: ${AZ}; display: grid; place-items: center; flex: none; }
      #notif .ic svg { width: 54px; height: 54px; }
      #notif .tx { display: flex; flex-direction: column; gap: 6px; flex: 1; }
      #notif b { font-size: 36px; font-weight: 700; letter-spacing: -0.02em; }
      #notif span { font-size: 29px; opacity: 0.85; letter-spacing: -0.01em; }
      #notif i { font-style: normal; font-size: 26px; opacity: 0.6; align-self: flex-start; margin-top: 30px; }
      #tc { position: absolute; inset: 0; z-index: 15; background: radial-gradient(circle at 50% 40%, #16223F 0%, #0A0F1E 70%); color: #fff; display: flex; flex-direction: column; align-items: center; padding-top: 470px; }
      #tc .rot { font-size: 64px; font-weight: 800; letter-spacing: -0.02em; }
      #tc .sub { font-size: 40px; font-weight: 500; opacity: 0.7; margin-top: 10px; }
      #tc .nums { display: flex; align-items: center; gap: 40px; margin-top: 70px; font-weight: 800; letter-spacing: -0.04em; }
      #n35 { font-size: 150px; }
      #seta { font-size: 110px; opacity: 0.8; }
      #n7 { font-size: 230px; color: ${AZ}; }
      #x2 { margin-top: 30px; font-size: 44px; font-weight: 700; padding: 10px 34px; border-radius: 60px; background: ${AZ}; }
      .cartao { position: absolute; left: 90px; right: 90px; top: 1330px; z-index: 25; padding: 40px 46px; border-radius: 40px; background: rgba(16,18,26,0.72); backdrop-filter: blur(18px); color: #fff; box-shadow: 0 14px 44px rgba(0,0,0,0.35); }
      #ck .tt { font-size: 32px; font-weight: 600; opacity: 0.7; margin-bottom: 22px; }
      #ck .li { display: flex; align-items: center; gap: 22px; font-size: 42px; font-weight: 600; letter-spacing: -0.02em; margin-top: 14px; }
      #ck .bx { width: 50px; height: 50px; border-radius: 14px; display: grid; place-items: center; flex: none; }
      #ck .bx svg { width: 34px; height: 34px; }
      #br .lin { display: flex; align-items: center; gap: 24px; margin: 14px 0; }
      #br .nm { width: 250px; font-size: 38px; font-weight: 700; letter-spacing: -0.02em; }
      #br .tr { flex: 1; height: 46px; border-radius: 24px; background: rgba(255,255,255,0.12); overflow: hidden; }
      #br .bar { height: 100%; border-radius: 24px; }
      .grande { position: absolute; left: 0; right: 0; top: 130px; z-index: 25; display: flex; flex-direction: column; align-items: center; color: #fff; font-weight: 800; letter-spacing: -0.04em; line-height: 0.95; text-shadow: 0 6px 30px rgba(0,0,0,0.45); }
      #sm1, #sm2 { font-size: 150px; }
      #fim .peq { font-size: 54px; font-weight: 600; letter-spacing: -0.02em; margin-bottom: 16px; }
      #pri { display: inline-block; font-size: 132px; color: #fff; }
      #preto { position: absolute; inset: 0; background: #000; z-index: 50; opacity: 0; }
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="${W}" data-height="${H}">
      <div id="cam"><video id="fala" class="clip" src="assets/fala.mp4" data-start="0" data-duration="${DUR}" data-track-index="0" data-has-audio="true"></video></div>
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
console.log("ok");
