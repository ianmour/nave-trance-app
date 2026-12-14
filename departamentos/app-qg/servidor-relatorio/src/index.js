// Servidor do relatório de uso do FestOff (Cloudflare Workers + Durable Object com SQLite).
// Recebe a contagem ANÔNIMA de cada celular (sem nome, telefone ou localização) e mostra o relatório.
// POST /u           → um celular manda o resumo dos dias dele
// GET  /relatorio?f=up19&k=CHAVE → página do relatório (só com a chave secreta)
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

function pagina(f, rows, inscritos) {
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
<p class="nota">"Viram" = pessoas que abriram a tela com o botão do patrocinador. "Usaram" = pessoas que tocaram no botão (tocar várias vezes conta 1). Vendas de verdade vêm do sistema cashless do festival.</p></main></body></html>`;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return ok(null, 204);
    const relat = env.RELATORIO.get(env.RELATORIO.idFromName('festoff'));
    if (req.method === 'POST' && url.pathname === '/u') {
      const txt = await req.text(); if (txt.length > 20000) return ok('grande demais', 413);
      let j; try { j = JSON.parse(txt); } catch (e) { return ok('json', 400); }
      if (!limpo(j.f, 30) || !limpo(j.a, 40) || !j.dias || typeof j.dias !== 'object') return ok('campos', 400);
      const dias = {}; let n = 0;
      for (const [dia, d] of Object.entries(j.dias)) { if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || ++n > 40) continue; const v = validar(d); if (v) dias[dia] = v; }
      await relat.guardar(j.f, j.a, dias);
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
    if (req.method === 'GET' && url.pathname === '/relatorio') {
      if (!env.CHAVE || url.searchParams.get('k') !== env.CHAVE) return ok('Sem acesso', 403);
      const f = url.searchParams.get('f') || 'up19'; if (!limpo(f, 30)) return ok('festival', 400);
      return new Response(pagina(f, await relat.linhas(f), await relat.inscritos(f)), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
    return ok('FestOff', 200);
  },
};
