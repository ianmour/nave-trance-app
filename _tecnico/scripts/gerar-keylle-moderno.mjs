#!/usr/bin/env node
// Keylle Lima — Sistema S no ESTILO MODERNO (referência da editora portuguesa, referencias/ref-lizzie-moderna-01.mp4),
// nas cores dele: BRANCO + AZUL. Letra fina minúscula (Manrope), palavras grandes finas em degradê azul, cartões "de vidro"
// branco→azul como infográfico (manchete, número com gráfico, peças 1 2 3, gráfico de linhas, lista), rótulos de seção no topo,
// telas limpas brancas. Imagem nítida e viva, sem granulado. Texto sempre longe do rosto. Sem música; efeitos baixos.
// Uso: node gerar-keylle-moderno.mjs <projeto> <palavras.json>   (palavras.json = [{w,s,e}])
import fs from "node:fs";
import path from "node:path";

const [P, TJ] = process.argv.slice(2);
const W = 1080, H = 1920, VID = 86.6, DUR = 88.2;
const AZ = "#2F6BFF", AZC = "#8FB6FF", ESC = "#0B1A3E";
const GRAD = "linear-gradient(100deg, #FFFFFF 0%, #BFD6FF 40%, #5B8FFF 100%)";
const VIDRO = "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(232,240,255,0.96) 55%, rgba(170,200,255,0.95) 100%)";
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
const semLegenda = []; // trechos sem a legenda pequena

// ---------- câmera: aproximação contínua + poucos cortes ----------
const CAM = { B: [1.1, -170], T: [1.26, -300] };
const cortes = [[0, "B"], [7.85, "T"], [17.0, "B"], [25.85, "T"], [33.45, "B"], [40.66, "T"], [50.78, "B"], [61.0, "T"], [64.05, "B"], [73.68, "T"], [78.48, "B"], [VID]];
cortes.slice(0, -1).forEach(([t, k], i) => {
  const t2 = cortes[i + 1][0], [s, y] = CAM[k];
  A(`tl.fromTo("#cam", { scale: ${s}, y: ${y} }, { scale: ${s + 0.05}, y: ${y - 45}, duration: ${f(t2 - t)}, ease: "none" }, ${f(t)});`);
});

// ---------- peças ----------
const entra = (sel, t, extra = "") => A(`tl.fromTo("${sel}", { opacity: 0, y: 60, scale: 0.92, filter: "blur(10px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.45, ease: "power3.out"${extra} }, ${f(t)});`);
const sai = (sel, t) => A(`tl.to("${sel}", { opacity: 0, y: -30, filter: "blur(10px)", duration: 0.28, ease: "power2.in" }, ${f(t - 0.28)});`);
const cartoes = []; // enquanto um cartão aparece, a legenda desce para baixo dele
const CARTOES = new Set(["man", "num", "pc3", "tro", "nome", "ck"]);
function frente(id, a, b, inner, z = 22) {
  if (CARTOES.has(id)) cartoes.push([a, b]);
  html += `      <div id="${id}" class="clip camada" style="z-index:${z}" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="${trilha++}">${inner}</div>\n`;
}
// rótulo de seção no topo
let nr = 0;
function rotulo(txt, a, b) {
  const id = "r" + nr++;
  frente(id, a, b, `<div class="rot"><i></i>${txt}</div>`, 24);
  A(`tl.fromTo("#${id} .rot", { opacity: 0, x: -30, filter: "blur(8px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.4, ease: "power3.out" }, ${f(a)});`);
  A(`tl.fromTo("#${id} .rot i", { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.out" }, ${f(a + 0.05)});`);
  sai(`#${id} .rot`, b);
}
// palavra grande fina em degradê (no peito), com linha pequena em cima
let ng = 0;
function grande(pq, gig, tpq, tg, b, tam = 200) {
  const id = "gd" + ng++, a = (tpq ?? tg) - 0.06;
  semLegenda.push([a, b]);
  frente(id, a, b, `<div class="gd">${pq ? `<div class="pq" id="${id}p">${pq}</div>` : ""}<div class="gg gradesc" id="${id}g" style="font-size:${tam}px">${gig}</div></div>`);
  if (pq) A(`tl.fromTo("#${id}p", { opacity: 0, y: 16, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.3, ease: "power2.out" }, ${f(tpq - 0.06)});`);
  A(`tl.fromTo("#${id}g", { opacity: 0, y: 30, filter: "blur(16px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.42, ease: "power3.out" }, ${f(tg - 0.06)});`);
  if (b < DUR) sai(`#${id} .gd`, b);
  som("pop.mp3", tg - 0.06, 0.08);
}

// ===== 01 · o ajuste =====
rotulo("01 / o ajuste", 0.1, 7.8);
grande("buscar mais recursos de", "quem produz?", em("recursos"), em("quem"), 7.83, 170);

// ===== 02 · a medida: manchete de vidro + número com gráfico =====
rotulo("02 / a medida", 7.9, 16.75);
{
  const a = em("Congresso") - 0.05, b = 13.95, tdobra = em("dobra");
  frente("man", a, b, `<div class="vidro man"><span class="mini">congresso nacional · medida aprovada</span><b>retenção do sistema s</b><div class="pill" id="x2">dobra</div></div>`);
  entra("#man .vidro", a);
  A(`tl.fromTo("#x2", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.2)" }, ${f(tdobra - 0.05)});`);
  sai("#man .vidro", b);
  som("pop.mp3", a, 0.14); som("click-soft.mp3", tdobra - 0.05, 0.2);
}
{
  const t35 = em("3,5%"), t7 = em("7%"), a = em("passou") - 0.08, b = 16.78;
  frente("num", a, b, `<div class="vidro num"><div class="nt"><span class="mini">retenção</span><span class="cont"><b id="v35">3,5%</b><b id="v7">7%</b></span></div>
    <svg class="lin" viewBox="0 0 760 170"><line x1="0" y1="160" x2="760" y2="160" stroke="rgba(11,26,62,0.15)" stroke-width="2"/><polyline id="pl" points="10,120 360,120 470,30 750,30" fill="none" stroke="${AZ}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle id="pc" cx="750" cy="30" r="13" fill="${AZ}"/></svg>
    <div class="eixo"><span>antes</span><span>agora</span></div></div>`);
  entra("#num .vidro", a);
  A(`tl.fromTo("#v35", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3 }, ${f(t35 - 0.05)});`);
  A(`tl.to("#pl", { strokeDashoffset: 0.42, duration: 0.5, ease: "power2.out" }, ${f(t35)});`);
  A(`tl.to("#v35", { opacity: 0, y: -40, filter: "blur(10px)", duration: 0.25 }, ${f(t7 - 0.08)});`);
  A(`tl.fromTo("#v7", { opacity: 0, y: 40, filter: "blur(12px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.32, ease: "power3.out" }, ${f(t7 - 0.05)});`);
  A(`tl.to("#pl", { strokeDashoffset: 0, duration: 0.45, ease: "power2.inOut" }, ${f(t7 - 0.1)});`);
  A(`tl.fromTo("#pc", { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, ${f(t7 + 0.3)});`);
  sai("#num .vidro", b);
  som("whoosh-short.mp3", a - 0.05, 0.08); som("impact-bass-1.mp3", t7 - 0.03, 0.12);
}

// ===== 03 · de onde vem e para que serve =====
rotulo("03 / de onde vem", 16.85, 25.8);
grande("pagas pelos próprios", "empresários", em("pagas"), em("empresários"), em("destinadas") - 0.05, 190);
rotulo("04 / para que serve", 25.9, 33.4);
{
  const it = [["1", "qualificar", em("qualificar")], ["2", "inovar", em("inovação")], ["3", "competir", em("competitividade")]];
  const a = it[0][2] - 0.08, b = em("Mas", 33) - 0.05;
  frente("pc3", a, b, `<div class="pecas">${it.map(([n, x], i) => `<div class="peca" id="pe${i}"><b>${n}</b><span>${x}</span></div>`).join("")}</div>`);
  it.forEach(([, , t], i) => {
    entra(`#pe${i}`, t - 0.06);
    som("click-soft.mp3", t - 0.05, 0.22);
  });
  sai("#pc3 .pecas", b);
}

// ===== 05 · a troca: gráfico de linhas (quem produz ↓ · Estado ↑) =====
rotulo("05 / a troca", 33.5, 40.6);
{
  const a = em("Estamos", 35) - 0.05, tq = em("quem", 37), tE = em("arrecadação"), b = em("Não", 40) - 0.08;
  frente("tro", a, b, `<div class="vidro tro"><span class="mini">recursos ao longo do tempo</span>
    <svg viewBox="0 0 800 270"><line x1="0" y1="260" x2="800" y2="260" stroke="rgba(11,26,62,0.15)" stroke-width="2"/>
      <polyline id="lq" points="20,70 260,80 520,170 780,220" fill="none" stroke="#E5484D" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
      <polyline id="le" points="20,220 260,205 520,110 780,40" fill="none" stroke="${AZ}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>
    <div class="leg2"><span id="tq"><i style="background:#E5484D"></i>quem produz</span><span id="te"><i style="background:${AZ}"></i>estado</span></div></div>`);
  entra("#tro .vidro", a);
  A(`tl.fromTo("#tq", { opacity: 0.25 }, { opacity: 1, duration: 0.2 }, ${f(tq - 0.2)});`);
  A(`tl.to("#lq", { strokeDashoffset: 0, duration: 1.0, ease: "power2.inOut" }, ${f(tq - 0.2)});`);
  A(`tl.fromTo("#te", { opacity: 0.25 }, { opacity: 1, duration: 0.2 }, ${f(tE - 0.3)});`);
  A(`tl.to("#le", { strokeDashoffset: 0, duration: 1.0, ease: "power2.inOut" }, ${f(tE - 0.3)});`);
  sai("#tro .vidro", b);
  som("pop.mp3", a, 0.12); som("whoosh-short.mp3", tq - 0.2, 0.08); som("whoosh-short.mp3", tE - 0.3, 0.08);
}

// ===== nome: etiqueta de vidro =====
{
  const a = em("como", 42) - 0.05, b = 44.68;
  frente("nome", a, b, `<div class="vidro nome"><i class="pt"></i><div><b>keylle lima</b><span class="mini">economista</span></div></div>`);
  entra("#nome .vidro", a);
  sai("#nome .vidro", b);
  som("pop.mp3", a, 0.12);
}

// ===== 06 · as prioridades =====
rotulo("06 / as prioridades", 44.75, 50.7);
grande("quais são as nossas", "prioridades?", em("quais"), em("prioridades", 49), 50.75, 175);

// ===== 07 · numa empresa: lista de vidro =====
rotulo("07 / numa empresa", 50.82, 60.9);
{
  const a = em("ela", 53) - 0.05, b = em("Por que", 60) - 0.08;
  const it = [["rever a estrutura", em("rever")], ["eliminar desperdícios", em("eliminar")], ["melhorar prioridades", em("melhorar", 56)], ["fazer escolhas certas", em("fazer", 58)]];
  frente("ck", a, b, `<div class="vidro ck"><span class="mini">quando a empresa aperta</span>${it.map(([x], i) => `<div class="li" id="li${i}"><span class="bx"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>${x}</div>`).join("")}</div>`);
  entra("#ck .vidro", a);
  it.forEach(([, t], i) => {
    A(`tl.fromTo("#li${i}", { opacity: 0.3 }, { opacity: 1, duration: 0.2 }, ${f(t - 0.05)});`);
    A(`tl.fromTo("#li${i} .bx", { backgroundColor: "rgba(11,26,62,0.12)", scale: 0.7 }, { backgroundColor: "${AZ}", scale: 1, duration: 0.28, ease: "back.out(2.5)" }, ${f(t - 0.05)});`);
    som("click-soft.mp3", t - 0.05, 0.22);
  });
  sai("#ck .vidro", b);
}

// ===== 08 · e o estado? =====
rotulo("08 / e o estado?", 61.0, 72.6);
grande("por que não exigimos do", "estado", em("exigimos"), em("Estado", 62), 64.05, 220);
som("riser.mp3", em("Será") - 2.3, 0.08);
// tela limpa branca: será mesmo?
{
  const a = em("Será") - 0.06, b = 73.66;
  semLegenda.push([a, b]);
  frente("sm", a, b, `<div class="claro"></div><div class="txt"><span class="f1">será</span><span class="f2 gradesc">mesmo?</span></div>`, 30);
  A(`tl.fromTo("#sm .claro", { opacity: 0 }, { opacity: 1, duration: 0.15 }, ${f(a)});`);
  A(`tl.fromTo("#sm .f1", { opacity: 0, filter: "blur(12px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3 }, ${f(a + 0.03)});`);
  A(`tl.fromTo("#sm .f2", { opacity: 0, filter: "blur(14px)", y: 20 }, { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.32, ease: "power3.out" }, ${f(em("mesmo", 72) - 0.05)});`);
  som("whoosh.mp3", a - 0.05, 0.1); som("impact-bass-2.mp3", a, 0.1);
}

// ===== 09 · o que o Brasil precisa =====
rotulo("09 / o que o brasil precisa", 73.75, 84.4);
grande("um estado que trabalhe para que a", "economia cresça", em("trabalhe"), em("economia", 77), 78.5, 128);
grande("e não para sustentar o", "estado", em("apenas"), em("Estado", 82), 82.6, 220);

// ===== final: tela limpa branca com a pergunta =====
{
  const a = em("aceitar") - 0.08;
  semLegenda.push([a, DUR]);
  frente("fim", a, DUR, `<div class="claro"></div><div class="txt fim"><span class="f3">até quando vamos aceitar essa</span><span class="f2 gradesc">inversão</span><span class="f3">de prioridades?</span></div>`, 30);
  A(`tl.fromTo("#fim .claro", { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${f(a)});`);
  A(`tl.fromTo("#fim .f3:first-child", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.35 }, ${f(a + 0.05)});`);
  A(`tl.fromTo("#fim .f2", { opacity: 0, filter: "blur(16px)", y: 20 }, { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.4, ease: "power3.out" }, ${f(em("inversão") - 0.06)});`);
  A(`tl.fromTo("#fim .f3:last-child", { opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.35 }, ${f(em("prioridades", 85) - 0.05)});`);
  A(`tl.to("#fim .txt", { opacity: 0, duration: 0.5 }, ${f(DUR - 0.55)});`);
  som("whoosh-cinematic.mp3", a - 0.1, 0.1);
}

// ---------- legenda fina minúscula (1–2 palavras), palavra-chave em degradê azul + traço ----------
const CH = new Set(["ajuste", "fiscal", "congresso", "retencao", "dobra", "detalhe", "contribuicoes", "setor", "produtivo", "reduzindo", "arrecadacao", "economista", "questiono", "forma", "dificuldades", "responsabilidade", "indignacao", "parlamentares", "discursos", "defender", "visao", "sustentar"].map(nrm));
const pula = (p) => semLegenda.some(([a, b]) => p.a >= a - 0.02 && p.a < b);
const vis = PAL.filter((p) => !pula(p));
const grupos = []; let g = [];
vis.forEach((p, i) => { const q = vis[i + 1]; g.push(p); if (!q || /[.,!?;:]$/.test(p.t) || q.a - p.b >= 0.3 || g.length >= 2 || pula({ a: (p.b + q.a) / 2 })) { grupos.push(g); g = []; } });
grupos.forEach((gr, i) => {
  const a = Math.max(0.02, gr[0].a - 0.05), prox = grupos[i + 1];
  let b = Math.min(prox ? prox[0].a - 0.03 : DUR, gr.at(-1).b + 0.45, DUR - 0.1);
  const blo = semLegenda.find(([x]) => x > a); if (blo) b = Math.min(b, blo[0] - 0.02);
  if (b - a < 0.12) return;
  const ws = gr.map((p) => `<span class="${CH.has(nrm(p.t)) ? "ch" : "nm"}">${p.t.replace(/[.,!?;:]+$/, "").toLowerCase()}</span>`).join(" ");
  const baixo = cartoes.some(([x, y]) => a >= x - 0.05 && a < y);
  if (!baixo) { const c = cartoes.find(([x]) => x > a && x < b); if (c) b = c[0] - 0.02; }
  html += `      <div id="g${i}" class="clip leg${baixo ? " baixo" : ""}" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="5"><div class="cx">${ws}</div></div>\n`;
  A(`tl.fromTo("#g${i} .cx", { opacity: 0, y: 16, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.16, ease: "power2.out" }, ${f(a)});`);
});

fs.writeFileSync(path.join(P, "index.html"), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@200;300;400;500;600&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #000; font-family: "Manrope", sans-serif; }
      #main { position: relative; width: 100%; height: 100%; overflow: hidden; }
      #cam { position: absolute; inset: 0; transform-origin: 50% 0%; }
      #fala { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: contrast(1.06) saturate(1.12) brightness(1.02); }
      #pe { position: absolute; inset: 0; z-index: 8; background: linear-gradient(180deg, transparent 60%, rgba(8,14,30,0.32) 100%); }
      .camada { position: absolute; inset: 0; }
      .grad { background: ${GRAD}; -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 4px 22px rgba(8,14,30,0.45)); }
      .gradesc { background: linear-gradient(100deg, ${ESC} 0%, ${AZ} 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
      .leg { position: absolute; left: 60px; right: 60px; top: 1240px; z-index: 20; text-align: center; }
      .leg.baixo { top: 1530px; }
      .cx { display: inline-block; font-weight: 400; font-size: 76px; line-height: 1.1; letter-spacing: -0.035em; color: #fff; text-shadow: 0 3px 20px rgba(0,0,0,0.6), 0 1px 4px rgba(0,0,0,0.4); }
      .nm, .ch { display: inline-block; margin: 0 0.08em; }
      .ch { position: relative; font-weight: 600; background: linear-gradient(100deg, #FFFFFF 0%, #BFD6FF 45%, #7FA9FF 100%); -webkit-background-clip: text; background-clip: text; color: transparent; text-shadow: none; filter: drop-shadow(0 3px 14px rgba(0,0,0,0.5)); }
      .ch::after { content: ""; position: absolute; left: 6%; right: 6%; bottom: -4px; height: 5px; border-radius: 3px; background: ${AZ}; }
      .rot { position: absolute; left: 70px; top: 110px; display: flex; align-items: center; gap: 16px; padding: 14px 28px 14px 22px; border-radius: 999px; background: rgba(255,255,255,0.88); box-shadow: 0 10px 30px rgba(0,0,0,0.18); font-weight: 500; font-size: 30px; letter-spacing: 0.01em; color: ${ESC}; }
      .rot i { display: block; width: 40px; height: 4px; border-radius: 2px; background: ${AZ}; transform-origin: 0 50%; }
      .gd { position: absolute; left: 0; right: 0; top: 1230px; text-align: center; }
      .gd .pq { font-weight: 500; font-size: 54px; letter-spacing: -0.02em; color: #33456E; text-shadow: 0 1px 14px rgba(255,255,255,0.7); }
      .gd .gg { filter: drop-shadow(0 2px 16px rgba(255,255,255,0.55)); font-weight: 300; line-height: 1.02; letter-spacing: -0.05em; }
      .vidro { position: absolute; border-radius: 52px; background: ${VIDRO}; color: ${ESC}; box-shadow: 0 34px 80px rgba(0,0,0,0.3), inset 0 2px 0 rgba(255,255,255,0.7); }
      .mini { display: block; font-weight: 500; font-size: 28px; letter-spacing: 0.02em; opacity: 0.6; }
      .man { left: 110px; right: 110px; top: 1110px; padding: 40px 48px; }
      .man b { display: block; font-weight: 300; font-size: 72px; letter-spacing: -0.04em; line-height: 1.05; margin-top: 12px; }
      .pill { display: inline-block; margin-top: 22px; padding: 12px 30px; border-radius: 999px; background: ${AZ}; color: #fff; font-weight: 600; font-size: 38px; }
      .num { left: 110px; right: 110px; top: 1060px; height: 420px; padding: 38px 48px; }
      .num .nt { display: flex; justify-content: space-between; align-items: flex-start; }
      .num .cont { position: relative; width: 380px; height: 150px; text-align: right; }
      .num .cont b { position: absolute; right: 0; top: -18px; font-weight: 200; font-size: 160px; letter-spacing: -0.05em; line-height: 1; opacity: 0; }
      #v7 { color: ${AZ}; font-weight: 300; }
      .num .lin { position: absolute; left: 48px; right: 48px; bottom: 74px; width: calc(100% - 96px); height: 150px; }
      .num .eixo { position: absolute; left: 48px; right: 48px; bottom: 26px; display: flex; justify-content: space-between; font-size: 26px; font-weight: 500; opacity: 0.55; }
      .pecas { position: absolute; left: 0; right: 0; top: 1140px; display: flex; justify-content: center; gap: 24px; }
      .peca { width: 290px; height: 280px; border-radius: 44px; background: ${VIDRO}; color: ${ESC}; display: flex; flex-direction: column; justify-content: center; align-items: center; box-shadow: 0 24px 60px rgba(0,0,0,0.28), inset 0 2px 0 rgba(255,255,255,0.7); }
      .peca b { font-weight: 200; font-size: 120px; line-height: 1; color: ${AZ}; } .peca span { font-weight: 500; font-size: 38px; letter-spacing: -0.02em; margin-top: 12px; }
      .tro { left: 100px; right: 100px; top: 1060px; padding: 36px 44px 32px; }
      .tro svg { display: block; width: 100%; height: 250px; margin-top: 16px; }
      .leg2 { display: flex; gap: 40px; margin-top: 14px; font-size: 32px; font-weight: 500; }
      .leg2 span { display: flex; align-items: center; gap: 12px; } .leg2 i { width: 22px; height: 22px; border-radius: 50%; display: block; }
      .nome { left: 80px; top: 1180px; padding: 26px 40px 26px 30px; display: flex; align-items: center; gap: 22px; }
      .nome .pt { width: 18px; height: 70px; border-radius: 9px; background: ${AZ}; display: block; }
      .nome b { display: block; font-weight: 300; font-size: 60px; letter-spacing: -0.04em; line-height: 1; }
      .ck { left: 110px; right: 110px; top: 1040px; padding: 36px 46px 40px; }
      .ck .li { display: flex; align-items: center; gap: 22px; font-weight: 400; font-size: 46px; letter-spacing: -0.03em; margin-top: 18px; }
      .ck .bx { width: 50px; height: 50px; border-radius: 15px; display: grid; place-items: center; flex: none; }
      .ck .bx svg { width: 34px; height: 34px; }
      .claro { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 40%, #FFFFFF 0%, #EEF3FF 70%, #DCE7FF 100%); }
      .txt { position: absolute; left: 0; right: 0; top: 760px; text-align: center; color: ${ESC}; }
      .txt span { display: block; }
      .txt .f1 { font-weight: 200; font-size: 170px; letter-spacing: -0.05em; line-height: 1; }
      .txt .f2 { font-weight: 300; font-size: 200px; letter-spacing: -0.05em; line-height: 1.05; }
      .txt .f3 { font-weight: 400; font-size: 56px; letter-spacing: -0.02em; color: #4a5878; }
      .txt.fim { top: 720px; }
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="${W}" data-height="${H}">
      <div id="cam"><video id="fala" class="clip" src="assets/fala.mp4" data-start="0" data-duration="${VID}" data-track-index="0" data-has-audio="true"></video></div>
      <div id="pe"></div>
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
console.log("ok", nsom, "sons");
