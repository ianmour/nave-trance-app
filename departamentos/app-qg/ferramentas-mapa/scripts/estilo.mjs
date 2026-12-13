import { layers, namedFlavor } from '@protomaps/basemaps';
import fs from 'fs';
const out = {};
for (const [nome, fl] of [['claro', 'light'], ['escuro', 'dark']]) {
  const ls = layers('protomaps', namedFlavor(fl), { lang: 'pt' }).filter(l => l.type !== 'symbol');
  out[nome] = ls;
}
fs.writeFileSync(process.argv[2], '// Estilo do mapa (Protomaps basemaps, dados OpenStreetMap). Gerado; sem rótulos de texto.\nwindow.MUNDO_ESTILO = ' + JSON.stringify(out) + ';\n');
console.log(out.claro.length, out.escuro.length, out.claro.map(l=>l.id).join(' '));
