import { PMTiles } from 'pmtiles';
import fs from 'fs';
const p = new PMTiles('https://build.protomaps.com/20261212.pmtiles');
const h = await p.getHeader(); console.log('max', h.maxZoom, 'comp', h.tileCompression, 'type', h.tileType);
const out = process.argv[2]; const regs = JSON.parse(process.argv[3]);
const lon2x=(lon,z)=>Math.floor((lon+180)/360*2**z), lat2y=(lat,z)=>{const r=lat*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**z)};
let n=0,bytes=0;
for (const [zmin,zmax,[w,s,e,nn]] of regs) for (let z=zmin; z<=zmax; z++) {
  for (let x=lon2x(w,z); x<=lon2x(e,z); x++) for (let y=lat2y(nn,z); y<=lat2y(s,z); y++) {
    const r = await p.getZxy(z,x,y); if (!r || !r.data) continue;
    const d=`${out}/${z}/${x}`; fs.mkdirSync(d,{recursive:true}); fs.writeFileSync(`${d}/${y}.pbf`, Buffer.from(r.data)); n++; bytes+=r.data.byteLength;
  }
}
console.log('tiles', n, 'MB', (bytes/1e6).toFixed(2));
