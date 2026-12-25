#!/usr/bin/env node
// Provas de estilo (fotos) para o Keylle: 4 estilos × 3 momentos do vídeo, cada estilo numa prancha.
// Uso: node estilos-keylle-provas.mjs <pasta com f2.jpg f17.jpg f66.jpg f73.jpg f85.jpg> <pasta de saída>
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const [IN, OUT, SO] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const img = (n) => "data:image/jpeg;base64," + fs.readFileSync(path.join(IN, `f${n}.jpg`)).toString("base64");
const AZ = "#3D7BFF";
const FONTES = `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Inter+Tight:wght@300;400;600;800&family=Fraunces:opsz,wght@9..144,500;9..144,700;9..144,900&family=Anton&family=JetBrains+Mono:wght@400;600&family=Instrument+Serif:ital@1&family=Poppins:wght@400;500;600;800&display=swap" rel="stylesheet">`;

// cada tela: 1080x1920
const tela = (fundo, dentro, extraFundo = "") => `<div class="tela"><div class="foto" style="background-image:url(${fundo});${extraFundo}"></div>${dentro}</div>`;

const ESTILOS = [
  {
    id: "1-editorial", nome: "1 · Editorial de jornal",
    desc: "Títulos em letra de jornal (serifada, firme), legenda limpa, recortes de manchete. Sério e elegante, com cara de matéria.",
    css: `.leg{position:absolute;left:0;right:0;top:1230px;text-align:center;font:500 58px Inter;letter-spacing:-.02em;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.6)}
      .leg b{font:700 70px Fraunces;letter-spacing:-.01em}
      .lt{position:absolute;left:70px;top:1500px;color:#fff;font:600 30px Inter;letter-spacing:.18em;text-transform:uppercase;text-shadow:0 2px 12px rgba(0,0,0,.5)}
      .lt:before{content:"";display:block;width:90px;height:4px;background:#fff;margin-bottom:18px}
      .lt span{display:block;font:500 26px Inter;letter-spacing:.06em;text-transform:none;opacity:.85;margin-top:8px}
      .rec{position:absolute;left:90px;right:90px;top:1080px;background:#F4F0E8;color:#151515;padding:44px 50px 50px;transform:rotate(-2deg);box-shadow:0 30px 70px rgba(0,0,0,.45)}
      .rec .k{font:600 24px Inter;letter-spacing:.2em;text-transform:uppercase;color:#8a1c1c;border-bottom:2px solid #151515;padding-bottom:14px}
      .rec h1{font:900 76px/1.02 Fraunces;letter-spacing:-.02em;margin:22px 0 18px}
      .rec .n{display:flex;align-items:baseline;gap:24px;font:700 56px Fraunces;border-top:1px solid #999;padding-top:16px}
      .rec .n s{opacity:.45}.rec .n b{font-size:110px;color:${AZ}}
      .rec .f{font:500 22px Inter;opacity:.6;margin-top:10px}
      .big{position:absolute;left:0;right:0;top:150px;text-align:center;color:#fff;font:900 170px/0.92 Fraunces;letter-spacing:-.03em;text-shadow:0 10px 40px rgba(0,0,0,.4)}
      .big i{font-style:normal;display:block;font:500 40px Inter;letter-spacing:.2em;text-transform:uppercase;margin-top:28px}`,
    telas: [
      ["Ele falando", tela(img(2), `<div class="leg">fazer um ajuste <b>fiscal</b></div><div class="lt">Keylle Lima<span>gestão e liderança</span></div>`)],
      ["Dado / notícia", tela(img(17), `<div class="rec"><div class="k">Congresso Nacional</div><h1>Retenção do Sistema S dobra</h1><div class="n"><s>3,5%</s><span>→</span><b>7%</b></div><div class="f">contribuições pagas pelos próprios empresários</div></div>`, "filter:brightness(.85)")],
      ["Frase forte", tela(img(73), `<div class="big">Será<br>mesmo?<i>o setor produtivo</i></div>`, "filter:brightness(.8)")],
    ],
  },
  {
    id: "2-cinema", nome: "2 · Documentário de cinema",
    desc: "Imagem com cor de cinema e bordas escuras, títulos grandes em letra condensada, capítulos numerados. Clima de documentário sobre economia.",
    css: `.foto{filter:contrast(1.12) saturate(.9) sepia(.12)}
      .vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,transparent 45%,rgba(0,0,0,.6) 100%)}
      .cap{position:absolute;left:70px;top:90px;color:#fff;font:400 28px Inter;letter-spacing:.35em;text-transform:uppercase;opacity:.9}
      .cap b{font-weight:700;margin-right:20px}
      .leg{position:absolute;left:0;right:0;top:1300px;text-align:center;font:500 50px Inter;letter-spacing:-.01em;color:#fff;text-shadow:0 2px 16px rgba(0,0,0,.7)}
      .leg b{font-weight:800}
      .tc{position:absolute;inset:0;background:rgba(5,7,12,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff}
      .tc .s{font:400 30px Inter;letter-spacing:.4em;text-transform:uppercase;opacity:.75}
      .tc .a{font:400 230px Anton;line-height:1;margin-top:40px;position:relative;opacity:.5}
      .tc .a:after{content:"";position:absolute;left:-10px;right:-10px;top:52%;height:8px;background:#E5484D;transform:rotate(-6deg)}
      .tc .b{font:400 460px Anton;line-height:.9;color:${AZ}}
      .tc .c{font:500 34px Inter;letter-spacing:.3em;text-transform:uppercase}
      .big{position:absolute;left:0;right:0;top:130px;text-align:center;color:#fff;font:400 250px/.88 Anton;text-transform:uppercase;letter-spacing:.01em;text-shadow:0 10px 50px rgba(0,0,0,.5)}`,
    telas: [
      ["Ele falando", tela(img(2), `<div class="vig"></div><div class="cap"><b>01</b>O ajuste</div><div class="leg">buscar recursos de <b>quem produz</b></div>`)],
      ["Dado / notícia", tela(img(17), `<div class="vig"></div><div class="tc"><div class="s">Sistema S · retenção</div><div class="a">3,5%</div><div class="b">7%</div><div class="c">o dobro</div></div>`, "filter:blur(6px) brightness(.8)")],
      ["Frase forte", tela(img(73), `<div class="vig"></div><div class="big">Será<br>mesmo?</div><div class="leg">será <b>mesmo?</b></div>`, "filter:contrast(1.12) saturate(.9) sepia(.12) brightness(.85)")],
    ],
  },
  {
    id: "3-infografico", nome: "3 · Infográfico de economia",
    desc: "Gráficos de linha fina desenhados por cima da imagem, números grandes, etiquetas pequenas. Parece análise de canal de economia.",
    css: `.leg{position:absolute;left:0;right:0;top:1260px;text-align:center;font:400 56px 'Inter Tight';letter-spacing:-.02em;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.6)}
      .leg b{font-weight:600;border-bottom:6px solid ${AZ};padding-bottom:2px}
      .tag{position:absolute;left:70px;top:90px;font:600 26px 'JetBrains Mono';color:#fff;letter-spacing:.08em;display:flex;align-items:center;gap:16px;text-shadow:0 1px 8px rgba(0,0,0,.5)}
      .tag:before{content:"";width:14px;height:14px;background:${AZ};border-radius:50%}
      .reg{position:absolute;left:70px;right:70px;top:150px;height:2px;background:rgba(255,255,255,.55)}
      .sombra{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,10,20,.78) 0%,rgba(6,10,20,.55) 45%,rgba(6,10,20,.1) 70%)}
      .g{position:absolute;left:70px;top:230px;width:940px;height:620px;color:#fff;font:400 26px 'JetBrains Mono'}
      .g .x{font:800 200px/1 'Inter Tight';letter-spacing:-.05em;position:absolute;right:0;top:-30px;color:${AZ}}
      .g .x small{display:block;font:400 26px 'JetBrains Mono';color:#fff;letter-spacing:.06em;text-align:right;margin-top:6px}
      .bars{position:absolute;left:70px;right:70px;top:300px;color:#fff;font:400 28px 'JetBrains Mono'}
      .bars .l{margin:0 0 50px}.bars .t{display:flex;justify-content:space-between;margin-bottom:14px}
      .bars .tr{height:10px;background:rgba(255,255,255,.18)}.bars .tr i{display:block;height:100%}
      .bars .q{font:800 120px/1 'Inter Tight';letter-spacing:-.04em;margin-bottom:40px}`,
    telas: [
      ["Ele falando", tela(img(2), `<div class="tag">SISTEMA S · AJUSTE FISCAL</div><div class="reg"></div><div class="leg">recursos de <b>quem produz</b></div>`)],
      ["Dado / notícia", tela(img(17), `<div class="sombra"></div><div class="tag">RETENÇÃO · % DA ARRECADAÇÃO</div><div class="reg"></div>
        <svg class="g" viewBox="0 0 940 620"><g stroke="rgba(255,255,255,.18)" stroke-width="2"><line x1="0" y1="520" x2="940" y2="520"/><line x1="0" y1="350" x2="940" y2="350"/><line x1="0" y1="180" x2="940" y2="180"/></g>
        <text x="0" y="510" fill="#fff" opacity=".7" font-family="JetBrains Mono" font-size="26">0%</text><text x="0" y="340" fill="#fff" opacity=".7" font-family="JetBrains Mono" font-size="26">3,5%</text><text x="0" y="170" fill="#fff" opacity=".7" font-family="JetBrains Mono" font-size="26">7%</text>
        <polyline points="120,350 420,350 560,180 900,180" fill="none" stroke="${AZ}" stroke-width="7" stroke-linejoin="round"/><circle cx="420" cy="350" r="12" fill="#fff"/><circle cx="560" cy="180" r="12" fill="${AZ}"/>
        <text x="150" y="400" fill="#fff" font-family="JetBrains Mono" font-size="26">antes</text><text x="590" y="230" fill="#fff" font-family="JetBrains Mono" font-size="26">agora</text></svg>
        <div class="g" style="pointer-events:none"><div class="x" style="top:430px">×2<small>A RETENÇÃO DOBROU</small></div></div>`, "")],
      ["Frase forte", tela(img(85), `<div class="sombra"></div><div class="tag">PRIORIDADES</div><div class="reg"></div>
        <div class="bars"><div class="q">Inversão</div><div class="l"><div class="t"><span>QUEM PRODUZ</span><span>↓</span></div><div class="tr"><i style="width:34%;background:#E5484D"></i></div></div><div class="l"><div class="t"><span>ESTADO</span><span>↑</span></div><div class="tr"><i style="width:92%;background:${AZ}"></i></div></div></div>
        <div class="leg">essa <b>inversão</b> de prioridades</div>`)],
    ],
  },
  {
    id: "4-painel", nome: "4 · Painel de telejornal",
    desc: "Ele numa janela, sobre fundo azul do Keylle; embaixo, a legenda grande e os dados. Parece programa de TV de análise, bem organizado.",
    css: `.tela{background:radial-gradient(circle at 30% 10%,#1C3F8F 0%,#0B1B44 55%,#071230 100%)}
      .foto{left:60px!important;right:60px!important;top:120px!important;height:1080px!important;inset:auto;border-radius:28px;box-shadow:0 30px 70px rgba(0,0,0,.4)}
      .nome{position:absolute;left:60px;top:1150px;display:flex;align-items:stretch;font:700 30px Inter;color:#fff;letter-spacing:.04em}
      .nome b{background:${AZ};padding:14px 24px}.nome span{background:#fff;color:#0B1B44;padding:14px 24px;font-weight:600}
      .leg{position:absolute;left:70px;right:70px;top:1300px;font:700 74px/1.12 Inter;letter-spacing:-.03em;color:#fff}
      .leg em{font-style:normal;color:#8DB3FF}
      .linha{position:absolute;left:70px;right:70px;top:1690px;height:2px;background:rgba(255,255,255,.25)}
      .rod{position:absolute;left:70px;top:1720px;font:500 26px Inter;letter-spacing:.2em;color:rgba(255,255,255,.6);text-transform:uppercase}
      .num{position:absolute;left:70px;right:70px;top:1290px;color:#fff;display:flex;align-items:baseline;gap:34px;font:800 150px Inter;letter-spacing:-.05em}
      .num s{opacity:.4;font-size:110px}.num b{color:#8DB3FF;font-size:220px}
      .numl{position:absolute;left:70px;top:1560px;font:500 38px Inter;color:#fff;opacity:.85}`,
    telas: [
      ["Ele falando", tela(img(2), `<div class="nome"><b>KEYLLE LIMA</b><span>gestão e liderança</span></div><div class="leg">por que fazer ajuste fiscal é tirar de <em>quem produz?</em></div><div class="linha"></div><div class="rod">Sistema S · ajuste fiscal</div>`)],
      ["Dado / notícia", tela(img(17), `<div class="nome"><b>SISTEMA S</b><span>retenção de recursos</span></div><div class="num"><s>3,5%</s><span style="font-size:90px;opacity:.7">→</span><b>7%</b></div><div class="numl">aprovado pelo Congresso Nacional</div><div class="linha"></div><div class="rod">Sistema S · ajuste fiscal</div>`)],
      ["Frase forte", tela(img(73), `<div class="nome"><b>KEYLLE LIMA</b><span>gestão e liderança</span></div><div class="leg" style="font-size:150px;line-height:1">Será <em>mesmo?</em></div><div class="linha"></div><div class="rod">Sistema S · ajuste fiscal</div>`)],
    ],
  },
  {
    id: "5-referencias", nome: "5 · No jeito das referências que você mandou",
    desc: "Cor de cinema quente, gradiente leve só no pé. Ele um pouco mais perto e mais alto; texto no peito, longe do rosto, misturando palavra pequena, palavra GIGANTE e itálico azul. Risco azul por cima da palavra, manchete de notícia e palavras soltas em volta da cabeça.",
    css: `.foto{filter:contrast(1.1) saturate(.88) sepia(.16) brightness(.97);transform:scale(1.12) translateY(-9%);transform-origin:50% 0}
      .vig{position:absolute;inset:0;background:radial-gradient(ellipse 85% 70% at 50% 35%,transparent 45%,rgba(12,7,3,.45) 100%),linear-gradient(180deg,transparent 62%,rgba(12,7,3,.38) 85%,rgba(12,7,3,.5))}
      .bl{position:absolute;left:0;right:0;text-align:center;color:#fff;font-family:Poppins;text-shadow:0 4px 30px rgba(0,0,0,.55),0 2px 8px rgba(0,0,0,.45)}
      .p{font:500 56px Poppins;opacity:.92}.g{font:800 190px/0.95 Poppins;letter-spacing:-.04em;text-transform:uppercase}
      .s{font:400 104px/1 'Instrument Serif';font-style:italic;color:#7FA8FF}
      .risco{position:relative;display:inline-block}.risco:after{content:"";position:absolute;left:-14px;right:-14px;top:52%;height:14px;background:${AZ};border-radius:2px;transform:rotate(-2deg);box-shadow:0 0 18px rgba(61,123,255,.6)}
      .card{position:absolute;left:110px;right:110px;top:1290px;background:#fff;color:#111;border-radius:26px;padding:30px 36px 26px;box-shadow:0 24px 60px rgba(0,0,0,.35);font:600 40px/1.25 Inter;text-align:center}
      .card .k{display:inline-block;font:700 18px Inter;letter-spacing:.12em;text-transform:uppercase;background:#E8F0FF;color:${AZ};padding:6px 12px;border-radius:6px;margin-bottom:14px}
      .card .f{font:400 20px Inter;color:#888;margin-top:12px}
      .leg{position:absolute;left:0;right:0;top:1560px;text-align:center;font:600 50px Poppins;color:#fff;text-shadow:0 2px 16px rgba(0,0,0,.7),0 1px 4px rgba(0,0,0,.5)}
      .fl{position:absolute;color:#fff;font:600 70px Poppins;text-transform:uppercase;letter-spacing:.02em;text-shadow:0 0 30px rgba(255,255,255,.35)}`,
    telas: [
      ["Ele falando", tela(img(2), `<div class="vig"></div><div class="bl" style="top:1300px"><div class="p">fazer um</div><div class="g">ajuste</div><div class="s">fiscal</div></div>`)],
      ["Dado / notícia", tela(img(17), `<div class="vig"></div><div class="card"><div class="k">Economia</div><div>Congresso aprova: retenção do Sistema S passa de 3,5% para 7%</div><div class="f">jornal · reprodução</div></div><div class="leg">dobrou,</div>`)],
      ["Frase forte", tela(img(73), `<div class="vig"></div><div class="fl" style="left:60px;top:560px;font-size:62px">Estado</div><div class="fl" style="right:60px;top:260px;font-size:48px;opacity:.75;filter:blur(2.5px)">Impostos</div><div class="fl" style="left:0;right:0;text-align:center;top:110px;font-size:42px;opacity:.55;filter:blur(4px)">Prioridades</div>
        <div class="bl" style="top:1290px"><div class="p">tirar de</div><div class="g" style="font-size:128px"><span class="risco">quem produz</span></div><div class="s">será mesmo?</div></div>`)],
    ],
  },
  {
    id: "6-minimalista", nome: "6 · Minimalista (3ª referência)",
    desc: "Cor mais fria e sóbria. Letra fina e pequena, quase sussurrada, que surge do desfoque. Números enormes e finos na parede, e cortes secos para tela branca ou preta com uma palavra só.",
    css: `.foto{filter:contrast(1.06) saturate(.62) sepia(.1) brightness(.9);transform:scale(1.06) translateY(-5%);transform-origin:50% 0}
      .vig{position:absolute;inset:0;background:radial-gradient(ellipse 90% 75% at 50% 35%,transparent 50%,rgba(0,0,0,.35) 100%)}
      .t{position:absolute;left:0;right:0;text-align:center;color:#fff;font-family:'Inter Tight';font-weight:300;letter-spacing:-.045em;text-shadow:0 2px 18px rgba(0,0,0,.35)}
      .t b{font-weight:400}
      .t .sub{display:block;font-size:42px;letter-spacing:-.02em;opacity:.85;margin-top:6px}
      .t .fade{opacity:.5;filter:blur(2px)}
      .num{position:absolute;color:#fff;font-family:'Inter Tight';font-weight:200;letter-spacing:-.06em;line-height:.9}
      .chapa{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'Inter Tight';font-weight:300;font-size:64px;letter-spacing:-.04em}`,
    telas: [
      ["Ele falando", tela(img(2), `<div class="vig"></div><div class="t" style="top:1240px;font-size:84px">ajuste fiscal<span class="sub">quase sempre <span class="fade">significa</span></span></div>`)],
      ["Dado / número", tela(img(17), `<div class="vig"></div><div class="num" style="left:0;right:0;text-align:center;top:110px;font-size:250px;opacity:.5">3,5%</div><div class="t" style="top:1200px;font-size:72px">passou para</div><div class="num" style="left:0;right:0;text-align:center;top:1290px;font-size:330px">7%</div>`)],
      ["Corte seco (tela branca)", `<div class="tela" style="background:#F4F3F0"><div class="chapa" style="color:#1a1a1a">de quem produz.</div></div>`],
    ],
  },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1900, height: 1260 }, deviceScaleFactor: 1 });
for (const e of ESTILOS.filter((x) => !SO || x.id.startsWith(SO))) {
  const html = `<!doctype html><html><head><meta charset="utf-8">${FONTES}<style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{width:1900px;height:1260px;background:#111;font-family:Inter;color:#fff;padding:40px 50px}
    h2{font:800 46px Inter;letter-spacing:-.02em}
    p.d{font:400 26px Inter;opacity:.75;margin:8px 0 26px;max-width:1700px}
    .linha3{display:flex;gap:40px}
    .cx{width:567px}.cx .r{font:600 24px Inter;opacity:.6;margin-bottom:10px;letter-spacing:.06em;text-transform:uppercase}
    .mold{width:567px;height:1008px;overflow:hidden;border-radius:18px;position:relative}
    .tela{width:1080px;height:1920px;position:relative;transform:scale(.525);transform-origin:0 0;overflow:hidden;background:#000}
    .foto{position:absolute;inset:0;background-size:cover;background-position:center}
    ${e.css}
  </style></head><body><h2>${e.nome}</h2><p class="d">${e.desc}</p><div class="linha3">${e.telas.map(([r, t]) => `<div class="cx"><div class="r">${r}</div><div class="mold">${t}</div></div>`).join("")}</div></body></html>`;
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `estilo-${e.id}.png`) });
  console.log("ok", e.id);
}
await browser.close();
