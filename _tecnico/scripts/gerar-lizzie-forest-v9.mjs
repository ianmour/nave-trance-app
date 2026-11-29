#!/usr/bin/env node
// Lizzie — "Forest Shankara" v8: ESTILO DO VÍDEO DO FIRMO (colagem: fotos impressas com borda, fita, recorte da pessoa
// "saltando" da foto, letra de máquina de escrever, Playfair itálico + Poppins na legenda) nas CORES DA MOLDURA da festa
// (lilás, roxo profundo, verde-neon). Imagem limpa (sem granulado/papel/retrô). Fotos DA LIZZIE + vídeo dela no festival.
// TUDO dentro da área livre da moldura e NADA no rosto dela: elementos sobre ela ficam na faixa de baixo (y 790–1240),
// legenda em y ≈ 1300; cenas de tela cheia respeitam x 170–910 / y 390–1490.
// Uso: node gerar-lizzie-forest-v9.mjs <projeto> <palavras.json> <duração da fala s> <mapa.json>
import fs from "node:fs";
import path from "node:path";

const [P, TJ, FALA_S, MAPA_J] = process.argv.slice(2);
const W = 1080, H = 1920;
const LAV = "#F1EAFF", LILAS = "#C7A6F2", ROXO = "#2A1150", ROXO2 = "#43207A", VERDE = "#6CF3A0", TINTA = "#241238";
const FALA = +FALA_S, DUR = +(FALA + 0.45).toFixed(2);
const MAPA = JSON.parse(fs.readFileSync(MAPA_J, "utf8"));
const f = (n) => (+n).toFixed(3);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const nrm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const PAL = JSON.parse(fs.readFileSync(TJ, "utf8")).transcription.map((x) => ({ texto: x.text.trim(), ini: x.offsets.from / 1000, fim: x.offsets.to / 1000 }));
const T = (frag, desde = 0) => { const ws = frag.split(" ").map(nrm); for (let i = 0; i < PAL.length; i++) if (PAL[i].ini >= desde && ws.every((w, k) => nrm(PAL[i + k]?.texto || "") === w)) return PAL[i].ini; throw new Error("não achei: " + frag); };

let sem = 5; const rnd = () => ((sem = (sem * 16807) % 2147483647) / 2147483647);
const cenas = [], js = [], sons = [], SEM_LEG = [], VIDS = [];
// vídeo dela no festival (sem som) fica no nível de cima do documento (não dentro de outra cena)
const broll = (id, t0, t1, ms, z = 12) => VIDS.push(`      <video id="${id}" class="clip broll" src="assets/broll.mp4" muted data-start="${f(t0)}" data-duration="${f(t1 - t0)}" data-media-start="${ms}" data-track-index="${z + 20}" style="z-index:${z}"></video>`);
const tw = (s) => js.push("      " + s);
const SEM_SOM = new Set(["sparkle", "chime", "ping"]);
const som = (nome, t, v) => { if (!SEM_SOM.has(nome)) sons.push([nome, Math.max(0, t), v]); };
const cena = (id, t0, t1, html, z = 20) => cenas.push(`      <div id="${id}" class="clip cena" data-start="${f(t0)}" data-duration="${f(t1 - t0)}" data-track-index="${z}" style="z-index:${z}">${html}</div>`);
let nfl = 0;
const flash = (t, o = 0.8) => { const id = `fl${nfl++}`; cena(id, t, t + 0.3, `<i class="luz"></i>`, 40); tw(`tl.fromTo("#${id} .luz", { opacity: ${o} }, { opacity: 0, duration: 0.28, ease: "power2.out" }, ${f(t)});`); };
// foto impressa (borda lavanda, fita) — com o recorte da pessoa por cima para "saltar"
const DIM = {};
for (const n of fs.readdirSync(path.join(P, "assets/fotos"))) { const b = fs.readFileSync(path.join(P, "assets/fotos", n)); let i = 2; while (i < b.length) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc3) { DIM[n.replace(/\.jpg$/, "")] = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; } i += 2 + b.readUInt16BE(i + 2); } }
const alt = (n, w) => Math.round(w * DIM[n][1] / DIM[n][0]);
const POP = new Set(fs.readdirSync(path.join(P, "assets/recortes")).map((x) => x.replace(/\.png$/, "")));
const foto = (id, n, x, y, w, rot = 0, fita = true) => `<div id="${id}" class="imp" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg)">${fita ? `<i class="fita"></i>` : ""}<div class="fr" style="width:${w}px;height:${alt(n, w)}px"><img class="ft" src="assets/fotos/${n}.jpg">${POP.has(n) ? `<img class="pop" src="assets/recortes/${n}.png">` : ""}</div></div>`;
const cai = (sel, t, r, dy = 260, k = 0) => { tw(`tl.fromTo("${sel}", { scale: 1.45, rotation: ${r + (k % 2 ? 14 : -14)}, y: ${dy}, opacity: 0 }, { scale: 1, rotation: ${r}, y: 0, opacity: 1, duration: 0.34, ease: "back.out(1.6)" }, ${f(t)});`); som("click", t, 0.07); };
const salta = (id, t, s = 1.12) => { tw(`tl.set("#${id} .pop", { opacity: 0 }, 0);`); tw(`tl.fromTo("#${id} .pop", { opacity: 0, scale: 1 }, { opacity: 1, scale: ${s}, y: -14, duration: 0.35, ease: "back.out(2.2)", immediateRender: false }, ${f(t)});`); tw(`tl.to("#${id} .ft", { filter: "brightness(0.5) saturate(0.6)", duration: 0.35 }, ${f(t)});`); som("pop", t, 0.06); };
const maq = (id, txt, estilo) => `<div id="${id}" class="maq" style="${estilo}">${txt}</div>`;
const digita = (sel, t) => { tw(`tl.fromTo("${sel}", { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.25, ease: "power2.out" }, ${f(t)});`); som("key-press", t, 0.07); };
const some = (sel, t, d = 0.3) => tw(`tl.to("${sel}", { opacity: 0, duration: ${d}, ease: "power1.inOut" }, ${f(t - d)});`);
const fundo = `<i class="roxo"></i>`; // fundo limpo (degradê roxo da moldura), sem textura

// ============ 0 — abertura de impacto: três fotos dela em relâmpago, clique e flash ============
{
  ["5225", "4026", "2922"].forEach((n, k) => { const a = k * 0.13; cena(`ab${k}`, a, a + 0.14, `<div class="cheia"><img src="assets/fotos/${n}.jpg"></div>`, 35);
    tw(`tl.fromTo("#ab${k} img", { scale: 1.2 }, { scale: 1.08, duration: 0.14, ease: "none" }, ${f(a)});`); som("click", a, 0.1); });
  flash(0.39, 0.9); som("impact-bass-1", 0.4, 0.06); som("whoosh", 0.3, 0.04);
  cena("man", 0.42, T("momento") + 0.1, `<div class="faixa-texto"><div class="pf" style="font-size:104px">tanta coisa</div><div class="pp" style="font-size:50px;margin-top:6px">em um <b style="color:${VERDE}">clique</b></div></div>`, 24);
  tw(`tl.fromTo("#man .faixa-texto", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.42);`);
  some("#man", T("momento") + 0.1); SEM_LEG.push([0, T("momento") - 0.1]);
  flash(T("clico") - 0.02, 0.6); som("click", T("clico") - 0.04, 0.1);
}

// ============ 1 — colagem: "Fotografar pra mim é muito mais do que clicar um botão e registrar um momento" ============
{
  const t0 = T("Fotografar") - 0.04, t1 = T("É conseguir") - 0.04; SEM_LEG.push([t0, t1]);
  cena("c1", t0, t1, fundo + `<div class="pf" id="c1a" style="position:absolute;left:0;right:0;top:420px;text-align:center;font-size:150px">fotografar</div>` +
    `<div class="pp" id="c1b" style="position:absolute;left:0;right:0;top:600px;text-align:center;font-size:50px">é muito mais do que</div>` +
    `<div class="etq" id="c1c" style="left:300px;top:690px;transform:rotate(-3deg)">clicar um botão<i class="risco"></i></div>` +
    foto("c1d", "3991", 300, 820, 480, 4) +
    `<div class="pf" id="c1e" style="position:absolute;left:0;right:0;top:1360px;text-align:center;font-size:96px;color:${VERDE}">um momento</div>`, 10);
  tw(`tl.fromTo("#c1 .roxo", { opacity: 0 }, { opacity: 1, duration: 0.2 }, ${f(t0)});`); som("whoosh", t0 - 0.12, 0.05);
  tw(`tl.fromTo("#c1a", { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" }, ${f(t0 + 0.02)});`);
  digita("#c1b", T("é muito") - 0.05);
  tw(`tl.fromTo("#c1c", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.2)" }, ${f(T("clicar") - 0.08)});`); som("pop", T("clicar") - 0.08, 0.06);
  tw(`tl.fromTo("#c1c .risco", { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: "power2.out" }, ${f(T("registrar") - 0.15)});`); som("whoosh-short", T("registrar") - 0.2, 0.05);
  tw(`tl.set("#c1d", { opacity: 0 }, 0);`); cai("#c1d", T("registrar") - 0.1, 4, 300);
  tw(`tl.fromTo("#c1d .ft", { filter: "brightness(2.4) saturate(0)" }, { filter: "brightness(1) saturate(1)", duration: 0.8, ease: "power2.out", immediateRender: false }, ${f(T("registrar"))});`);
  salta("c1d", T("momento", 3) - 0.08, 1.12);
  tw(`tl.fromTo("#c1e", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, ${f(T("momento", 3) - 0.1)});`);
  some("#c1", t1, 0.25);
}

// ============ 2 — sobre ela (faixa de baixo): "perceber / enquadrar / registrar" em três etiquetas; "registrar" congela e vira foto ============
{
  const t0 = T("É conseguir") - 0.04, tr = T("registrar", 8);
  cena("r2", t0, T("pelo menos"), maq("r2t", "N° 01 — o olhar", "left:0;right:0;top:1180px;text-align:center"), 22); digita("#r2t", t0 + 0.1); some("#r2", T("pelo menos"));
  const P3 = [["perceber", T("perceber")], ["enquadrar", T("enquadrar")], ["registrar", tr]];
  cena("p3", T("perceber") - 0.25, tr + 0.5, `<div class="tres">${P3.map(([w], k) => `<div class="tag" id="tg${k}" style="transform:rotate(${[-4, 2, -2][k]}deg)"><b>${k + 1}</b><span>${w}</span></div>`).join("")}</div>`, 23);
  SEM_LEG.push([T("perceber") - 0.2, tr + 0.5]);
  tw(`tl.fromTo("#p3 .tag", { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.06, ease: "back.out(2)" }, ${f(T("perceber") - 0.25)});`);
  P3.forEach(([w, a], k) => { tw(`tl.to("#tg${k}", { backgroundColor: "${VERDE}", scale: 1.12, duration: 0.15, ease: "back.out(3)" }, ${f(a - 0.04)});`); tw(`tl.to("#tg${k}", { scale: 1, duration: 0.2 }, ${f(a + 0.18)});`); som("key-press", a - 0.04, 0.08); });
  flash(tr + 0.04, 0.9); som("click", tr, 0.12);
  cena("cong", tr + 0.05, tr + 1.0, `<div class="imp" id="cgp" style="left:0;top:0;padding:0"><div class="fr" style="width:1080px;height:1920px"><img class="ft" src="assets/congela.jpg"></div></div>`, 31);
  tw(`tl.fromTo("#cgp", { scale: 1, x: 0, y: 0, rotation: 0, padding: 0 }, { scale: 0.36, x: 250, y: 300, rotation: -7, padding: 30, duration: 0.45, ease: "power3.inOut" }, ${f(tr + 0.08)});`);
  tw(`tl.to("#cgp", { x: 1200, rotation: 14, duration: 0.35, ease: "power3.in" }, ${f(tr + 0.6)});`); som("whoosh-short", tr + 0.55, 0.05);
}

// ============ 3 — colagem: "…sentimento que aquela pessoa está sentindo" ============
{
  const t0 = T("pelo menos") - 0.05, ts = T("sentimento"), t1 = T("Observando") - 0.05;
  cena("s3", t0, t1, fundo + foto("s3f", "2957", 230, 430, 620, -3) + `<div class="pf" id="s3t" style="position:absolute;left:0;right:0;top:1330px;text-align:center;font-size:110px">sentimento</div>`, 10);
  tw(`tl.fromTo("#s3 .roxo", { opacity: 0 }, { opacity: 1, duration: 0.25 }, ${f(t0)});`);
  cai("#s3f", t0 + 0.05, -3, 400); salta("s3f", ts - 0.06, 1.1);
  tw(`tl.fromTo("#s3t", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, ${f(ts - 0.08)});`);
  SEM_LEG.push([ts - 0.1, t1]); som("whoosh", t0 - 0.12, 0.04); some("#s3", t1, 0.3);
}

// ============ 4 — sobre ela: "…ao meu redor" duas fotos entram dos lados; "memória" ============
{
  const t0 = T("ao meu redor") - 0.1, tm = T("memória"), t1 = T("O meu trabalho") - 0.05;
  cena("m4", t0, t1, foto("m4a", "s0053", 180, 1000, 220, -7) + foto("m4b", "3723", 680, 990, 210, 6) + `<div class="pf" id="m4t" style="position:absolute;left:0;right:0;top:1080px;text-align:center;font-size:110px;color:${VERDE}">memória</div>`, 22);
  tw(`tl.fromTo("#m4a", { x: -500, rotation: -30, opacity: 0 }, { x: 0, rotation: -7, opacity: 1, duration: 0.45, ease: "back.out(1.5)" }, ${f(t0)});`); som("whoosh-short", t0 - 0.05, 0.05);
  tw(`tl.fromTo("#m4b", { x: 500, rotation: 30, opacity: 0 }, { x: 0, rotation: 6, opacity: 1, duration: 0.45, ease: "back.out(1.5)" }, ${f(t0 + 0.35)});`); som("whoosh-short", t0 + 0.3, 0.05);
  tw(`tl.fromTo("#m4t", { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" }, ${f(tm - 0.05)});`); som("impact-bass-2", tm, 0.04);
  SEM_LEG.push([tm - 0.1, t1]); some("#m4", t1, 0.35);
}

// ============ 5 — vídeo dela no festival (com a câmera): "dentro desses festivais é algo muito sensível" ============
{
  const t0 = T("dentro desses") - 0.05, t1 = T("Por ser") - 0.05;
  broll("bv5", t0, t1, 3.4); cena("b5", t0, t1, maq("b5t", "N° 02 — os festivais", "left:0;right:0;top:1180px;text-align:center;color:" + LAV), 12);
  tw(`tl.fromTo("#bv5", { opacity: 0 }, { opacity: 1, duration: 0.25 }, ${f(t0)});`); digita("#b5t", t0 + 0.3); som("whoosh-cinematic", t0 - 0.12, 0.04);
  some("#bv5, #b5", t1, 0.3);
}

// ============ 6 — colagem: "+12 anos de pista" + cortes rápidos ("festas e festivais") ============
{
  const t0 = T("Por ser") - 0.05, t12 = T("12"), tf = T("festas e") - 0.05, t1 = T("São espaços") - 0.05;
  cena("d6", t0, tf + 0.05, fundo + foto("d6f", "3461", 330, 640, 420, 5) +
    `<div class="pf" id="d6n" style="position:absolute;left:0;right:0;top:400px;text-align:center;font-size:200px;line-height:1">+<span class="cont">${Array.from({ length: 13 }, (_, k) => `<b id="n${k}">${k}</b>`).join("")}</span></div>` +
    maq("d6a", "anos de pista", "left:0;right:0;top:1320px;text-align:center;font-size:54px;letter-spacing:0.2em"), 10);
  tw(`tl.fromTo("#d6 .roxo", { opacity: 0 }, { opacity: 1, duration: 0.2 }, ${f(t0)});`);
  for (let k = 0; k <= 12; k++) { const a = t0 + 0.05 + (t12 - t0) * k / 12; tw(`tl.set("#n${k}", { opacity: 1 }, ${f(a)});`); if (k < 12) tw(`tl.set("#n${k}", { opacity: 0 }, ${f(t0 + 0.05 + (t12 - t0) * (k + 1) / 12)});`); }
  som("typing", t0, 0.05); som("impact-bass-1", t12, 0.05); digita("#d6a", t12 + 0.1);
  tw(`tl.set("#d6f", { opacity: 0 }, 0);`); cai("#d6f", T("relação") - 0.1, 5, 400);
  SEM_LEG.push([t0, tf]);
  const R = ["s0049", "3761", "5282"]; const passo = (t1 - tf) / R.length;
  R.forEach((n, k) => { const a = tf + k * passo; cena(`rc${k}`, a, a + passo, `<div class="cheia"><img src="assets/fotos/${n}.jpg"></div>`, 12);
    tw(`tl.fromTo("#rc${k} img", { scale: 1.18 }, { scale: 1.05, duration: ${f(passo)}, ease: "none" }, ${f(a)});`); som("click", a, 0.08); });
  SEM_LEG.push([tf, t1]);
}

// ============ 7 — "liberdade" (foto cheia) + três fotos com etiquetas ("sair da rotina, desestressar, encontrar pessoas") ============
{
  const t0 = T("a liberdade") - 0.05, ts = T("sair"), td = T("desestressar"), te = T("encontrar") - 0.05, t1 = T("e viver") - 0.05;
  cena("lib", t0, ts - 0.05, `<div class="cheia"><img src="assets/fotos/5362.jpg"></div><i class="sombra"></i><div class="pf" style="position:absolute;left:0;right:0;top:1180px;text-align:center;font-size:150px">liberdade</div>`, 10);
  tw(`tl.fromTo("#lib img", { scale: 1.3 }, { scale: 1.08, duration: ${f(ts - t0)}, ease: "power2.out" }, ${f(t0)});`);
  tw(`tl.fromTo("#lib .pf", { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "power3.out" }, ${f(T("liberdade") - 0.05)});`); som("impact-bass-2", T("liberdade"), 0.04);
  SEM_LEG.push([t0, ts - 0.05]);
  const S = [["2961", "− rotina", ts, 180, 420, -5], ["s0048", "+ leveza", td, 560, 470, 4], ["2384", "+ pessoas", te, 250, 930, -2]];
  cena("c7", ts - 0.05, t1, fundo + S.map(([n, txt, a, x, y, r], k) => foto(`cc${k}`, n, x, y, n === "2384" ? 560 : 330, r) + `<div class="etq" id="ce${k}" style="left:${x + 20}px;top:${y + (n === "2384" ? 410 : 450)}px;transform:rotate(${r}deg)">${txt}</div>`).join(""), 10);
  tw(`tl.fromTo("#c7 .roxo", { opacity: 0 }, { opacity: 1, duration: 0.15 }, ${f(ts - 0.05)});`);
  S.forEach(([n, txt, a], k) => { tw(`tl.set("#cc${k}, #ce${k}", { opacity: 0 }, 0);`); cai(`#cc${k}`, a - 0.08, [-5, 4, -2][k], 300, k); salta(`cc${k}`, a + 0.3, 1.1);
    tw(`tl.fromTo("#ce${k}", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, ${f(a + 0.1)});`); });
  SEM_LEG.push([ts - 0.05, t1]); some("#c7", t1, 0.3);
}

// ============ 8 — vídeo do festival: "e viver experiências que é até difícil colocar em palavras" ============
{
  const t0 = T("e viver") - 0.05, t1 = T("E é isso") - 0.05, tp = T("difícil") - 0.1;
  broll("bv8", t0, t1, 11.2); cena("b8", t0, t1, `<i class="sombra"></i>` +
    `<div class="pf letras" id="b8w" style="position:absolute;left:0;right:0;top:1100px;text-align:center;font-size:130px">${"palavras".split("").map((c, k) => `<b id="lt${k}" style="display:inline-block;font-weight:600">${c}</b>`).join("")}</div>`, 12);
  tw(`tl.fromTo("#bv8, #b8", { opacity: 0 }, { opacity: 1, duration: 0.25 }, ${f(t0)});`); som("whoosh-cinematic", t0 - 0.12, 0.04);
  tw(`tl.fromTo("#b8w b", { opacity: 0, y: -50 }, { opacity: 1, y: 0, duration: 0.25, stagger: 0.04, ease: "back.out(2)" }, ${f(tp)});`); som("typing", tp, 0.05);
  "palavras".split("").forEach((c, k) => tw(`tl.to("#lt${k}", { y: ${120 + rnd() * 160}, x: ${(rnd() - 0.5) * 200}, rotation: ${(rnd() - 0.5) * 100}, opacity: 0, duration: 0.5, ease: "power2.in" }, ${f(T("palavras") + 0.15 + k * 0.03)});`));
  SEM_LEG.push([tp - 0.1, t1]); some("#bv8, #b8", t1, 0.25);
}

// ============ 9 — sobre ela: "me move" na faixa de baixo; "…encontros…" vídeo dela sorrindo ============
{
  const t0 = T("me move") - 0.05, t1 = T("Poder") + 0.4;
  cena("g9", t0, t1, `<div class="pf" id="g9t" style="position:absolute;left:0;right:0;top:1060px;text-align:center;font-size:130px;color:${VERDE}">me move</div>`, 22);
  tw(`tl.fromTo("#g9t", { opacity: 0, y: 40, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power3.out" }, ${f(t0)});`); som("whoosh", t0 - 0.1, 0.04); some("#g9", t1);
  SEM_LEG.push([t0, t1 - 0.3]);
  const ta = T("encontros") - 0.1, tb = T("E nos dias") - 0.05;
  broll("bv9", ta, tb, 7.6);
  tw(`tl.fromTo("#bv9", { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${f(ta)});`); some("#bv9", tb, 0.3); som("whoosh-short", ta - 0.1, 0.04);
}

// ============ 10 — calendário (5 e 6), cartaz da Forest Shankara, Ilha da Magia, "através das minhas lentes" ============
{
  const t0 = T("E nos dias") - 0.06, tfo = T("Forest") - 0.05, ti = T("Ilha") - 0.08, tl_ = T("através das") - 0.05, t1 = T("Ainda mais") - 0.05;
  const dias = Array.from({ length: 14 }, (_, k) => k + 1);
  cena("cal", t0, tfo, `<div class="calend"><div class="topo">dezembro</div><div class="dias">${dias.map((d) => `<i id="d${d}">${d}</i>`).join("")}</div></div>`, 23);
  tw(`tl.fromTo("#cal .calend", { y: 400, rotation: 10, opacity: 0 }, { y: 0, rotation: -3, opacity: 1, duration: 0.4, ease: "back.out(1.6)" }, ${f(t0)});`); som("whoosh-short", t0 - 0.1, 0.05);
  [5, 6].forEach((d) => { tw(`tl.fromTo("#d${d}", { backgroundColor: "rgba(0,0,0,0)", color: "${TINTA}" }, { backgroundColor: "${VERDE}", color: "${TINTA}", scale: 1.25, duration: 0.2, ease: "back.out(3)" }, ${f(T(String(d)) - 0.03)});`); som("pop", T(String(d)) - 0.03, 0.06); });
  some("#cal", tfo, 0.25); SEM_LEG.push([t0, tfo]);
  cena("fs", tfo, ti, fundo + foto("fsf", "3278", 230, 430, 620, -2), 10);
  tw(`tl.fromTo("#fs .roxo", { opacity: 0 }, { opacity: 1, duration: 0.15 }, ${f(tfo)});`); cai("#fsf", tfo + 0.02, -2, 400); som("impact-bass-2", tfo + 0.2, 0.05);
  cena("ilha", ti, tl_ + 0.05, `<div class="etq grande" id="ilt" style="left:250px;top:1030px;transform:rotate(-3deg)"><i class="pino"></i>Ilha da Magia<span>Florianópolis · SC</span></div>`, 23);
  tw(`tl.fromTo("#ilt", { y: 300, opacity: 0, rotation: 10 }, { y: 0, opacity: 1, rotation: -3, duration: 0.4, ease: "back.out(1.6)" }, ${f(ti)});`); som("pop", ti + 0.2, 0.06);
  some("#ilha", tl_ + 0.05, 0.2); SEM_LEG.push([ti, tl_]);
  cena("len", tl_, t1, foto("lnf", "fotografa", 760, 980, 150, 5), 23);
  cai("#lnf", tl_, 5, 300); some("#len", t1, 0.3);
  som("click", T("lentes") + 0.55, 0.08);   // o clique vem DEPOIS de "lentes" (não cobre a palavra)
}

// ============ 11 — aniversário: "06.12" + etiqueta, na faixa de baixo (nada no rosto) ============
{
  const t0 = T("aniversário") - 0.08, t1 = T("Então") - 0.05;
  cena("niv", t0, t1, `<div class="pf" id="nvn" style="position:absolute;left:0;right:0;top:1000px;text-align:center;font-size:150px;color:${VERDE}">06.12</div>` +
    `<div class="etq" id="nve" style="left:350px;top:1160px;transform:rotate(-2deg)">meu aniversário</div>` +
    Array.from({ length: 24 }, (_, k) => `<i class="conf" id="cf${k}" style="left:${200 + Math.round(rnd() * 680)}px;top:980px;background:${[VERDE, LILAS, LAV][k % 3]}"></i>`).join(""), 23);
  tw(`tl.fromTo("#nvn", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.8)" }, ${f(t0)});`);
  tw(`tl.fromTo("#nve", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(2)" }, ${f(T("dia 6") - 0.1)});`);
  for (let k = 0; k < 24; k++) tw(`tl.fromTo("#cf${k}", { y: 0, rotation: 0, opacity: 0 }, { y: ${220 + rnd() * 200}, rotation: ${rnd() * 540}, x: ${(rnd() - 0.5) * 140}, opacity: 1, duration: ${f(1.2 + rnd() * 1.2)}, ease: "power1.in" }, ${f(t0 + 0.1 + rnd() * 1.2)});`);
  som("pop", t0, 0.06); som("whoosh", t0 - 0.1, 0.04); SEM_LEG.push([t0, T("então") - 0.1]); some("#niv", t1, 0.3);
}

// ============ 12 — "vem com a gente": ingresso na faixa de baixo, e acaba ============
{
  const t0 = T("vem com") - 0.06;
  cena("ing", t0, DUR, `<div class="ingresso" id="ing"><div class="esq"><span class="maq2">ingresso</span><b>forest shankara</b><span class="maq2">5 e 6 de dezembro · ilha da magia</span></div><div class="dir">vem</div></div>`, 24);
  tw(`tl.fromTo("#ing", { y: 400, opacity: 0, rotation: 8 }, { y: 0, opacity: 1, rotation: -2, duration: 0.45, ease: "back.out(1.5)" }, ${f(t0)});`);
  som("impact-bass-1", t0 + 0.05, 0.05); som("pop", t0 + 0.2, 0.05);
}
cena("fim", DUR - 0.35, DUR, `<i class="pre"></i>`, 45);
tw(`tl.fromTo("#fim .pre", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.in" }, ${f(DUR - 0.35)});`);

// ---------- câmera dela: entra com zoom forte depois do relâmpago; depois só aproximação contínua (sem pulos) ----------
tw(`tl.set("#camera", { scale: 1.35 }, 0);`); tw(`tl.to("#camera", { scale: 1.02, duration: 0.6, ease: "expo.out" }, 0.39);`);
tw(`tl.to("#camera", { scale: 1.1, duration: ${f(DUR - 1.0)}, ease: "sine.inOut" }, 1.0);`);

// ---------- legenda IGUAL à do vídeo do Firmo (Poppins + Playfair itálico na palavra-chave), nas cores da moldura ----------
const CHAVES = new Set(["botao", "momento", "olhar", "sentimento", "memoria", "fotografa", "festivais", "sensivel", "anos", "liberdade", "rotina", "pessoas", "experiencias", "palavras", "move", "espontaneidade", "naturalidade", "encontros", "amigos", "dezembro", "magia", "lentes", "aniversario", "especial", "voces", "gente", "sentindo", "redor", "clico", "publico", "relacao"]);
const ehChave = (p) => CHAVES.has(nrm(p.texto));
const grupos = []; let g = [];
PAL.forEach((p, i) => { const q = PAL[i + 1]; g.push(p); if (!q || /[.,!?;:]$/.test(p.texto) || q.ini - p.fim >= 0.3 || g.length >= 4 || (ehChave(p) && g.length >= 2)) { grupos.push(g); g = []; } });
if (g.length) grupos.push(g);
let lh = "";
grupos.forEach((gr, i) => {
  const a = Math.max(0, gr[0].ini - 0.05), prox = grupos[i + 1];
  const b = prox ? Math.min(prox[0].ini - 0.05, gr.at(-1).fim + 0.45) : DUR - 0.3;
  if (b - a < 0.1) return;
  const meio = (a + b) / 2; if (SEM_LEG.some(([s0, s1]) => meio > s0 && meio < s1)) return;
  const linhas = gr.map((p) => `<span class="${ehChave(p) ? "ch" : "nm"}">${esc(p.texto.replace(/[.,!?;:]+$/, ""))}</span>`).join(" ");
  lh += `      <div id="lg${i}" class="clip grupo" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="50" style="z-index:50"><div class="cx">${linhas}</div></div>\n`;
  tw(`tl.fromTo("#lg${i} .cx", { opacity: 0, y: 10, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.26, ease: "power2.out" }, ${f(a)});`);
  gr.forEach((p, k) => { if (ehChave(p)) tw(`tl.fromTo("#lg${i} .cx span:nth-child(${k + 1})", { scale: 1.25 }, { scale: 1, duration: 0.3, ease: "back.out(2)", immediateRender: false }, ${f(Math.max(a, p.ini - 0.04))});`); });
});

const FONTES = `<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,500;1,600;1,700&family=Poppins:wght@500;600&family=Special+Elite&display=swap" rel="stylesheet">`;
const SFX = "/root/.claude/skills/media-use/audio/assets/sfx";
fs.mkdirSync(path.join(P, "assets/sfx"), { recursive: true });
const man = JSON.parse(fs.readFileSync(path.join(SFX, "manifest.json"), "utf8"));
let audios = "";
sons.filter(([, , v]) => v > 0).forEach(([nome, t, v], i) => { const arq = path.basename(man[nome].file || `${nome}.mp3`); fs.copyFileSync(path.join(SFX, arq), path.join(P, "assets/sfx", arq));
  audios += `      <audio id="som${i}" class="clip" src="assets/sfx/${arq}" data-start="${f(t)}" data-duration="${f(Math.min(man[nome].duration, DUR - t - 0.01))}" data-track-index="${60 + (i % 4)}" data-volume="${v}"></audio>\n`; });

fs.writeFileSync(path.join(P, "index.html"), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    ${FONTES}
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #000; }
      #main { position: relative; width: 100%; height: 100%; overflow: hidden; }
      #camera { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 32%; z-index: 0; }
      #fundo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      .cena { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
      .roxo { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, ${ROXO2} 0%, ${ROXO} 70%, #170a2e 100%); }
      .cheia { position: absolute; inset: 0; overflow: hidden; } .cheia img, .cheia video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      .sombra { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(20,8,40,0) 45%, rgba(20,8,40,0.75) 85%); }
      .pf { font-family: "Playfair Display"; font-style: italic; font-weight: 600; color: ${LAV}; letter-spacing: -0.01em; text-shadow: 0 6px 30px rgba(20,8,40,0.6); line-height: 1; }
      .pp { font-family: "Poppins"; font-weight: 500; color: ${LAV}; text-shadow: 0 3px 18px rgba(20,8,40,0.7); }
      .faixa-texto { position: absolute; left: 170px; right: 170px; top: 1010px; text-align: center; }
      .maq { position: absolute; font-family: "Special Elite"; font-size: 40px; letter-spacing: 0.12em; color: ${LAV}; text-shadow: 0 2px 12px rgba(20,8,40,0.8); }
      .maq2 { display: block; font-family: "Special Elite"; font-size: 30px; letter-spacing: 0.08em; opacity: 0.85; }
      .imp { position: absolute; padding: 14px 14px 40px; background: ${LAV}; box-shadow: 0 26px 50px rgba(10,4,24,0.55); }
      .imp .fr { position: relative; }
      .imp .ft { display: block; width: 100%; height: 100%; object-fit: cover; }
      .imp .pop { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; transform-origin: 50% 85%; filter: drop-shadow(5px 0 0 ${LAV}) drop-shadow(-5px 0 0 ${LAV}) drop-shadow(0 5px 0 ${LAV}) drop-shadow(0 -5px 0 ${LAV}) drop-shadow(0 20px 22px rgba(10,4,24,0.6)); }
      .fita { position: absolute; left: 50%; top: -22px; width: 150px; height: 46px; margin-left: -75px; background: rgba(199,166,242,0.75); transform: rotate(-4deg); z-index: 3; box-shadow: 0 2px 6px rgba(0,0,0,0.25); }
      .etq { position: absolute; padding: 14px 30px; background: ${LAV}; color: ${TINTA}; font-family: "Special Elite"; font-size: 44px; white-space: nowrap; box-shadow: 0 16px 30px rgba(10,4,24,0.5); border-left: 10px solid ${VERDE}; }
      .etq .risco { position: absolute; left: 20px; right: 20px; top: 50%; height: 7px; background: ${VERDE}; transform-origin: 0 50%; border-radius: 4px; }
      .etq.grande { font-size: 60px; padding: 24px 40px 20px 100px; } .etq.grande span { display: block; font-size: 32px; opacity: 0.8; }
      .pino { position: absolute; left: 34px; top: 34px; width: 44px; height: 44px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); background: ${ROXO2}; }
      .tres { position: absolute; left: 200px; right: 200px; top: 1010px; display: flex; justify-content: space-between; }
      .tag { width: 190px; height: 190px; background: ${LAV}; color: ${TINTA}; display: flex; flex-direction: column; justify-content: center; align-items: center; box-shadow: 0 18px 34px rgba(10,4,24,0.5); }
      .tag b { font-family: "Playfair Display"; font-style: italic; font-weight: 700; font-size: 92px; line-height: 1; } .tag span { font-family: "Special Elite"; font-size: 30px; margin-top: 6px; }
      .cont { position: relative; display: inline-block; width: 1.15em; height: 1em; } .cont b { position: absolute; left: 0; right: 0; font-weight: 600; opacity: 0; }
      .calend { position: absolute; left: 290px; right: 290px; top: 990px; background: ${LAV}; color: ${TINTA}; box-shadow: 0 26px 50px rgba(10,4,24,0.55); }
      .calend .topo { background: ${ROXO2}; color: ${LAV}; font-family: "Playfair Display"; font-style: italic; font-weight: 600; font-size: 48px; text-align: center; padding: 10px 0; }
      .calend .dias { display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; padding: 22px; text-align: center; }
      .calend .dias i { font-style: normal; font-family: "Special Elite"; font-size: 32px; height: 54px; line-height: 54px; border-radius: 50%; }
      .ingresso { position: absolute; left: 190px; right: 190px; top: 1010px; height: 220px; display: flex; filter: drop-shadow(0 22px 30px rgba(10,4,24,0.55)); color: ${TINTA}; }
      .ingresso .esq { flex: 1; background: ${LAV}; padding: 26px 34px; border-right: 6px dotted ${ROXO2}; } .ingresso b { display: block; font-family: "Playfair Display"; font-style: italic; font-weight: 700; font-size: 50px; line-height: 1.1; white-space: nowrap; }
      .ingresso .dir { width: 160px; background: ${VERDE}; display: flex; align-items: center; justify-content: center; font-family: "Playfair Display"; font-style: italic; font-weight: 700; font-size: 60px; }
      .conf { position: absolute; width: 14px; height: 22px; border-radius: 3px; opacity: 0; }
      .luz { position: absolute; inset: 0; background: #fbf7ff; opacity: 0; }
      .pre { position: absolute; inset: 0; background: #000; }
      .broll { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      /* legenda do Firmo: Poppins 500 + Playfair itálico 600 na palavra-chave; cores da moldura */
      .grupo { position: absolute; left: 170px; width: 740px; top: 1300px; text-align: center; }
      .cx { display: inline-block; line-height: 1.08; color: #F3E6C8; text-shadow: 0 2px 18px rgba(0,0,0,0.75), 0 0 3px rgba(0,0,0,0.6); }
      .nm, .ch { display: inline-block; margin: 0 0.13em; } .ch { margin: 0 0.2em; transform-origin: 50% 70%; }
      .nm { font-family: "Poppins"; font-weight: 500; font-size: 56px; letter-spacing: -0.01em; }
      .ch { font-family: "Playfair Display"; font-style: italic; font-weight: 600; font-size: 80px; letter-spacing: -0.01em; }
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="${W}" data-height="${H}">
      <div id="camera">
        <video id="fundo" class="clip" src="assets/fala.mp4" data-start="0" data-duration="${DUR}" data-track-index="0" data-has-audio="true"></video>
      </div>
${VIDS.join("\n")}
${cenas.join("\n")}
${lh}${audios}    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
${js.join("\n")}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`);
console.log(`ok: ${cenas.length} cenas, ${grupos.length} legendas, ${sons.length} efeitos, ${DUR}s`);
