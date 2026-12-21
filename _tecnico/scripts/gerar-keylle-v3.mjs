#!/usr/bin/env node
// Keylle Lima — Sistema S v3: estilo moderno + GANCHO (ele salta na tela na frente de um texto gigante), zoom indo e voltando
// do rosto com saltos rápidos, e TELAS DE NOTÍCIA (ele encolhe numa janelinha e a tela vira um jornal). Sem rótulos 01/02.
// Base: Keylle Lima — Sistema S no ESTILO MODERNO (referência da editora portuguesa, referencias/ref-lizzie-moderna-01.mp4),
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

let html_intro = "", html = "", js = "", trilha = 10, nsom = 0;
const A = (s) => (js += "      " + s + "\n");
const som = (arq, t, vol) => (html += `      <audio id="sfx${nsom++}" class="clip" src="assets/sfx/${arq}" data-start="${f(t)}" data-duration="${f(Math.min(2.5, DUR - t))}" data-track-index="${trilha++}" data-volume="${vol}"></audio>\n`);
const semLegenda = []; // trechos sem a legenda pequena

// ---------- câmera: saltos rápidos entre aberto / médio / perto do rosto, com leve aproximação dentro de cada plano ----------
const CAM = { I: [1.0, 150], L: [1.0, 0], M: [1.15, -160], C: [1.45, -430], X: [1.62, -560] };
const planos = [[0, "I"], [4.0, "M"], [6.8, "C"], [7.85, "M"], [16.85, "C"], [18.6, "M"], [23.3, "L"], [25.85, "M"], [33.45, "C"], [35.4, "M"],
  [40.66, "L"], [42.15, "M"], [44.7, "C"], [48.3, "M"], [50.78, "L"], [53.6, "M"], [61.0, "C"], [64.05, "X"], [65.85, "M"], [73.68, "L"], [74.6, "M"], [78.5, "C"], [82.6, "M"], [VID]];
let ant = null;
planos.slice(0, -1).forEach(([t, k], i) => {
  const t2 = planos[i + 1][0], [s, y] = CAM[k], sn = i === 0 ? 0 : 0.3;
  if (ant) A(`tl.fromTo("#cam", { scale: ${ant[0]}, y: ${ant[1]} }, { scale: ${s}, y: ${y}, duration: ${sn}, ease: "expo.out", immediateRender: false }, ${f(t)});`);
  else A(`tl.set("#cam", { scale: ${s}, y: ${y} }, 0);`);
  const fim = [+(s + 0.03).toFixed(3), y - 25];
  A(`tl.fromTo("#cam", { scale: ${s}, y: ${y} }, { scale: ${fim[0]}, y: ${fim[1]}, duration: ${f(t2 - t - sn)}, ease: "none", immediateRender: false }, ${f(t + sn)});`);
  if (i > 0) som("whoosh-short.mp3", t - 0.04, 0.05);
  ant = fim;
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

// ---------- imagens reais (se houver) ----------
const IMG = {};
if (fs.existsSync(path.join(P, "assets/img/congresso.jpg"))) { IMG.congresso = "assets/img/congresso.jpg"; IMG.congressoCred = fs.readFileSync(path.join(P, "assets/img/congresso.txt"), "utf8").trim(); }

// ---------- TELA DE NOTÍCIA: a tela do Keylle encolhe numa janelinha e o fundo vira um jornal ----------
const PIP = { scale: 0.4, x: 604, y: 1060 };
function noticia(n, a, b, o) {
  semLegenda.push([a, b]);
  html += `      <div id="n${n}" class="clip palco" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="${trilha++}">
        <div class="topo"><span class="tag"><i></i>economia</span><span class="mini">${o.mini}</span></div>
        <div class="tit">${o.tit.map(([w], i) => `<span class="w" id="n${n}w${i}">${w}</span>`).join(" ")}</div>
        <div class="vidro largo">${o.largo}</div>
        <div class="vidro canto">${o.canto}</div>
        <div class="tick"><div class="tk">${(o.ticker.toUpperCase()).repeat(6)}</div></div>
      </div>\n`;
  A(`tl.fromTo("#tela", { scale: 1, x: 0, y: 0, borderRadius: 0 }, { scale: ${PIP.scale}, x: ${PIP.x}, y: ${PIP.y}, borderRadius: 90, duration: 0.55, ease: "power3.inOut" }, ${f(a)});`);
  A(`tl.fromTo("#tela", { scale: ${PIP.scale}, x: ${PIP.x}, y: ${PIP.y}, borderRadius: 90 }, { scale: 1, x: 0, y: 0, borderRadius: 0, duration: 0.45, ease: "power3.inOut", immediateRender: false }, ${f(b - 0.45)});`);
  A(`tl.fromTo("#n${n} .topo", { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, ${f(a + 0.2)});`);
  o.tit.forEach(([, t], i) => A(`tl.fromTo("#n${n}w${i}", { opacity: 0, y: 26, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.25, ease: "power2.out" }, ${f(Math.max(a + 0.25, t - 0.05))});`));
  A(`tl.fromTo("#n${n} .largo", { opacity: 0, y: 60, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }, ${f(a + 0.35)});`);
  A(`tl.fromTo("#n${n} .canto", { opacity: 0, y: 60, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }, ${f(a + 0.5)});`);
  A(`tl.fromTo("#n${n} .tk", { x: 0 }, { x: -${Math.round((b - a) * 120)}, duration: ${f(b - a)}, ease: "none" }, ${f(a)});`);
  A(`tl.to("#n${n} .topo, #n${n} .tit, #n${n} .vidro, #n${n} .tick", { opacity: 0, duration: 0.25 }, ${f(b - 0.4)});`);
  som("whoosh.mp3", a - 0.05, 0.1); som("notification.mp3", a + 0.2, 0.08);
  o.tit.forEach(([, t], i) => { if (i % 3 === 0) som("key-press.mp3", t - 0.03, 0.06); });
  som("whoosh-short.mp3", b - 0.5, 0.08);
  o.extra && o.extra();
}

// ===== GANCHO: fundo limpo, texto gigante e o Keylle SALTA na tela, na frente do texto =====
{
  const fimI = 4.05;
  semLegenda.push([0, 0]);
  A(`tl.fromTo("#rw", { scale: 1.1 }, { scale: 1, duration: 0.35, ease: "power3.out" }, 0);`);
  A(`tl.fromTo("#itx .l0", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, 0.0);`);
  A(`tl.fromTo("#itx .l1", { opacity: 0, scale: 1.5, filter: "blur(20px)" }, { opacity: 0.22, scale: 1, filter: "blur(0px)", duration: 0.5, ease: "power3.out" }, 0.08);`);
  A(`tl.fromTo("#itx .l2", { opacity: 0, scale: 1.5, filter: "blur(20px)" }, { opacity: 0.22, scale: 1, filter: "blur(0px)", duration: 0.5, ease: "power3.out" }, 0.16);`);
  A(`tl.to("#itx .l0", { color: "${AZ}", duration: 0.2 }, ${f(em("Brasil") - 0.05)});`);
  A(`tl.to("#itx .l1", { opacity: 1, scale: 1.04, duration: 0.25, ease: "back.out(2)" }, ${f(em("ajuste") - 0.05)});`);
  A(`tl.to("#itx .l2", { opacity: 1, scale: 1.04, duration: 0.25, ease: "back.out(2)" }, ${f(em("fiscal") - 0.05)});`);
  A(`tl.to("#ibg, #itx", { opacity: 0, duration: 0.3, ease: "power2.in" }, ${f(fimI - 0.3)});`);
  som("whoosh-cinematic.mp3", 0, 0.12); som("impact-bass-1.mp3", 0.45, 0.12);
  som("pop.mp3", em("ajuste") - 0.05, 0.1); som("pop.mp3", em("fiscal") - 0.05, 0.1);
  html_intro = `        <div id="ibg" class="clip" data-start="0" data-duration="${f(fimI)}" data-track-index="1"></div>
        <div id="itx" class="clip" data-start="0" data-duration="${f(fimI)}" data-track-index="2"><div class="l0">no brasil, por que o</div><div class="l1 gradesc">ajuste</div><div class="l2 gradesc">fiscal?</div></div>
        <div id="rw"><video id="rec" class="clip" src="assets/intro-recorte.webm" data-start="0" data-media-start="0" data-duration="4.4" data-track-index="3" muted data-layout-allow-occlusion></video></div>\n`;
}

// ===== 01 · o ajuste =====
grande("buscar mais recursos de", "quem produz?", em("recursos"), em("quem"), 7.6, 170);

// ===== TELA DE NOTÍCIA 1: Congresso dobra a retenção (ele vira janelinha) =====
noticia(1, em("Congresso") - 0.25, 16.8, {
  mini: "congresso nacional · medida aprovada",
  tit: [["congresso", em("Congresso")], ["aprova", em("aprovou")], ["e", em("dobra") - 0.1], ["<em>dobra</em>", em("dobra")], ["a", em("retenção")], ["retenção", em("retenção")], ["do", em("sistema")], ["sistema s", em("sistema")]],
  largo: IMG.congresso ? `<div class="foto" style="background-image:url(${IMG.congresso})"></div><span class="credito">foto: ${IMG.congressoCred}</span>` :
    `<div class="selo"><span class="mini">o que mudou</span><b>a retenção <span class="az">dobrou</span></b></div>`,
  canto: `<span class="mini">retenção</span><div class="barras"><div class="bar"><i id="b35"></i><b>3,5%</b><span>antes</span></div><div class="bar"><i id="b7"></i><b class="az">7%</b><span>agora</span></div></div>`,
  ticker: "ajuste fiscal  •  sistema s  •  retenção passa de 3,5% para 7%  •  quem produz paga a conta  •  ",
  extra: () => {
    const t35 = em("3,5%"), t7 = em("7%");
    A(`tl.fromTo("#b35", { scaleY: 0 }, { scaleY: 1, duration: 0.45, ease: "power3.out" }, ${f(t35 - 0.05)});`);
    A(`tl.fromTo("#b7", { scaleY: 0 }, { scaleY: 1, duration: 0.55, ease: "back.out(1.6)" }, ${f(t7 - 0.05)});`);
    A(`tl.fromTo("#n1 .bar:last-child b", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 }, ${f(t7)});`);
    A(`tl.fromTo("#n1 .bar:first-child b", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 }, ${f(t35)});`);
    som("click-soft.mp3", t35 - 0.05, 0.2); som("impact-bass-1.mp3", t7 - 0.03, 0.12);
    A(`tl.fromTo("#n1 em", { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.35, ease: "power2.out" }, ${f(em("dobra") + 0.05)});`);
  },
});

// ===== 03 · de onde vem e para que serve =====
grande("pagas pelos próprios", "empresários", em("pagas"), em("empresários"), em("destinadas") - 0.05, 190);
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

// ===== TELA DE NOTÍCIA 2: a troca (quem produz ↓ · Estado ↑) =====
noticia(2, em("Estamos", 35) - 0.3, em("Não", 40) - 0.08, {
  mini: "economia · para onde vai o dinheiro",
  tit: [["menos", em("reduzindo")], ["para", em("destinados", 35)], ["quem", em("quem", 37)], ["produz,", em("quem", 37) + 0.25], ["<em>mais</em>", em("ampliar")], ["para", em("arrecadação")], ["o", em("arrecadação") + 0.2], ["estado", em("Estado", 39)]],
  largo: `<span class="mini">recursos ao longo do tempo</span>
    <svg viewBox="0 0 900 300"><line x1="0" y1="290" x2="900" y2="290" stroke="rgba(11,26,62,0.15)" stroke-width="2"/>
      <polyline id="lq" points="20,70 300,85 600,190 880,250" fill="none" stroke="#E5484D" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
      <polyline id="le" points="20,250 300,232 600,120 880,40" fill="none" stroke="${AZ}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`,
  canto: `<div class="st" id="sq"><b class="vm">↓</b><span>quem produz</span></div><div class="st" id="se"><b class="az">↑</b><span>estado</span></div>`,
  ticker: "setor produtivo perde recursos  •  arrecadação do estado cresce  •  ajuste fiscal  •  ",
  extra: () => {
    const tq = em("quem", 37), tE = em("arrecadação");
    A(`tl.to("#lq", { strokeDashoffset: 0, duration: 1.0, ease: "power2.inOut" }, ${f(tq - 0.2)});`);
    A(`tl.to("#le", { strokeDashoffset: 0, duration: 1.0, ease: "power2.inOut" }, ${f(tE - 0.3)});`);
    A(`tl.fromTo("#sq", { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.35, ease: "power3.out" }, ${f(tq - 0.1)});`);
    A(`tl.fromTo("#se", { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.35, ease: "power3.out" }, ${f(tE - 0.2)});`);
    som("whoosh-short.mp3", tq - 0.2, 0.07); som("whoosh-short.mp3", tE - 0.3, 0.07);
    A(`tl.fromTo("#n2 em", { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.35, ease: "power2.out" }, ${f(em("ampliar") + 0.05)});`);
  },
});

// ===== nome: etiqueta de vidro =====
{
  const a = em("como", 42) - 0.05, b = 44.68;
  frente("nome", a, b, `<div class="vidro nome"><i class="pt"></i><div><b>keylle lima</b><span class="mini">economista</span></div></div>`);
  entra("#nome .vidro", a);
  sai("#nome .vidro", b);
  som("pop.mp3", a, 0.12);
}

// ===== 06 · as prioridades =====
grande("quais são as nossas", "prioridades?", em("quais"), em("prioridades", 49), 50.75, 175);

// ===== 07 · numa empresa: lista de vidro =====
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
grande("por que não exigimos do", "estado", em("exigimos"), em("Estado", 62), 64.05, 220);
// ===== TELA DE NOTÍCIA 3: aprovada por quem diz defender o setor produtivo =====
noticia(3, em("essa", 66) - 0.2, em("Será") - 0.1, {
  mini: "congresso nacional · votação",
  tit: [["aprovada", em("aprovada")], ["por", em("por", 67)], ["parlamentares", em("parlamentares")], ["que", em("que", 68.5)], ["<em>dizem</em>", em("dizem")], ["defender", em("defender")], ["o", em("setor", 71)], ["setor", em("setor", 71)], ["produtivo", em("produtivo", 71)]],
  largo: `<div class="aspas"><b>“</b><span id="asp">nós defendemos o setor produtivo</span><i id="risco"></i></div><span class="mini dir">o discurso</span>`,
  canto: `<div class="carimbo" id="car"><span>medida</span><b>aprovada</b></div>`,
  ticker: "medida aprovada  •  retenção do sistema s dobra  •  discurso x prática  •  ",
  extra: () => {
    A(`tl.fromTo("#asp", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 }, ${f(em("discursos") - 0.1)});`);
    A(`tl.fromTo("#risco", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.inOut" }, ${f(em("produtivo", 71) + 0.2)});`);
    A(`tl.fromTo("#car", { opacity: 0, scale: 1.6, rotation: -14 }, { opacity: 1, scale: 1, rotation: -8, duration: 0.3, ease: "back.out(2)" }, ${f(em("aprovada") + 0.05)});`);
    som("impact-bass-2.mp3", em("aprovada") + 0.05, 0.1); som("glitch-1.mp3", em("produtivo", 71) + 0.2, 0.06);
    A(`tl.fromTo("#n3 em", { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.35, ease: "power2.out" }, ${f(em("dizem") + 0.05)});`);
  },
});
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
      #tela { position: absolute; inset: 0; z-index: 6; overflow: hidden; transform-origin: 0 0; background: #000; }
      #ibg { position: absolute; left: -200px; right: -200px; top: -600px; bottom: -600px; background: radial-gradient(ellipse at 50% 45%, #FFFFFF 0%, #EEF3FF 60%, #D6E3FF 100%); }
      #itx { position: absolute; left: 0; right: 0; top: 130px; text-align: center; }
      #itx .l0 { font-weight: 500; font-size: 58px; letter-spacing: -0.02em; color: ${ESC}; }
      #itx .l1, #itx .l2 { font-weight: 700; font-size: 280px; line-height: 0.95; letter-spacing: -0.06em; }
      #rw { position: absolute; inset: 0; transform-origin: 50% 45%; }
      #rec { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: contrast(1.06) saturate(1.12) brightness(1.02); }
      .palco { position: absolute; inset: 0; z-index: 2; background: radial-gradient(ellipse at 30% 20%, #FFFFFF 0%, #EEF3FF 55%, #D9E5FF 100%); color: ${ESC}; }
      .palco .topo { position: absolute; left: 60px; right: 60px; top: 90px; display: flex; align-items: center; gap: 22px; }
      .palco .tag { display: flex; align-items: center; gap: 12px; padding: 12px 26px; border-radius: 999px; background: ${AZ}; color: #fff; font-weight: 600; font-size: 30px; letter-spacing: 0.06em; text-transform: uppercase; }
      .palco .tag i { width: 14px; height: 14px; border-radius: 50%; background: #fff; display: block; }
      .palco .topo .mini { opacity: 0.65; }
      .palco .tit { position: absolute; left: 60px; right: 60px; top: 190px; font-weight: 300; font-size: 92px; line-height: 1.04; letter-spacing: -0.045em; }
      .palco .w { display: inline-block; }
      .palco em { font-style: normal; font-weight: 600; color: #fff; padding: 0 0.12em; border-radius: 14px; background: linear-gradient(${AZ}, ${AZ}) no-repeat 0 0 / 0% 100%; }
      .palco .vidro { border-radius: 44px; }
      .palco .largo { left: 60px; right: 60px; top: 600px; height: 430px; padding: 34px 40px; overflow: hidden; }
      .palco .largo svg { display: block; width: 100%; height: 300px; margin-top: 18px; }
      .palco .canto { left: 60px; width: 510px; top: 1080px; height: 740px; padding: 40px; }
      .palco .foto { position: absolute; inset: 0; background-size: cover; background-position: center; }
      .palco .credito { position: absolute; right: 22px; bottom: 14px; font-size: 18px; color: #fff; opacity: 0.85; text-shadow: 0 1px 4px rgba(0,0,0,0.8); }
      .palco .selo b { display: block; font-weight: 300; font-size: 110px; letter-spacing: -0.05em; margin-top: 40px; }
      .barras { display: flex; gap: 40px; align-items: flex-end; height: 560px; margin-top: 30px; }
      .bar { flex: 1; height: 100%; position: relative; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; }
      .bar i { display: block; width: 100%; border-radius: 26px; background: rgba(11,26,62,0.18); transform-origin: 50% 100%; }
      .bar:first-child i { height: 34%; } .bar:last-child i { height: 68%; background: ${AZ}; }
      .bar b { position: absolute; bottom: calc(var(--h) + 20px); font-weight: 300; font-size: 76px; letter-spacing: -0.05em; }
      .bar:first-child b { bottom: calc(34% + 105px); } .bar:last-child b { bottom: calc(68% + 105px); }
      .bar span { font-size: 28px; font-weight: 500; opacity: 0.6; margin-top: 14px; }
      .az { color: ${AZ}; } .vm { color: #E5484D; }
      .st { margin-top: 60px; } .st b { display: block; font-weight: 200; font-size: 200px; line-height: 1; } .st span { font-weight: 500; font-size: 46px; letter-spacing: -0.02em; }
      .aspas { position: relative; margin-top: 30px; } .aspas b { display: block; font-weight: 200; font-size: 200px; line-height: 0.6; color: ${AZ}; }
      .aspas span { display: block; font-weight: 300; font-size: 82px; line-height: 1.05; letter-spacing: -0.045em; margin-top: 10px; }
      .aspas i { position: absolute; left: -10px; right: 20px; top: 62%; height: 10px; border-radius: 5px; background: #E5484D; transform-origin: 0 50%; }
      .mini.dir { position: absolute; right: 40px; bottom: 30px; }
      .carimbo { margin-top: 220px; display: inline-block; padding: 26px 40px; border: 8px solid ${AZ}; border-radius: 30px; color: ${AZ}; text-align: center; transform: rotate(-8deg); }
      .carimbo span { display: block; font-weight: 500; font-size: 40px; } .carimbo b { display: block; font-weight: 700; font-size: 84px; letter-spacing: -0.03em; }
      .tick { position: absolute; left: 0; right: 0; bottom: 0; height: 74px; background: ${ESC}; overflow: hidden; }
      .tk { white-space: nowrap; color: #fff; font-weight: 600; font-size: 30px; letter-spacing: 0.08em; line-height: 74px; padding-left: 40px; }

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
      <div id="tela"><div id="cam"><video id="fala" class="clip" src="assets/fala.mp4" data-start="0" data-duration="${VID}" data-track-index="0" data-has-audio="true"></video>
${html_intro}      </div><div id="pe"></div></div>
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
