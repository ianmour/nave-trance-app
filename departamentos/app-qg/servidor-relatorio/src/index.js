// Servidor do relatório de uso do FestOff (Cloudflare Workers + Durable Object com SQLite).
// Recebe a contagem ANÔNIMA de cada celular (sem nome, telefone ou localização) e mostra o relatório.
// POST /u           → um celular manda o resumo dos dias dele
// GET  /relatorio?f=up19&k=CHAVE → página do relatório (só com a chave secreta)
// POST /pesquisa    → respostas do formulário pós-festival
// GET  /respostas?f=up19&k=CHAVE → respostas do formulário
import { DurableObject } from 'cloudflare:workers';
import { mandar, HOSTS_PUSH } from './push.js';
const CONTATO = 'https://ianmour.github.io/nave-trance-app/up/'; // quem manda as notificações (exigido pela Apple)
const LOTE = 40; // o plano grátis deixa ~50 envios por vez: manda em lotes

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const ok = (txt, st = 200, extra = {}) => new Response(txt, { status: st, headers: { ...CORS, ...extra } });
const limpo = (s, n = 40) => typeof s === 'string' && /^[\w.:\-]+$/.test(s) && s.length <= n;

export class Relatorio extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS uso (festival TEXT, aparelho TEXT, dia TEXT, dados TEXT, em INTEGER, PRIMARY KEY (festival, aparelho, dia))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS inscricoes (festival TEXT, endpoint TEXT, p256dh TEXT, auth TEXT, em INTEGER, PRIMARY KEY (festival, endpoint))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS fotos (festival TEXT, aparelho TEXT, id TEXT, t INTEGER, tag TEXT, palco TEXT, dj TEXT, mini BLOB, grande BLOB, em INTEGER, PRIMARY KEY (festival, aparelho, id))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS marcados (festival TEXT, aparelho TEXT, ids TEXT, em INTEGER, PRIMARY KEY (festival, aparelho))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS agendas (aparelho TEXT PRIMARY KEY, ics TEXT, em INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS pesquisa (festival TEXT, aparelho TEXT, dados TEXT, em INTEGER, PRIMARY KEY (festival, aparelho))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS envios (id INTEGER PRIMARY KEY AUTOINCREMENT, festival TEXT, payload TEXT, cursor INTEGER DEFAULT 0, total INTEGER, ok INTEGER DEFAULT 0, removidos INTEGER DEFAULT 0, falhas INTEGER DEFAULT 0, fim INTEGER, em INTEGER)`);
  }
  inscrever(f, s) { this.sql.exec(`INSERT OR REPLACE INTO inscricoes VALUES (?, ?, ?, ?, ?)`, f, s.endpoint, s.p256dh, s.auth, Date.now()); return this.sql.exec(`SELECT COUNT(*) AS n FROM inscricoes WHERE festival = ?`, f).one().n; }
  sair(f, endpoint) { this.sql.exec(`DELETE FROM inscricoes WHERE festival = ? AND endpoint = ?`, f, endpoint); }
  async novoEnvio(f, payload) {
    const total = this.sql.exec(`SELECT COUNT(*) AS n FROM inscricoes WHERE festival = ?`, f).one().n;
    const id = this.sql.exec(`INSERT INTO envios (festival, payload, total, em) VALUES (?, ?, ?, ?) RETURNING id`, f, payload, total, Date.now()).one().id;
    await this.ctx.storage.setAlarm(Date.now() + 100);
    return { id, total };
  }
  envio(id) { return this.sql.exec(`SELECT id, festival, total, ok, removidos, falhas, fim FROM envios WHERE id = ?`, id).toArray()[0] || null; }
  async alarm() {
    const e = this.sql.exec(`SELECT * FROM envios WHERE fim IS NULL ORDER BY id LIMIT 1`).toArray()[0]; if (!e) return;
    const lote = this.sql.exec(`SELECT rowid, endpoint, p256dh, auth FROM inscricoes WHERE festival = ? AND rowid > ? ORDER BY rowid LIMIT ?`, e.festival, e.cursor, LOTE).toArray();
    const jwk = JSON.parse(this.env.VAPID_JWK);
    let ok = 0, rem = 0, fal = 0, cur = e.cursor;
    await Promise.all(lote.map(async (s) => {
      try { const r = await mandar(s, e.payload, jwk, CONTATO);
        if (r.status === 404 || r.status === 410) { this.sql.exec(`DELETE FROM inscricoes WHERE festival = ? AND endpoint = ?`, e.festival, s.endpoint); rem++; }
        else if (r.ok) ok++; else fal++;
      } catch (x) { fal++; }
    }));
    for (const s of lote) cur = Math.max(cur, s.rowid);
    const acabou = lote.length < LOTE;
    this.sql.exec(`UPDATE envios SET cursor = ?, ok = ok + ?, removidos = removidos + ?, falhas = falhas + ?, fim = ? WHERE id = ?`, cur, ok, rem, fal, acabou ? Date.now() : null, e.id);
    const outro = this.sql.exec(`SELECT id FROM envios WHERE fim IS NULL LIMIT 1`).toArray()[0];
    if (outro) await this.ctx.storage.setAlarm(Date.now() + 500);
  }
  guardar(f, a, dias) {
    for (const [dia, d] of Object.entries(dias)) {
      this.sql.exec(`INSERT INTO uso (festival, aparelho, dia, dados, em) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT (festival, aparelho, dia) DO UPDATE SET dados = excluded.dados, em = excluded.em`, f, a, dia, JSON.stringify(d), Date.now());
    }
  }
  guardarAgenda(a, ics) { this.sql.exec(`INSERT OR REPLACE INTO agendas VALUES (?, ?, ?)`, a, ics, Date.now()); }
  agenda(a) { const r = this.sql.exec(`SELECT ics FROM agendas WHERE aparelho = ?`, a).toArray()[0]; return r ? r.ics : null; }
  guardarMarcados(f, a, ids) { this.sql.exec(`INSERT OR REPLACE INTO marcados VALUES (?, ?, ?, ?)`, f, a, JSON.stringify(ids), Date.now()); }
  marcados(f) { return this.sql.exec(`SELECT ids FROM marcados WHERE festival = ?`, f).toArray(); }
  guardarPesquisa(f, a, d) { this.sql.exec(`INSERT OR REPLACE INTO pesquisa VALUES (?, ?, ?, ?)`, f, a, JSON.stringify(d), Date.now()); }
  pesquisas(f) { return this.sql.exec(`SELECT aparelho, dados, em FROM pesquisa WHERE festival = ? ORDER BY em DESC`, f).toArray(); }
  // fotos do Meu rolê (só de quem autorizou no app)
  fotoGuardar(f, a, m, mini, grande) {
    const tot = this.sql.exec(`SELECT COUNT(*) AS n FROM fotos WHERE festival = ?`, f).one().n;
    const meu = this.sql.exec(`SELECT COUNT(*) AS n FROM fotos WHERE festival = ? AND aparelho = ?`, f, a).one().n;
    if (tot >= 15000 || meu >= 400) return 'cheio';
    this.sql.exec(`INSERT OR IGNORE INTO fotos VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, f, a, m.id, m.t, m.tag, m.palco, m.dj, mini, grande, Date.now());
    return 'ok';
  }
  fotoApagar(f, a, id) { this.sql.exec(`DELETE FROM fotos WHERE festival = ? AND aparelho = ? AND id = ?`, f, a, id); }
  fotoLista(f) { return this.sql.exec(`SELECT rowid AS n, aparelho, id, t, tag, palco, dj, em, length(grande) AS tam FROM fotos WHERE festival = ? ORDER BY t DESC`, f).toArray(); }
  fotoImg(f, n, mini) { const r = this.sql.exec(`SELECT ${mini ? 'mini' : 'grande'} AS b FROM fotos WHERE festival = ? AND rowid = ?`, f, n).toArray()[0]; return r ? r.b : null; }
  inscritos(f) { return this.sql.exec(`SELECT COUNT(*) AS n FROM inscricoes WHERE festival = ?`, f).one().n; }
  linhas(f) { return this.sql.exec(`SELECT aparelho, dia, dados FROM uso WHERE festival = ? ORDER BY dia`, f).toArray(); }
}

// aceita só números pequenos e chaves simples (nada de texto livre)
function validar(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
  const out = {};
  for (const [k, v] of Object.entries(d)) {
    if (!limpo(k, 30)) continue;
    if (typeof v === 'number' && isFinite(v) && v >= 0) out[k] = Math.min(Math.round(v), 1000);
    else if (v && typeof v === 'object' && !Array.isArray(v)) { const o = {}; for (const [k2, v2] of Object.entries(v)) if (limpo(k2, 40) && typeof v2 === 'number' && v2 > 0) o[k2] = Math.min(Math.round(v2), 1000); out[k] = o; }
  }
  return out;
}

function pagina(f, rows, inscritos, marc, chave, nResp) {
  const dias = {}, aparelhos = new Set(), soma = {};
  for (const r of rows) {
    const d = JSON.parse(r.dados); aparelhos.add(r.aparelho);
    const D = dias[r.dia] = dias[r.dia] || { pessoas: 0, aberturas: 0, abas: {}, bussola: 0, patroVisto: {}, patroUso: {}, avisos: 0 };
    D.pessoas++; D.aberturas += d.abriu || 0; if (d.bussola) D.bussola++; if (d.avisoLido) D.avisos++;
    for (const k of Object.keys(d.abas || {})) D.abas[k] = (D.abas[k] || 0) + 1;
    for (const k of Object.keys(d.patroVisto || {})) { D.patroVisto[k] = (D.patroVisto[k] || 0) + 1; }
    for (const k of Object.keys(d.patroUso || {})) { D.patroUso[k] = (D.patroUso[k] || 0) + 1; }
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NOMES = { inicio: 'Início', mapa: 'Mapa', prog: 'Meu dia', amigos: 'Amigos', gastos: 'Gastos', itens: 'Itens', videos: 'Vídeos' };
  const ld = Object.keys(dias).sort().reverse();
  const tot = (fn) => ld.reduce((a, k) => a + fn(dias[k]), 0);
  const linhasDia = ld.map((k) => { const D = dias[k];
    return `<tr><td>${esc(k.split('-').reverse().join('/'))}</td><td><b>${D.pessoas}</b></td><td>${D.aberturas}</td><td>${D.bussola}</td><td>${Object.entries(D.abas).sort((a, b) => b[1] - a[1]).map(([a, n]) => esc(NOMES[a] || a) + ' ' + n).join(' · ')}</td><td>${Object.keys(D.patroVisto).map((p) => esc(p) + ': viram ' + D.patroVisto[p] + ', usaram ' + (D.patroUso[p] || 0)).join('<br>') || '—'}</td></tr>`; }).join('');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Relatório FestOff · ${esc(f)}</title>
<style>body{font-family:system-ui,sans-serif;margin:0;background:#F4F3FA;color:#14112B}main{max-width:1000px;margin:0 auto;padding:24px 16px}h1{margin:0 0 4px}.sub{color:#6E6892;margin:0 0 20px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:20px}.c{background:#fff;border-radius:18px;padding:16px;box-shadow:0 8px 20px rgba(40,30,90,.06)}.c b{display:block;font-size:30px}.c span{color:#6E6892;font-size:13px}
.tab{overflow-x:auto;background:#fff;border-radius:18px;box-shadow:0 8px 20px rgba(40,30,90,.06)}table{border-collapse:collapse;width:100%;font-size:14px}th,td{padding:10px 12px;border-bottom:1px solid #EEE;text-align:left;vertical-align:top}th{color:#6E6892;font-weight:600}
.nota{color:#6E6892;font-size:13px;margin-top:16px;line-height:1.5}</style></head><body><main>
<h1>Relatório de uso · ${esc(f)}</h1><p class="sub">Contagem anônima: cada celular conta 1 vez por dia, sem nome, telefone ou localização.</p>
<div class="cards"><div class="c"><b>${aparelhos.size}</b><span>celulares diferentes no total</span></div><div class="c"><b>${tot((D) => D.aberturas)}</b><span>vezes que o app foi aberto</span></div><div class="c"><b>${inscritos}</b><span>celulares recebendo notificações</span></div><div class="c"><b>${tot((D) => D.bussola)}</b><span>pessoas-dia que usaram a bússola</span></div><div class="c"><b>${tot((D) => Object.values(D.patroUso).reduce((a, b) => a + b, 0))}</b><span>pessoas-dia que usaram o botão do patrocinador</span></div></div>
<div class="tab"><table><tr><th>Dia</th><th>Pessoas</th><th>Aberturas</th><th>Bússola</th><th>Abas usadas (pessoas)</th><th>Patrocinador</th></tr>${linhasDia || '<tr><td colspan="6">Nenhum dado ainda.</td></tr>'}</table></div>
${blocoMarcados(marc, esc)}
<h2 style="margin:26px 0 8px">Formulário pós-festival</h2><p class="sub" style="margin-bottom:8px">${nResp} resposta(s). <a href="/respostas?f=${encodeURIComponent(f)}&k=${encodeURIComponent(chave || '')}">Ver respostas</a></p>
<p class="nota">"Viram" = pessoas que abriram a tela com o botão do patrocinador. "Usaram" = pessoas que tocaram no botão (tocar várias vezes conta 1). Vendas de verdade vêm do sistema cashless do festival.</p></main></body></html>`;
}

// DJs mais marcados (cada celular conta 1 por DJ)
const PALCOS = { main: 'Main Floor', '303': '303', paralello: 'Paralello/Chill Out', tropik: 'Tropikalien', artboat: 'Art Boat', beach: 'Beach Club', circulou: 'Circulou' };
function nomeDJ(id) { const p = id.split('-'), pal = PALCOS[p[0]] ? p.shift() : ''; if (/^\d+$/.test(p[p.length - 1]) && p.length > 1) p.pop(); return { nome: p.join(' ').toUpperCase(), palco: PALCOS[pal] || '' }; }
function blocoMarcados(marc, esc) {
  const c = {}; let pessoas = 0;
  for (const r of marc) { let l; try { l = JSON.parse(r.ids); } catch (e) { continue; } if (l.length) pessoas++; for (const id of new Set(l)) c[id] = (c[id] || 0) + 1; }
  const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 60);
  return `<h2 style="margin:26px 0 8px">DJs mais marcados</h2><p class="sub" style="margin-bottom:8px">${pessoas} celular(es) com algum DJ marcado. Cada celular conta 1 vez por DJ.</p>
<div class="tab"><table><tr><th>#</th><th>DJ</th><th>Palco</th><th>Pessoas</th></tr>${top.map(([id, n], i) => { const d = nomeDJ(id); return `<tr><td>${i + 1}</td><td><b>${esc(d.nome)}</b></td><td>${esc(d.palco)}</td><td>${n}</td></tr>`; }).join('') || '<tr><td colspan="4">Nenhum dado ainda.</td></tr>'}</table></div>`;
}
function respostas(f, lista) {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const L = lista.map((r) => { try { return { ...JSON.parse(r.dados), em: r.em }; } catch (e) { return null; } }).filter(Boolean);
  const notas = L.filter((r) => r.nota), media = notas.length ? (notas.reduce((a, r) => a + r.nota, 0) / notas.length).toFixed(1) : '—';
  const USO = { mapa: 'Mapa', lineup: 'Line-up', alarme: 'Alarme', amigos: 'Amigos', gastos: 'Gastos', itens: 'Itens', guia: 'Guia', bussola: 'Bússola', fotos: 'Meu rolê' };
  const cu = {}; L.forEach((r) => (r.usou || []).forEach((k) => { cu[k] = (cu[k] || 0) + 1; }));
  const co = { sim: 0, talvez: 0, nao: 0 }; L.forEach((r) => { if (r.outro) co[r.outro]++; });
  const dist = [5, 4, 3, 2, 1].map((n) => `${n}★ ${notas.filter((r) => r.nota === n).length}`).join(' · ');
  const quando = (t) => new Date(t).toLocaleString('pt-BR', { timeZone: 'America/Bahia', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Respostas FestOff · ${esc(f)}</title>
<style>body{font-family:system-ui,sans-serif;margin:0;background:#F4F3FA;color:#14112B}main{max-width:900px;margin:0 auto;padding:24px 16px}.sub{color:#6E6892}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:16px 0}.c{background:#fff;border-radius:18px;padding:16px;box-shadow:0 8px 20px rgba(40,30,90,.06)}.c b{display:block;font-size:28px}.c span{color:#6E6892;font-size:13px}.r{background:#fff;border-radius:18px;padding:14px 16px;margin-bottom:10px;box-shadow:0 8px 20px rgba(40,30,90,.06);font-size:14px;line-height:1.5}.r small{color:#6E6892}</style></head><body><main>
<h1>Formulário pós-festival · ${esc(f)}</h1><p class="sub">${L.length} resposta(s). Contato só aparece quando a pessoa quis deixar.</p>
<div class="cards"><div class="c"><b>${media}</b><span>nota média do app (${dist})</span></div><div class="c"><b>${co.sim}</b><span>usariam em outro festival (talvez ${co.talvez}, não ${co.nao})</span></div><div class="c"><b>${Object.entries(cu).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => esc(USO[k] || k) + ' ' + n).join('<br>') || '—'}</b><span>o que mais usaram</span></div></div>
${L.map((r) => `<div class="r"><small>${quando(r.em)}${r.nota ? ' · ' + '★'.repeat(r.nota) : ''}${r.outro ? ' · outro festival: ' + ({ sim: 'sim', talvez: 'talvez', nao: 'não' }[r.outro]) : ''}${(r.usou || []).length ? ' · usou: ' + r.usou.map((k) => esc(USO[k] || k)).join(', ') : ''}</small>${r.faltou ? `<div><b>Faltou:</b> ${esc(r.faltou)}</div>` : ''}${r.comentario ? `<div><b>Comentário:</b> ${esc(r.comentario)}</div>` : ''}${r.contato ? `<div><b>Contato:</b> ${esc(r.contato)}</div>` : ''}</div>`).join('') || '<p>Nenhuma resposta ainda.</p>'}
</main></body></html>`;
}

function galeria(f, lista, k) {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dados = lista.map((r) => ({ n: r.n, t: r.t, tag: r.tag, palco: r.palco, dj: r.dj, a: r.aparelho.slice(-4) }));
  const pessoas = new Set(lista.map((r) => r.aparelho)).size, mb = Math.round(lista.reduce((a, r) => a + (r.tam || 0), 0) / 1e6);
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Fotos FestOff · ${esc(f)}</title>
<style>body{font-family:system-ui,sans-serif;margin:0;background:#F4F3FA;color:#14112B}main{max-width:1100px;margin:0 auto;padding:22px 16px 60px}h1{margin:0 0 4px}.sub{color:#6E6892;margin:0 0 16px}
.bar{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}button,.b{border:0;border-radius:99px;padding:10px 16px;font:600 14px system-ui;background:#fff;color:#14112B;box-shadow:0 4px 12px rgba(40,30,90,.08);cursor:pointer;text-decoration:none}button.on{background:#14112B;color:#fff}.laranja{background:#FF5E3A;color:#fff}
h2{font-size:17px;margin:22px 0 10px}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.g a{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;background:#E7E3F3}.g img{width:100%;height:100%;object-fit:cover;display:block}
.g i{position:absolute;left:6px;bottom:6px;right:6px;font:700 10.5px system-ui;font-style:normal;color:#fff;background:rgba(20,17,43,.6);padding:3px 8px;border-radius:99px;width:max-content;max-width:calc(100% - 12px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ver{position:fixed;inset:0;background:rgba(10,8,20,.94);display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;z-index:9}#ver img{max-width:100%;max-height:78vh;border-radius:12px}#ver p{color:#fff;margin:0;text-align:center}
#st{color:#6E6892;font-size:13px}</style></head><body><main>
<h1>Fotos do público · ${esc(f)}</h1><p class="sub">${lista.length} ${lista.length === 1 ? 'foto' : 'fotos'} de ${pessoas} ${pessoas === 1 ? 'celular' : 'celulares'}${mb ? ' (' + mb + ' MB)' : ''}. Só de quem autorizou o envio no app. No celular: toque na foto e segure para salvar.</p>
<div class="bar" id="dias"></div><div class="bar"><button class="laranja" id="zip">Baixar estas fotos (.zip)</button><span id="st"></span></div><div id="lista"></div>
<div id="ver"><img id="vimg" alt=""><p id="vtxt"></p><div class="bar"><a class="b" id="vbaixar" download>Baixar</a><button id="vfechar">Fechar</button></div></div></main>
<script>
const F=${JSON.stringify(f)},K=${JSON.stringify(k)},L=${JSON.stringify(dados).replace(/</g, '\\u003c')};
const TAG={barraca:'⛺ Barraca',carro:'🚗 Carro',encontro:'📍 Encontro'};
const u=(n,m)=>'/foto-img?f='+encodeURIComponent(F)+'&k='+encodeURIComponent(K)+'&n='+n+(m?'&m=1':'');
const dia=t=>{const d=new Date(t);return d.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit',timeZone:'America/Bahia'})};
const hora=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Bahia'});
const iso=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'America/Bahia'});
const rot=r=>hora(r.t)+(r.tag?' · '+TAG[r.tag]:'')+(r.palco?' · '+r.palco:'')+(r.dj?' · '+r.dj:'');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let filtro='';const dias=[...new Set(L.map(r=>iso(r.t)))];
function desenhar(){const vis=L.filter(r=>!filtro||iso(r.t)===filtro);
 document.getElementById('dias').innerHTML='<button data-d="" class="'+(filtro?'':'on')+'">Todas ('+L.length+')</button>'+dias.map(d=>{const n=L.filter(r=>iso(r.t)===d).length;return '<button data-d="'+d+'" class="'+(filtro===d?'on':'')+'">'+esc(dia(L.find(r=>iso(r.t)===d).t))+' ('+n+')</button>'}).join('');
 const g={};vis.forEach(r=>{(g[iso(r.t)]=g[iso(r.t)]||[]).push(r)});
 document.getElementById('lista').innerHTML=Object.keys(g).map(d=>'<h2>'+esc(dia(g[d][0].t))+'</h2><div class="g">'+g[d].map(r=>'<a href="#" data-n="'+r.n+'"><img loading="lazy" src="'+u(r.n,1)+'" alt=""><i>'+esc(rot(r))+'</i></a>').join('')+'</div>').join('')||'<p class="sub">Nenhuma foto ainda.</p>';}
document.addEventListener('click',e=>{const d=e.target.closest('[data-d]');if(d){filtro=d.dataset.d;desenhar();return}
 const a=e.target.closest('[data-n]');if(a){e.preventDefault();const r=L.find(x=>x.n==a.dataset.n);document.getElementById('vimg').src=u(r.n);document.getElementById('vtxt').textContent=dia(r.t)+' · '+rot(r);const b=document.getElementById('vbaixar');b.href=u(r.n);b.download='festoff-'+r.n+'.jpg';document.getElementById('ver').style.display='flex';return}
 if(e.target.id==='vfechar'||e.target.id==='ver')document.getElementById('ver').style.display='none';});
// .zip montado aqui mesmo no navegador (sem compressão: foto já é comprimida)
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}})();
document.getElementById('zip').onclick=async()=>{const vis=L.filter(r=>!filtro||iso(r.t)===filtro),st=document.getElementById('st'),partes=[],cent=[];let pos=0;
 for(let i=0;i<vis.length;i++){st.textContent='Baixando '+(i+1)+' de '+vis.length+'…';const r=vis[i];const b=new Uint8Array(await (await fetch(u(r.n))).arrayBuffer());
  const nome=new TextEncoder().encode(iso(r.t)+'/'+hora(r.t).replace(':','h')+'-'+r.n+'.jpg'),crc=CRC(b),h=new DataView(new ArrayBuffer(30));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(14,crc,true);h.setUint32(18,b.length,true);h.setUint32(22,b.length,true);h.setUint16(26,nome.length,true);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(16,crc,true);c.setUint32(20,b.length,true);c.setUint32(24,b.length,true);c.setUint16(28,nome.length,true);c.setUint32(42,pos,true);
  partes.push(h.buffer,nome,b);cent.push(c.buffer,nome);pos+=30+nome.length+b.length;}
 const tam=cent.reduce((a,x)=>a+x.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,vis.length,true);e.setUint16(10,vis.length,true);e.setUint32(12,tam,true);e.setUint32(16,pos,true);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([...partes,...cent,e.buffer],{type:'application/zip'}));a.download='festoff-fotos-'+(filtro||'todas')+'.zip';a.click();st.textContent='Pronto: '+vis.length+' fotos.';};
desenhar();
</script></body></html>`;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return ok(null, 204);
    // Agenda: o app manda o arquivo de agenda (já pronto) no link e o servidor devolve como arquivo de agenda.
    // No iPhone, abrir um link https de agenda mostra a tela "Adicionar" com mais garantia que o arquivo gerado no celular.
    if (req.method === 'GET' && url.pathname === '/agenda.ics') {
      let t = '';
      try { t = new TextDecoder().decode(Uint8Array.from(atob((url.searchParams.get('c') || '').replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0))); } catch (e) { return ok('codigo', 400); }
      if (t.length > 40000 || !t.startsWith('BEGIN:VCALENDAR') || !t.trimEnd().endsWith('END:VCALENDAR') || /<|>/.test(t)) return ok('agenda', 400);
      return new Response(t, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'inline; filename="festoff-djs.ics"', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
    }
    const relat = env.RELATORIO.get(env.RELATORIO.idFromName('festoff'));
    // Agenda assinada (iPhone): o app guarda aqui a lista de DJs do aparelho; o Calendário assina este endereço e se atualiza sozinho.
    if (req.method === 'POST' && url.pathname === '/agenda') {
      const txt = await req.text(); if (txt.length > 300000) return ok('grande demais', 413);
      let j; try { j = JSON.parse(txt); } catch (e) { return ok('json', 400); }
      if (!limpo(j.a, 40) || typeof j.ics !== 'string' || !j.ics.startsWith('BEGIN:VCALENDAR') || !j.ics.trimEnd().endsWith('END:VCALENDAR') || /<|>/.test(j.ics)) return ok('campos', 400);
      await relat.guardarAgenda(j.a, j.ics); return ok('ok');
    }
    const mAg = url.pathname.match(/^\/agenda\/([\w-]{1,40})\.ics$/);
    if (req.method === 'GET' && mAg) {
      const t = (await relat.agenda(mAg[1])) || 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//FestOff//DJs//PT\r\nX-WR-CALNAME:FestOff · meus DJs\r\nEND:VCALENDAR';
      return new Response(t, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
    }
    if (req.method === 'POST' && url.pathname === '/u') {
      const txt = await req.text(); if (txt.length > 20000) return ok('grande demais', 413);
      let j; try { j = JSON.parse(txt); } catch (e) { return ok('json', 400); }
      if (!limpo(j.f, 30) || !limpo(j.a, 40) || !j.dias || typeof j.dias !== 'object') return ok('campos', 400);
      const dias = {}; let n = 0;
      for (const [dia, d] of Object.entries(j.dias)) { if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || ++n > 40) continue; const v = validar(d); if (v) dias[dia] = v; }
      await relat.guardar(j.f, j.a, dias);
      if (Array.isArray(j.m)) await relat.guardarMarcados(j.f, j.a, j.m.filter((x) => limpo(x, 90)).slice(0, 400));
      return ok('ok');
    }
    if (req.method === 'POST' && url.pathname === '/pesquisa') {
      const txt = await req.text(); if (txt.length > 6000) return ok('grande demais', 413);
      let j; try { j = JSON.parse(txt); } catch (e) { return ok('json', 400); }
      if (!limpo(j.f, 30) || !limpo(j.a, 40) || !j.r || typeof j.r !== 'object') return ok('campos', 400);
      const r = j.r, t = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : '';
      const d = { nota: Number.isInteger(r.nota) && r.nota >= 1 && r.nota <= 5 ? r.nota : null,
        usou: Array.isArray(r.usou) ? r.usou.filter((x) => limpo(x, 20)).slice(0, 12) : [],
        outro: ['sim', 'talvez', 'nao'].includes(r.outro) ? r.outro : null,
        faltou: t(r.faltou, 800), comentario: t(r.comentario, 800), contato: t(r.contato, 120) };
      await relat.guardarPesquisa(j.f, j.a, d);
      return ok('ok');
    }
    // notificações: o celular se inscreve / sai
    if (req.method === 'POST' && (url.pathname === '/inscrever' || url.pathname === '/sair')) {
      let j; try { j = JSON.parse(await req.text()); } catch (e) { return ok('json', 400); }
      const s = j && j.sub, k = s && s.keys;
      if (!j || !limpo(j.f, 30) || !s || typeof s.endpoint !== 'string' || s.endpoint.length > 1000) return ok('campos', 400);
      let h; try { const u = new URL(s.endpoint); if (u.protocol !== 'https:') throw 0; h = u.hostname; } catch (e) { return ok('endpoint', 400); }
      if (!HOSTS_PUSH.test(h)) return ok('serviço de push desconhecido', 400);
      if (url.pathname === '/sair') { await relat.sair(j.f, s.endpoint); return ok('ok'); }
      if (!k || typeof k.p256dh !== 'string' || typeof k.auth !== 'string' || k.p256dh.length > 200 || k.auth.length > 100) return ok('chaves', 400);
      await relat.inscrever(j.f, { endpoint: s.endpoint, p256dh: k.p256dh, auth: k.auth });
      return ok('ok');
    }
    // mandar notificação para todos de um festival (só com a chave secreta)
    if (req.method === 'POST' && url.pathname === '/enviar') {
      if (!env.CHAVE || url.searchParams.get('k') !== env.CHAVE) return ok('Sem acesso', 403);
      let j; try { j = JSON.parse(await req.text()); } catch (e) { return ok('json', 400); }
      if (!j || !limpo(j.f, 30) || typeof j.titulo !== 'string' || !j.titulo) return ok('campos', 400);
      const payload = JSON.stringify({ titulo: j.titulo.slice(0, 120), texto: String(j.texto || '').slice(0, 400), url: String(j.url || '').slice(0, 300), f: j.f });
      return ok(JSON.stringify(await relat.novoEnvio(j.f, payload)), 200, { 'Content-Type': 'application/json' });
    }
    if (req.method === 'GET' && url.pathname === '/envio') {
      if (!env.CHAVE || url.searchParams.get('k') !== env.CHAVE) return ok('Sem acesso', 403);
      return ok(JSON.stringify(await relat.envio(+url.searchParams.get('id'))), 200, { 'Content-Type': 'application/json' });
    }
    // fotos do Meu rolê: o celular manda [4 bytes = tamanho da mini][mini jpg][grande jpg]
    if (req.method === 'POST' && (url.pathname === '/foto' || url.pathname === '/foto-apagar')) {
      const q = url.searchParams, f = q.get('f'), a = q.get('a'), id = q.get('id');
      if (!limpo(f, 30) || !limpo(a, 40) || !limpo(id, 40)) return ok('campos', 400);
      const fotos = env.RELATORIO.get(env.RELATORIO.idFromName('fotos-' + f));
      if (url.pathname === '/foto-apagar') { await fotos.fotoApagar(f, a, id); return ok('ok'); }
      const len = +req.headers.get('content-length') || 0; if (len > 1990000) return ok('grande demais', 413);
      const b = new Uint8Array(await req.arrayBuffer()); if (b.length < 10 || b.length > 1990000) return ok('tamanho', 400);
      const nm = new DataView(b.buffer).getUint32(0); if (nm < 3 || nm > b.length - 7) return ok('formato', 400);
      const mini = b.slice(4, 4 + nm), grande = b.slice(4 + nm);
      const jpg = (x) => x[0] === 0xFF && x[1] === 0xD8 && x[2] === 0xFF; if (!jpg(mini) || !jpg(grande)) return ok('não é foto', 400);
      const txt = (s, n) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f<>]/g, '').slice(0, n) : '');
      const t = +q.get('t'); const m = { id, t: isFinite(t) && t > 1.6e12 && t < Date.now() + 864e5 ? t : Date.now(), tag: ['barraca', 'carro', 'encontro'].includes(q.get('tag')) ? q.get('tag') : '', palco: txt(q.get('palco'), 60), dj: txt(q.get('dj'), 80) };
      const r = await fotos.fotoGuardar(f, a, m, mini, grande);
      return ok(r, r === 'ok' ? 200 : 507);
    }
    if (req.method === 'GET' && (url.pathname === '/fotos' || url.pathname === '/foto-img')) {
      if (!env.CHAVE || url.searchParams.get('k') !== env.CHAVE) return ok('Sem acesso', 403);
      const f = url.searchParams.get('f') || 'up19'; if (!limpo(f, 30)) return ok('festival', 400);
      const fotos = env.RELATORIO.get(env.RELATORIO.idFromName('fotos-' + f));
      if (url.pathname === '/fotos') return new Response(galeria(f, await fotos.fotoLista(f), url.searchParams.get('k')), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
      const b = await fotos.fotoImg(f, +url.searchParams.get('n'), url.searchParams.get('m') === '1');
      if (!b) return ok('não achei', 404);
      return new Response(b, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=86400' } });
    }
    if (req.method === 'GET' && url.pathname === '/relatorio') {
      if (!env.CHAVE || url.searchParams.get('k') !== env.CHAVE) return ok('Sem acesso', 403);
      const f = url.searchParams.get('f') || 'up19'; if (!limpo(f, 30)) return ok('festival', 400);
      return new Response(pagina(f, await relat.linhas(f), await relat.inscritos(f), await relat.marcados(f), url.searchParams.get('k'), (await relat.pesquisas(f)).length), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
    if (req.method === 'GET' && url.pathname === '/respostas') {
      if (!env.CHAVE || url.searchParams.get('k') !== env.CHAVE) return ok('Sem acesso', 403);
      const f = url.searchParams.get('f') || 'up19'; if (!limpo(f, 30)) return ok('festival', 400);
      return new Response(respostas(f, await relat.pesquisas(f)), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
    }
    return ok('FestOff', 200);
  },
};
