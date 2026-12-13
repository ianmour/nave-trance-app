import fs from 'fs'; import { decode } from './mvt.mjs';
const dir = process.argv[2]; const z = process.argv[3];
const refs = {}; const kinds = {}; const places = [];
for (const x of fs.readdirSync(`${dir}/${z}`)) for (const f of fs.readdirSync(`${dir}/${z}/${x}`)) {
  const L = decode(fs.readFileSync(`${dir}/${z}/${x}/${f}`));
  if (L.roads) for (const ft of L.roads.features) { const k = (ft.props.ref || '') + '|' + (ft.props.name || ''); refs[k] = (refs[k] || 0) + 1; kinds[ft.props.kind + '/' + ft.props.kind_detail] = 1; }
  if (L.places) for (const ft of L.places.features) places.push(ft.props.name + ':' + ft.props.kind);
}
console.log(Object.keys(refs).sort().join('\n')); console.log(Object.keys(kinds).join(' ')); console.log([...new Set(places)].join(', '));
