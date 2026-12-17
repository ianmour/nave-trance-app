import fs from 'fs'; import { decode, toLngLat } from './mvt.mjs';
const dir = 'tiles-up'; const segs = [];
function ler(z, filtro, bbox) {
  for (const x of fs.readdirSync(`${dir}/${z}`)) for (const f of fs.readdirSync(`${dir}/${z}/${x}`)) {
    const y = parseInt(f); const L = decode(fs.readFileSync(`${dir}/${z}/${x}/${f}`)); if (!L.roads) continue;
    for (const ft of L.roads.features) { if (ft.type !== 2 || !filtro(ft.props)) continue;
      for (const ln of ft.lines) { const c = ln.map(p => toLngLat(z, +x, y, ft.extent, p)).filter(p => !bbox || (p[0] >= bbox[0] && p[0] <= bbox[2] && p[1] >= bbox[1] && p[1] <= bbox[3])); if (c.length > 1) segs.push({ ref: ft.props.ref || '', kind: ft.props.kind_detail || ft.props.kind, c }); } }
  }
}
ler(12, p => /major_road|highway/.test(p.kind));
ler(14, p => /minor_road|major_road/.test(p.kind), [-39.06, -13.76, -38.97, -13.68]);
const R = 6371000, rad = Math.PI / 180;
const dist = (a, b) => { const dx = (b[0] - a[0]) * rad * Math.cos(a[1] * rad) * R, dy = (b[1] - a[1]) * rad * R; return Math.hypot(dx, dy); };
const nodes = [], adj = [], grid = new Map(); const G = 0.0005;
function node(p) { const gx = Math.round(p[0] / G), gy = Math.round(p[1] / G);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const n of grid.get((gx + i) + ',' + (gy + j)) || []) if (dist(nodes[n], p) < 25) return n;
  const id = nodes.length; nodes.push(p); adj.push([]); const k = gx + ',' + gy; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(id); return id; }
for (const s of segs) { let prev = node(s.c[0]); for (let i = 1; i < s.c.length; i++) { const n = node(s.c[i]); if (n !== prev) { const d = dist(nodes[prev], nodes[n]); adj[prev].push([n, d, s.ref]); adj[n].push([prev, d, s.ref]); } prev = n; } }
// emenda pontas soltas (cortes entre blocos do mapa) até 300 m
{ const pontas = nodes.map((_, i) => i).filter(i => adj[i].length === 1);
  for (const a of pontas) { let best = -1, bd = 400; for (let b = 0; b < nodes.length; b++) { if (b === a || adj[a].some(e => e[0] === b)) continue; const d = Math.abs(nodes[a][0]-nodes[b][0]) < .004 && Math.abs(nodes[a][1]-nodes[b][1]) < .004 ? dist(nodes[a], nodes[b]) : 1e9; if (d < bd && d > 0) { bd = d; best = b; } }
    if (best >= 0) { const ref = adj[a][0][2]; adj[a].push([best, bd, ref]); adj[best].push([a, bd, ref]); } } }
function perto(p, ref) { let best = -1, bd = 1e12; nodes.forEach((q, i) => { if (ref && !adj[i].some(e => e[2].includes(ref))) return; const d = dist(p, q); if (d < bd) { bd = d; best = i; } }); return best; }
function caminho(a, b, custo) { const D = new Float64Array(nodes.length).fill(Infinity), P = new Int32Array(nodes.length).fill(-1), feito = new Uint8Array(nodes.length); D[a] = 0;
  const heap = [[0, a]]; while (heap.length) { heap.sort((x, y) => y[0] - x[0]); const [d, u] = heap.pop(); if (feito[u]) continue; feito[u] = 1; if (u === b) break;
    for (const [v, w, ref] of adj[u]) { const nd = d + w * custo(ref, nodes[u]); if (nd < D[v]) { D[v] = nd; P[v] = u; heap.push([nd, v]); } } }
  if (!isFinite(D[b])) throw new Error('sem caminho'); const out = []; for (let u = b; u !== -1; u = P[u]) out.push(nodes[u]); return out.reverse(); }
function rota(pts, custo) { let all = []; for (let i = 0; i < pts.length - 1; i++) { const c = caminho(pts[i], pts[i + 1], custo); all = all.concat(i ? c.slice(1) : c); } return all; }
function km(c) { let s = 0; for (let i = 1; i < c.length; i++) s += dist(c[i - 1], c[i]); return Math.round(s / 1000); }
{ const a = perto([-39.12167,-13.67288]), b = perto([-39.12156,-13.66946]); const d = dist(nodes[a], nodes[b]); adj[a].push([b,d,'BA-250']); adj[b].push([a,d,'BA-250']); }
const semTerra = (r, p) => (r.includes("BA-250") && p[0] < -39.13) ? 50 : 1;
const UP = [-38.9964, -13.7345];
// entroncamento: ponto da BR-101 mais perto do começo oeste da BA-542
const ba542 = segs.filter(s => s.ref.includes('BA-542')).flatMap(s => s.c); const oeste = ba542.reduce((a, b) => (b[0] < a[0] ? b : a));
const entr = perto(oeste, 'BR-101');
const trav = perto([-39.3316, -14.1491], 'BR-101');
const vale = perto([-39.0694, -13.3724],'BA-001'), itub = perto([-39.1481, -13.7361],'BA-001'), cama = perto([-39.1061, -13.9438],'BA-001'), up = perto(UP), gandu = perto([-39.4845, -13.7448],'BA-250'), pirai = perto([-39.3743, -13.7613],'BA-250');
const T=(n,f)=>{try{const r=f();console.log(n,"ok",km(r));return r}catch(e){console.log(n,"FALHOU");return []}};
const norte = T("n",()=>rota([entr, vale, up],semTerra)); const sul = T("s",()=>rota([trav, cama, up],semTerra)); const atalho = T("a",()=>rota([gandu, pirai, itub],(r,p)=>r.includes("BA-250")?1:3));
// trevo de Pratigi: último ponto da rota norte que ainda está na BA-001 (onde sai para a praia)
console.log('entr', nodes[entr], 'trav', nodes[trav], 'km norte', km(norte), 'sul', km(sul), 'atalho', km(atalho), 'up', nodes[up]);
const simpl = c => c.filter((p, i) => i === 0 || i === c.length - 1 || i % 2 === 0);
fs.writeFileSync('rotas.json', JSON.stringify({ norte: simpl(norte), sul: simpl(sul), atalho: simpl(atalho), entroncamento: nodes[entr], travessao: nodes[trav] }));
function comp(s) { const seen = new Set([s]), st = [s]; while (st.length) { const u = st.pop(); for (const [v] of adj[u]) if (!seen.has(v)) { seen.add(v); st.push(v); } } return seen; }
const cv = comp(vale), ci = comp(itub);
console.log('comp sizes', cv.size, ci.size, 'up in ci?', comp(itub).has(up));
let best = [1e12]; for (const a of cv) { if (nodes[a][1] > -13.4 || nodes[a][1] < -13.8) continue; for (const b of ci) { const d = dist(nodes[a], nodes[b]); if (d < best[0]) best = [d, nodes[a], nodes[b]]; } }
console.log('gap', best);
{ const cu = comp(up); let b2 = [1e12]; for (const a of cu) for (const b of ci) { const d = dist(nodes[a], nodes[b]); if (d < b2[0]) b2 = [d, nodes[a], nodes[b]]; } console.log('UPgap', cu.size, JSON.stringify(b2)); }
