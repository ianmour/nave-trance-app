#!/usr/bin/env node
// Sonho de Natal — estilo A ("conto de Natal"): letra dourada cursiva (Great Vibes) + Montserrat espaçada,
// legenda em Playfair itálico com destaque dourado, carta de papel com selo, raio de luz na troca
// "sem presentes → com presentes", neve leve, vinheta quente, tela final vermelha "Feliz Natal".
// Uso: node gerar-natal-a.mjs <pasta do projeto> <roteiro.json>
// roteiro.json: { base, local, uf, tempos: {nome: inicio}, dur, textos: [...], sons: [...] }
import fs from "node:fs";
import path from "node:path";

const [P, RJ] = process.argv.slice(2);
const R = JSON.parse(fs.readFileSync(RJ, "utf8"));
const W = R.largura || 1920, H = R.altura || 1080;
const FIM = R.dur + (R.fimLongo ? 6 : 4);
const f = (n) => (+n).toFixed(3);
const els = [], js = [], sons = [];
let k = 0;
const el = (a, b, html, cls = "") => { const id = "e" + k++; els.push(`<div id="${id}" class="clip camada ${cls}" data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="${10 + (k % 40)}">${html}</div>`); return "#" + id; };
const tw = (s) => js.push(s);
const entra = (sel, t, y = 24) => tw(`tl.fromTo("${sel}", { opacity: 0, y: ${y}, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "power3.out", immediateRender: false }, ${f(t)});`);
const sai = (sel, t) => tw(`tl.to("${sel}", { opacity: 0, y: -10, duration: 0.45, ease: "power2.in" }, ${f(t)});`);
const som = (n, t, v) => sons.push([n, t, v]);

for (const x of R.textos) {
  const { tipo, a, b } = x;
  if (tipo === "titulo") {
    const s = el(a, b, `<div class="fita"></div><div class="tit"><div class="s">${x.s}</div><i class="fio"></i><div class="m">${x.m}</div></div>`);
    tw(`tl.fromTo("${s} .fita", { opacity: 0 }, { opacity: 1, duration: 0.6, immediateRender: false }, ${f(a)});`);
    entra(`${s} .s`, a + 0.15, 30); tw(`tl.fromTo("${s} .fio", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.out", immediateRender: false }, ${f(a + 0.6)});`); entra(`${s} .m`, a + 0.8, 14);
    sai(`${s} .tit`, b - 0.5); tw(`tl.to("${s} .fita", { opacity: 0, duration: 0.5 }, ${f(b - 0.5)});`);
  } else if (tipo === "luz") {
    const s = el(a, a + 1.0, `<div class="rasgo"></div>${[[47, 20, 46], [52, 46, 30], [46, 72, 58], [55, 84, 26]].map(([l, t, z], i) => `<span class="brilho b${i}" style="left:${l}%;top:${t}%;font-size:${z}px">✦</span>`).join("")}`);
    tw(`tl.fromTo("${s} .rasgo", { xPercent: -900, opacity: 0 }, { xPercent: 900, opacity: 1, duration: 0.9, ease: "power2.inOut", immediateRender: false }, ${f(a)});`);
    tw(`tl.fromTo("${s} .brilho", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, stagger: 0.07, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false }, ${f(a + 0.25)});`);
  } else if (tipo === "tag") {
    const s = el(a, b, `<div class="tag2x">${x.html}</div>`); entra(`${s} .tag2x`, a, 12); sai(`${s} .tag2x`, b - 0.45);
  } else if (tipo === "local") {
    const s = el(a, b, `<div class="local"><svg class="est" viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z" fill="#F4D58D"/></svg><div><b>${x.nome}</b><span>${x.m}</span></div></div>`);
    tw(`tl.fromTo("${s} .est", { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.6, ease: "back.out(2)", immediateRender: false }, ${f(a)});`);
    entra(`${s} .local div`, a + 0.15, 12); sai(`${s} .local`, b - 0.45);
  } else if (tipo === "lugar") {
    // nome do lugar: entra rápido com brilho de estrela, letras douradas subindo uma a uma, e sai subindo em brilho
    const letras = [...x.nome].map((c) => c === "|" ? "<br>" : `<span class="lt">${c === " " ? "&nbsp;" : c}</span>`).join("");
    const s = el(a, b, `<div class="lugar"${x.top ? ` style="top:${x.top}% !important"` : ""}><div class="halo"></div><svg class="est2" viewBox="0 0 24 24"><path d="M12 0l2.2 9.8L24 12l-9.8 2.2L12 24l-2.2-9.8L0 12l9.8-2.2z" fill="#FFE9A8"/></svg><div class="nm"${x.tam ? ` style="font-size:${x.tam}px"` : ""}>${letras}</div><i class="fio2"></i>${x.m ? `<div class="uf">${x.m}</div>` : ""}${[[-330,-60],[300,-90],[-250,70],[340,50],[0,-150]].map(([l,t],i)=>`<span class="cint c${i}" style="margin-left:${l}px;margin-top:${t}px">✦</span>`).join("")}</div>`);
    tw(`tl.fromTo("${s} .halo", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out", immediateRender: false }, ${f(a)});`);
    tw(`tl.fromTo("${s} .est2", { scale: 0, rotation: -120, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.45, ease: "back.out(2.2)", immediateRender: false }, ${f(a)});`);
    tw(`tl.fromTo("${s} .lt", { opacity: 0, y: 40, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.035, ease: "power3.out", immediateRender: false }, ${f(a + 0.12)});`);
    tw(`tl.fromTo("${s} .fio2", { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "power3.out", immediateRender: false }, ${f(a + 0.45)});`);
    if (x.m) tw(`tl.fromTo("${s} .uf", { opacity: 0, y: 14, scaleX: 1.25 }, { opacity: 1, y: 0, scaleX: 1, duration: 0.7, ease: "power3.out", immediateRender: false }, ${f(a + 0.55)});`);
    tw(`tl.fromTo("${s} .cint", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, stagger: 0.08, yoyo: true, repeat: 1, ease: "power2.out", immediateRender: false }, ${f(a + 0.3)});`);
    tw(`tl.to("${s} .est2", { rotation: 90, duration: ${f(b - a - 0.6)}, ease: "none" }, ${f(a + 0.45)});`);
    tw(`tl.to("${s} .lt", { opacity: 0, y: -30, filter: "blur(6px)", duration: 0.4, stagger: 0.025, ease: "power2.in" }, ${f(b - 0.75)});`);
    tw(`tl.to("${s} .est2, ${s} .fio2, ${s} .uf", { opacity: 0, y: -20, duration: 0.4, ease: "power2.in" }, ${f(b - 0.55)});`);
    tw(`tl.to("${s} .halo", { opacity: 0, duration: 0.5 }, ${f(b - 0.5)});`);
  } else if (tipo === "velo") {
    const s = el(a, b, `<div class="velo"></div>`);
    tw(`tl.fromTo("${s} .velo", { backgroundPositionX: "0px" }, { backgroundPositionX: "-${Math.round((b - a) * 900)}px", duration: ${f(b - a)}, ease: "none", immediateRender: false }, ${f(a)});`);
  } else if (tipo === "carta") {
    const s = el(a, b, `<div class="carta"><div class="sel">★</div><small>${x.t}</small><p>${x.p}</p></div>`);
    tw(`tl.fromTo("${s} .carta", { opacity: 0, y: 60, rotation: 9 }, { opacity: 1, y: 0, rotation: 3, duration: 0.8, ease: "back.out(1.4)", immediateRender: false }, ${f(a)});`);
    tw(`tl.fromTo("${s} .sel", { scale: 0 }, { scale: 1, duration: 0.45, ease: "back.out(2.5)", immediateRender: false }, ${f(a + 0.55)});`);
    tw(`tl.to("${s} .carta", { y: -8, duration: ${f((b - a - 1.4) / 2)}, yoyo: true, repeat: 1, ease: "sine.inOut" }, ${f(a + 0.8)});`);
    tw(`tl.to("${s} .carta", { opacity: 0, y: 30, duration: 0.45, ease: "power2.in" }, ${f(b - 0.45)});`);
  } else if (tipo === "leg") {
    const s = el(a, b, `<div class="leg">${x.html}</div>`);
    tw(`tl.fromTo("${s} .leg", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", immediateRender: false }, ${f(a)});`);
    tw(`tl.to("${s} .leg", { opacity: 0, duration: 0.2 }, ${f(b - 0.2)});`);
  } else if (tipo === "momento") {
    const s = el(a, b, `<div class="fita"></div><div class="momento"><div class="s">${x.s}</div><div class="m">${x.m}</div></div>`);
    tw(`tl.fromTo("${s} .fita", { opacity: 0 }, { opacity: 1, duration: 0.5, immediateRender: false }, ${f(a)});`);
    entra(`${s} .s`, a + 0.1, 24); entra(`${s} .m`, a + 0.5, 10);
    sai(`${s} .momento`, b - 0.45); tw(`tl.to("${s} .fita", { opacity: 0, duration: 0.45 }, ${f(b - 0.45)});`);
  }
}

// tela final
const CF = R.dur;
if (R.fimLongo) {
  // final animado: abertura em círculo com anel dourado, estrela com raios, "Feliz Natal" escrito com uma luz guiando, brilho correndo na letra, luzes desfocadas subindo
  const luzes = Array.from({ length: 16 }, (_, i) => { const x = (i * 137) % 100, y = 20 + ((i * 53) % 70), z = 10 + ((i * 29) % 34); return `<i class="bk" style="left:${x}%;top:${y}%;width:${z}px;height:${z}px"></i>`; }).join("");
  const sub = [...R.fim.m].map((c) => `<span class="ch">${c === " " ? "&nbsp;" : c}</span>`).join("");
  els.push(`<div id="fim" class="clip camada" data-start="${f(CF)}" data-duration="${f(FIM - CF)}" data-track-index="60"><div class="anel"></div><div class="fimcena"><div class="fimbg"></div><div class="raios"></div>${luzes}<svg class="estf" viewBox="0 0 24 24"><path d="M12 0l2.2 9.8L24 12l-9.8 2.2L12 24l-2.2-9.8L0 12l9.8-2.2z" fill="#FFE3A0"/></svg><div class="fimbox"><div class="fs">${R.fim.s}</div><i class="pena"></i><i class="fio2f"></i><div class="fm">${sub}</div>${R.fim.logo ? `<img class="logo" src="${R.fim.logo}">` : ""}</div></div></div>`);
  const D = FIM - CF;
  if (R.fim.logo) tw(`tl.fromTo("#fim .logo", { opacity: 0, y: 30, scale: 0.92, filter: "blur(8px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.9, ease: "power3.out", immediateRender: true }, ${f(CF + 3.3)});`);
  tw(`tl.fromTo("#fim .fimcena", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 1.0, ease: "power3.inOut", immediateRender: true }, ${f(CF)});`);
  tw(`tl.fromTo("#fim .anel", { scale: 0.05, opacity: 1 }, { scale: 1.6, opacity: 0, duration: 1.2, ease: "power3.out", immediateRender: true }, ${f(CF + 0.05)});`);
  tw(`tl.fromTo("#fim .fimcena", { scale: 1.12 }, { scale: 1, duration: ${f(D)}, ease: "power2.out", immediateRender: true }, ${f(CF)});`);
  tw(`tl.fromTo("#fim .raios", { opacity: 0, rotation: 0 }, { opacity: 0.55, rotation: 40, duration: ${f(D)}, ease: "none", immediateRender: true }, ${f(CF + 0.4)});`);
  tw(`tl.fromTo("#fim .estf", { scale: 0, rotation: -180, y: -60, opacity: 0 }, { scale: 1, rotation: 0, y: 0, opacity: 1, duration: 0.9, ease: "back.out(1.8)", immediateRender: true }, ${f(CF + 0.5)});`);
  tw(`tl.to("#fim .estf", { rotation: 45, duration: ${f(D - 1.4)}, ease: "none" }, ${f(CF + 1.4)});`);
  tw(`tl.fromTo("#fim .bk", { opacity: 0, y: 60 }, { opacity: 0.8, y: -120, duration: ${f(D - 0.3)}, stagger: { each: 0.06, from: "random" }, ease: "sine.out", immediateRender: true }, ${f(CF + 0.3)});`);
  tw(`tl.fromTo("#fim .fs", { clipPath: "inset(-30% 100% -30% -5%)" }, { clipPath: "inset(-30% -5% -30% -5%)", duration: 1.7, ease: "power2.inOut", immediateRender: true }, ${f(CF + 0.9)});`);
  tw(`tl.fromTo("#fim .pena", { x: -470, opacity: 0 }, { x: 470, opacity: 1, duration: 1.7, ease: "power2.inOut", immediateRender: true }, ${f(CF + 0.9)});`);
  tw(`tl.to("#fim .pena", { opacity: 0, scale: 2.5, duration: 0.4, ease: "power2.out" }, ${f(CF + 2.6)});`);
  tw(`tl.fromTo("#fim .fs", { backgroundPosition: "160% 0" }, { backgroundPosition: "-60% 0", duration: 1.4, ease: "power1.inOut", immediateRender: true }, ${f(CF + 2.7)});`);
  tw(`tl.fromTo("#fim .fs", { y: 18 }, { y: 0, duration: 2.0, ease: "power3.out", immediateRender: true }, ${f(CF + 0.9)});`);
  tw(`tl.fromTo("#fim .fio2f", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.out", immediateRender: true }, ${f(CF + 2.4)});`);
  tw(`tl.fromTo("#fim .ch", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.03, ease: "power3.out", immediateRender: true }, ${f(CF + 2.6)});`);
} else {
els.push(`<div id="fim" class="clip camada" data-start="${f(CF)}" data-duration="${f(FIM - CF)}" data-track-index="60"><div class="fimbg"></div><div class="tit fimtit"><div class="s">${R.fim.s}</div><i class="fio"></i><div class="m">${R.fim.m}</div></div></div>`);
tw(`tl.fromTo("#fim .fimbg", { opacity: 0 }, { opacity: 1, duration: 0.6, immediateRender: false }, ${f(CF)});`);
entra("#fim .s", CF + 0.35, 30); tw(`tl.fromTo("#fim .fio", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.out", immediateRender: false }, ${f(CF + 0.8)});`); entra("#fim .m", CF + 1.0, 14);
tw(`tl.fromTo("#fim .s", { scale: 1 }, { scale: 1.04, duration: ${f(FIM - CF - 1)}, ease: "sine.inOut", immediateRender: false }, ${f(CF + 1)});`);
}

// neve leve: poucos flocos, caindo devagar (deterministico)
let semente = 11; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const flocos = [];
for (let i = 0; i < (R.flocos || 38); i++) { const z = rnd(); const d = 2 + z * z * 5; flocos.push({ x: rnd() * W, y: rnd() * H, d, o: 0.25 + rnd() * 0.4, v: 35 + z * 55, dx: (rnd() - 0.5) * 30 }); }
const neve = flocos.map((p, i) => `<i id="n${i}" style="left:${p.x.toFixed(0)}px;top:0;width:${p.d.toFixed(1)}px;height:${p.d.toFixed(1)}px;opacity:${p.o.toFixed(2)}"></i>`).join("");
flocos.forEach((p, i) => tw(`tl.fromTo("#n${i}", { y: ${p.y.toFixed(0)}, x: 0 }, { y: ${(p.y + p.v * FIM).toFixed(0)}, x: ${(p.dx * FIM / 10).toFixed(0)}, duration: ${f(FIM)}, ease: "none", immediateRender: false, modifiers: { y: (v) => ((parseFloat(v) % ${H + 40}) - 20) + "px", x: (v) => (Math.sin(parseFloat(v) / 40) * 18) + "px" } }, 0);`));

// zoom lento na base, para dar vida
const zooms = (R.zooms || []).map(([a, b, s0, s1]) => `tl.fromTo("#base", { scale: ${s0} }, { scale: ${s1}, duration: ${f(b - a)}, ease: "none", immediateRender: false }, ${f(a)});`).join("\n      ");

for (const [n, t, v] of R.sons || []) som(n, t, v);
const audios = sons.map(([n, t, v], i) => `<audio id="s${i}" class="clip" src="assets/sfx/${n}.mp3" data-start="${f(t)}" data-duration="${f(Math.min(3, FIM - t))}" data-track-index="${70 + i}" data-volume="${v}"></audio>`);

const html = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500;1,700&family=Great+Vibes&family=Montserrat:wght@500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #000; }
      #main { position: relative; width: 100%; height: 100%; overflow: hidden; }
      #base { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transform-origin: 50% 45%; }
      .camada { position: absolute; inset: 0; }
      #quente { position: absolute; inset: 0; z-index: 3; background: linear-gradient(180deg, rgba(255,170,80,.10), rgba(120,20,10,.12)); mix-blend-mode: soft-light; }
      ${R.corOriginal ? "#quente { display: none; }" : ""}
      ${R.semVinheta ? "#vin, .fita { display: none !important; } .momento .s, .tit .s { text-shadow: 0 2px 4px rgba(0,0,0,.85), 0 4px 26px rgba(0,0,0,.85) !important; } .tit .m, .momento .m { text-shadow: 0 1px 3px rgba(0,0,0,.95), 0 2px 14px rgba(0,0,0,.9) !important; }" : ""}
      #vin { position: absolute; inset: 0; z-index: 4; background: radial-gradient(ellipse at 50% 45%, transparent 48%, rgba(30,6,4,.5) 100%); }
      #neve { position: absolute; inset: 0; z-index: 30; pointer-events: none; }
      #neve i { position: absolute; border-radius: 50%; background: #fff; }
      .fita { position: absolute; left: 0; right: 0; bottom: 0; height: 380px; background: linear-gradient(0deg, rgba(30,4,3,.82), rgba(30,4,3,.35) 55%, transparent); }
      .tit { position: absolute; left: 0; right: 0; bottom: 80px; text-align: center; color: #FFF6E6; }
      .tit .s { font-family: "Great Vibes"; font-size: 170px; line-height: .95; color: #F4D58D; text-shadow: 0 4px 24px rgba(0,0,0,.75), 0 0 40px rgba(244,213,141,.3); }
      .tit .m, .momento .m { font-family: "Montserrat"; font-weight: 700; font-size: 32px; letter-spacing: .45em; margin-top: 20px; color: #FFF6E6; text-shadow: 0 2px 12px rgba(0,0,0,.85); }
      .fio { display: block; width: 300px; height: 2px; margin: 22px auto 0; background: linear-gradient(90deg, transparent, #F4D58D, transparent); }
      .rasgo { position: absolute; top: -10%; bottom: -10%; left: 47%; width: 80px; transform: rotate(8deg); background: linear-gradient(90deg, transparent, rgba(255,236,180,.95), #fff, rgba(255,236,180,.95), transparent); filter: blur(6px); }
      .brilho { position: absolute; color: #FFE9A8; text-shadow: 0 0 18px #FFD36B; }
      .velo { position: absolute; inset: 0; background: repeating-linear-gradient(90deg, transparent 0 160px, rgba(255,240,210,.10) 160px 162px); mix-blend-mode: screen; }
      .tag2x { position: absolute; right: 90px; top: 80px; font-family: "Playfair Display"; font-style: italic; font-weight: 500; font-size: 52px; color: #FFF6E6; text-shadow: 0 3px 18px rgba(0,0,0,.8); }
      .tag2x b { font-style: italic; font-weight: 700; color: #F4D58D; }
      .local { position: absolute; left: 90px; bottom: 90px; display: flex; align-items: center; gap: 22px; color: #FFF6E6; }
      .local .est { width: 60px; height: 60px; filter: drop-shadow(0 2px 8px rgba(0,0,0,.6)); }
      .local b { display: block; font-family: "Playfair Display"; font-weight: 700; font-size: 60px; line-height: 1; text-shadow: 0 3px 16px rgba(0,0,0,.8); }
      .local span { display: block; font-family: "Montserrat"; font-weight: 700; font-size: 24px; letter-spacing: .35em; color: #F4D58D; margin-top: 10px; text-shadow: 0 2px 10px rgba(0,0,0,.8); }
      .leg { position: absolute; left: 160px; right: 160px; bottom: 110px; text-align: center; font-family: "Playfair Display"; font-style: italic; font-weight: 500; font-size: 58px; line-height: 1.2; color: #FFF6E6; text-shadow: 0 3px 22px rgba(0,0,0,.85), 0 1px 4px rgba(0,0,0,.6); }
      .lugar { position: absolute; left: 0; right: 0; top: 66%; transform: translateY(-50%); display: flex; flex-direction: column; align-items: center; }
      .lugar .halo { position: absolute; left: 50%; top: 50%; width: 1300px; height: 560px; margin: -280px 0 0 -650px; background: radial-gradient(ellipse at center, rgba(14,3,2,${R.lugarTop ? ".55" : ".82"}) 0%, rgba(14,3,2,${R.lugarTop ? ".32" : ".55"}) 42%, transparent 72%); }
      .lugar .est2 { position: relative; width: 54px; height: 54px; margin-bottom: 6px; filter: drop-shadow(0 0 14px #FFD36B); }
      .lugar .nm { position: relative; font-family: "Great Vibes"; font-size: 136px; line-height: 1.05; color: #F7DC97; white-space: nowrap; text-shadow: 0 2px 4px rgba(0,0,0,.9), 0 4px 26px rgba(0,0,0,.9), 0 0 40px rgba(244,213,141,.3); }
      .lugar .lt { display: inline-block; }
      .lugar .fio2 { position: relative; display: block; width: 380px; height: 2px; margin: 14px 0 18px; background: linear-gradient(90deg, transparent, #F4D58D, transparent); }
      .lugar .uf { position: relative; font-family: "Montserrat"; font-weight: 700; font-size: 30px; letter-spacing: .42em; color: #FFF6E6; text-shadow: 0 2px 12px rgba(0,0,0,.9); }
      .lugar .cint { position: absolute; left: 50%; top: 50%; color: #FFE9A8; font-size: 30px; text-shadow: 0 0 16px #FFD36B; }
      .leg em { font-style: italic; color: #F4D58D; font-weight: 700; }
      .carta { position: absolute; right: 110px; top: 110px; width: 480px; padding: 34px 38px; background: #FBF3E2; color: #5B1A12; border-radius: 6px; transform: rotate(3deg); box-shadow: 0 30px 60px rgba(0,0,0,.45); font-family: "Playfair Display"; }
      .carta .sel { position: absolute; right: -26px; top: -26px; width: 96px; height: 96px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #D9343A, #8E1116); box-shadow: 0 8px 18px rgba(0,0,0,.4); display: grid; place-items: center; color: #F4D58D; font-size: 44px; }
      .carta small { font-family: "Montserrat"; font-weight: 600; font-size: 18px; letter-spacing: .3em; color: #A4342A; }
      .carta p { font-style: italic; font-size: 36px; line-height: 1.25; margin-top: 14px; }
      .momento { position: absolute; left: 0; right: 0; bottom: 80px; text-align: center; }
      .momento .s { font-family: "Great Vibes"; font-size: 140px; line-height: 1; color: #F4D58D; text-shadow: 0 4px 24px rgba(0,0,0,.75); }
      .fimbg { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 40%, #7E1218 0%, #4A0A0D 60%, #2A0507 100%); }
      .fimcena { position: absolute; inset: 0; overflow: hidden; }
      .raios { position: absolute; left: 50%; top: 42%; width: 2600px; height: 2600px; margin: -1300px 0 0 -1300px; background: repeating-conic-gradient(from 0deg, rgba(255,214,140,.16) 0deg 4deg, transparent 4deg 16deg); -webkit-mask: radial-gradient(circle, #000 0%, transparent 55%); mask: radial-gradient(circle, #000 0%, transparent 55%); }
      .bk { position: absolute; border-radius: 50%; background: radial-gradient(circle, rgba(255,224,160,.9) 0%, rgba(255,200,120,.35) 45%, transparent 70%); filter: blur(2px); }
      .anel { position: absolute; left: 50%; top: 50%; width: 1600px; height: 1600px; margin: -800px 0 0 -800px; border-radius: 50%; border: 6px solid #F4D58D; box-shadow: 0 0 60px #F4D58D, inset 0 0 60px rgba(244,213,141,.6); }
      .estf { position: absolute; left: 50%; top: 34%; width: 90px; height: 90px; margin: -45px 0 0 -45px; filter: drop-shadow(0 0 22px #FFD36B) drop-shadow(0 0 50px rgba(255,200,100,.6)); }
      .fimbox { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; align-items: center; }
      .fs { font-family: "Great Vibes"; font-size: 205px; line-height: 1.1; padding: 0 40px; white-space: nowrap; color: transparent; background: linear-gradient(100deg, #E9C277 0%, #F7DC97 40%, #FFF8E2 50%, #F7DC97 60%, #E9C277 100%); background-size: 250% 100%; background-position: 160% 0; -webkit-background-clip: text; background-clip: text; filter: drop-shadow(0 4px 18px rgba(0,0,0,.55)) drop-shadow(0 0 30px rgba(244,213,141,.35)); }
      .pena { position: absolute; left: 50%; top: 50%; width: 26px; height: 26px; margin: -60px 0 0 -13px; border-radius: 50%; background: radial-gradient(circle, #fff 0%, #FFE3A0 35%, rgba(255,200,100,0) 70%); box-shadow: 0 0 40px 14px rgba(255,214,140,.8); }
      .fio2f { display: block; width: 520px; height: 2px; margin: 18px 0 26px; background: linear-gradient(90deg, transparent, #F4D58D, transparent); }
      .fm { font-family: "Montserrat"; font-weight: 700; font-size: 30px; letter-spacing: .4em; color: #FFF6E6; text-shadow: 0 2px 10px rgba(0,0,0,.6); }
      .fm .ch { display: inline-block; }
      .fimbox .logo { width: 620px; margin-top: 90px; filter: drop-shadow(0 4px 16px rgba(0,0,0,.45)); }
      ${R.lugarTop ? `.lugar { top: ${R.lugarTop}% !important; }` : ""}
      .lugar .nm { text-align: center; }
      .fimtit { bottom: auto; top: 50%; transform: translateY(-55%); }
      .fimtit .s { font-size: 220px; }
      ${H > W ? `/* vertical 9:16: textos acima da área da interface do Reels/TikTok */
      .fita { height: 1000px; }
      .tit { bottom: 430px; } .tit .s { font-size: 150px; } .tit .m, .momento .m { font-size: 28px; letter-spacing: .38em; }
      .tag2x { left: 0; right: 0; top: 230px; text-align: center; font-size: 54px; }
      .local { left: 0; right: 0; bottom: 440px; justify-content: center; }
      .leg { left: 70px; right: 70px; bottom: 470px; font-size: 56px; text-shadow: 0 2px 6px rgba(0,0,0,.9), 0 4px 28px rgba(0,0,0,.9); }
      #vin { background: radial-gradient(ellipse at 50% 42%, transparent 50%, rgba(30,6,4,.45) 100%), linear-gradient(180deg, transparent 52%, rgba(12,3,2,.5) 78%, rgba(12,3,2,.35) 100%); }
      .carta { right: 60px; top: 200px; width: 430px; }
      .momento { bottom: 430px; } .momento .s { font-size: 130px; }
      .fimtit .s { font-size: 190px; }` : ""}
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="${f(FIM)}" data-width="${W}" data-height="${H}">
      <video id="base" class="clip" src="assets/base.mp4" data-start="0" data-duration="${f(R.fimLongo ? FIM : R.dur)}" data-track-index="0" data-has-audio="true"></video>
      <div id="quente"></div><div id="vin"></div>
      ${els.join("\n      ")}
      <div id="neve">${neve}</div>
      ${audios.join("\n      ")}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
      ${zooms}
      ${js.map((l) => /^tl\.fromTo\("#(e\d+|fim)[ "]/.test(l) ? l.replace("immediateRender: false", "immediateRender: true") : l).join("\n      ")}
      tl.set({}, {}, ${f(FIM)});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(P, "index.html"), html);
console.log("ok", P, "duração", FIM.toFixed(2), "textos", R.textos.length, "sons", sons.length);
