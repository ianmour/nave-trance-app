// Gera o PDF da monografia: renderiza o HTML, descobre as páginas dos títulos,
// preenche sumário/lista de ilustrações e renderiza de novo. A numeração de
// páginas é carimbada depois (build_numbers.py).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const dir = __dirname;
const src = fs.readFileSync(path.join(dir, 'monografia.html'), 'utf8');

// marcador -> texto que aparece no início da página (após pdftotext)
const marks = {
  S1: '1 INTRODUÇÃO', S2: '2 FUNDAMENTAÇÃO TEÓRICA', S21: '2.1 Moda e comunicação',
  S22: '2.2 Identidade cultural e representação', S23: '2.3 Produção de sentidos e a peça de moda',
  S3: '3 METODOLOGIA', S31: '3.1 Tipo de pesquisa', S32: '3.2 Corpus e critérios',
  S33: '3.3 Procedimentos de análise', S4: '4 ANÁLISE DO VESTIDO', S41: '4.1 Identificação e contexto',
  S42: '4.2 O sururu e os sentidos', S43: '4.3 Publicações, eventos', S44: '4.4 Síntese dos resultados',
  S5: '5 CONSIDERAÇÕES FINAIS', SR: 'REFERÊNCIAS', SM: 'MEMORIAL ACADÊMICO DESCRITIVO',
  SA: 'APÊNDICE A – ROTEIRO', F1: 'Figura 1 – A estilista', F2: 'Figura 2 – Vestido de cascas', F3: 'Figura 3 – Detalhe', F4: 'Figura 4 – Vista lateral', F5: 'Figura 5 – Marina Candia com',
  Q1: 'Quadro 1 – Corpus', Q2: 'Quadro 2 – Como cada',
};

async function render(html, out) {
  const tmp = path.join(dir, '_tmp.html');
  fs.writeFileSync(tmp, html);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + tmp, { waitUntil: 'load' });
  await page.pdf({ path: out, format: 'A4', preferCSSPageSize: true, printBackground: true });
  await browser.close();
  fs.unlinkSync(tmp);
}

(async () => {
  const draft = path.join(dir, '_draft.pdf');
  await render(src.replace(/\{\{(\w+)\}\}/g, '00'), draft);
  const n = parseInt(execFileSync('pdfinfo', [draft]).toString().match(/Pages:\s+(\d+)/)[1]);
  const pages = [];
  for (let i = 1; i <= n; i++) pages.push(execFileSync('pdftotext', ['-f', i, '-l', i, '-layout', draft, '-']).toString());
  // páginas do texto começam depois do sumário; sumário/lista ficam nas primeiras páginas
  const tocEnd = pages.findIndex(p => /^\s*1 INTRODUÇÃO\s*$/m.test(p) && !/SUMÁRIO/.test(p));
  const vals = {};
  for (const [k, t] of Object.entries(marks)) {
    let found = -1;
    for (let i = tocEnd; i < n; i++) {
      const lines = pages[i].split('\n').map(l => l.trim());
      if (lines.some(l => l.startsWith(t))) { found = i; break; }
    }
    if (found < 0) throw new Error('não achei ' + k + ' ' + t);
    vals[k] = String(found); // ABNT: capa não conta; folha de rosto = 1 => índice 0-based
  }
  fs.unlinkSync(draft);
  const final = src.replace(/\{\{(\w+)\}\}/g, (_, k) => vals[k]);
  await render(final, path.join(dir, '_semnum.pdf'));
  fs.writeFileSync(path.join(dir, '_first_text_page.txt'), String(tocEnd));
  console.log(JSON.stringify({ pages: n, firstText: tocEnd, vals }));
})();
