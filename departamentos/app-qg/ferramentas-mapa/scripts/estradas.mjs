import fs from 'fs'; import { decode, toLngLat } from './mvt.mjs';
const dir = process.argv[2], z = +process.argv[3], feats = [], places = {};
for (const x of fs.readdirSync(`${dir}/${z}`)) for (const f of fs.readdirSync(`${dir}/${z}/${x}`)) {
  const y = parseInt(f); const L = decode(fs.readFileSync(`${dir}/${z}/${x}/${f}`));
  if (L.roads) for (const ft of L.roads.features) { if (ft.type !== 2) continue; if (!/major_road|highway/.test(ft.props.kind) && !ft.props.ref) continue;
    for (const ln of ft.lines) feats.push({ type: 'Feature', properties: { ref: ft.props.ref || '', kind: ft.props.kind_detail, surf: ft.props.surface || '' }, geometry: { type: 'LineString', coordinates: ln.map(p => toLngLat(z, +x, y, ft.extent, p)) } }); }
  if (L.places) for (const ft of L.places.features) if (ft.lines[0]) places[ft.props.name] = toLngLat(z, +x, y, ft.extent, ft.lines[0][0]);
}
fs.writeFileSync(process.argv[4], JSON.stringify({ type: 'FeatureCollection', features: feats }));
fs.writeFileSync(process.argv[5], JSON.stringify(places));
console.log(feats.length, Object.keys(places).length);
