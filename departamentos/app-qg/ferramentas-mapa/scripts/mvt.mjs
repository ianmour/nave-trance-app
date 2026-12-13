// Decodificador mínimo de Mapbox Vector Tile (só o que precisamos: camadas, propriedades, linhas)
export function decode(buf) {
  let p = 0; const u = buf;
  const varint = () => { let r = 0, s = 0, b; do { b = u[p++]; r += (b & 0x7f) * 2 ** s; s += 7; } while (b & 0x80); return r; };
  const zz = n => (n % 2 ? -(n + 1) / 2 : n / 2);
  function msg(end, cb) { while (p < end) { const k = varint(), f = Math.floor(k / 8), t = k & 7; cb(f, t); } }
  function skip(t) { if (t === 0) varint(); else if (t === 1) p += 8; else if (t === 2) { const l = varint(); p += l; } else if (t === 5) p += 4; }
  const str = () => { const l = varint(); const s = new TextDecoder().decode(u.subarray(p, p + l)); p += l; return s; };
  const layers = {};
  msg(u.length, (f, t) => {
    if (f !== 3) return skip(t);
    const end = varint() + p; const L = { name: '', extent: 4096, keys: [], values: [], feats: [] };
    msg(end, (f2, t2) => {
      if (f2 === 1) L.name = str();
      else if (f2 === 5) L.extent = varint();
      else if (f2 === 3) L.keys.push(str());
      else if (f2 === 4) { const e = varint() + p; let v = null; msg(e, (f3, t3) => { if (f3 === 1) v = str(); else if (f3 === 2) { v = new DataView(u.buffer, u.byteOffset + p, 4).getFloat32(0, true); p += 4; } else if (f3 === 3) { v = new DataView(u.buffer, u.byteOffset + p, 8).getFloat64(0, true); p += 8; } else if (f3 === 4 || f3 === 5) v = varint(); else if (f3 === 6) v = zz(varint()); else if (f3 === 7) v = !!varint(); else skip(t3); }); L.values.push(v); }
      else if (f2 === 2) { const e = varint() + p; const F = { tags: [], type: 0, geom: [] }; msg(e, (f3, t3) => { if (f3 === 2 || f3 === 4) { const pe = varint() + p; const a = []; while (p < pe) a.push(varint()); if (f3 === 2) F.tags = a; else F.geom = a; } else if (f3 === 3) F.type = varint(); else skip(t3); }); L.feats.push(F); }
      else skip(t2);
    });
    layers[L.name] = L;
  });
  for (const L of Object.values(layers)) L.features = L.feats.map(F => {
    const props = {}; for (let i = 0; i < F.tags.length; i += 2) props[L.keys[F.tags[i]]] = L.values[F.tags[i + 1]];
    const lines = []; let x = 0, y = 0, cur = null, i = 0;
    while (i < F.geom.length) { const c = F.geom[i++], id = c & 7, n = c >> 3;
      for (let j = 0; j < n; j++) { if (id === 7) { if (cur && cur.length) cur.push(cur[0]); continue; } x += zz(F.geom[i++]); y += zz(F.geom[i++]); if (id === 1) { cur = [[x, y]]; lines.push(cur); } else cur.push([x, y]); } }
    return { props, type: F.type, lines, extent: L.extent };
  });
  return layers;
}
export function toLngLat(z, tx, ty, ext, [x, y]) {
  const n = 2 ** z, lon = (tx + x / ext) / n * 360 - 180, yy = (ty + y / ext) / n;
  const lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * yy))) * 180 / Math.PI; return [+lon.toFixed(5), +lat.toFixed(5)];
}
