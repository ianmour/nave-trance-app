// Ícones FestOff no estilo da logo: formas pretas como máscara + degradê caleidoscópio (igual ao ícone), cortes brancos entre as partes.
const {chromium}=require('playwright');const fs=require('fs');
const OUT='/home/user/nave-trance-app/departamentos/diario-da-up/festoff/icones/v3/';
(async()=>{const b=await chromium.launch();const p=await b.newPage();
const res=await p.evaluate(()=>{
const N=600,U=N/100,G=2.4;
const P=()=>new Path2D();
function circ(x,y,r){const p=P();p.arc(x,y,r,0,Math.PI*2);return p}
function rr(x,y,w,h,r){const p=P();p.roundRect(x,y,w,h,r);return p}
// pétala igual à da logo: ponta a "len" da base, largura w, ângulo em graus (0 = para cima)
function petal(x,y,len,w,ang){const a=ang*Math.PI/180,c=Math.cos(a),s=Math.sin(a);const pt=(px,py)=>[x+px*c-py*s,y+px*s+py*c];const p=P();
 const A=pt(0,-len),B1=pt(w,-len*.62),B2=pt(w,-len*.22),C=pt(0,0),D1=pt(-w,-len*.22),D2=pt(-w,-len*.62);
 p.moveTo(...A);p.bezierCurveTo(...B1,...B2,...C);p.bezierCurveTo(...D1,...D2,...A);p.closePath();return p}
function lens(x1,y1,x2,y2,w){const len=Math.hypot(x2-x1,y2-y1),ang=Math.atan2(x2-x1,-(y2-y1))*180/Math.PI;const a=ang*Math.PI/180,c=Math.cos(a),s=Math.sin(a);const pt=(px,py)=>[x1+px*c-py*s,y1+px*s+py*c];const p=P();
 p.moveTo(...pt(0,0));p.quadraticCurveTo(...pt(w,-len/2),...pt(0,-len));p.quadraticCurveTo(...pt(-w,-len/2),...pt(0,0));p.closePath();return p}
function mk(draw){const m=document.createElement('canvas');m.width=m.height=N;const x=m.getContext('2d');x.setTransform(U,0,0,U,0,0);x.fillStyle='#000';x.strokeStyle='#000';x.lineJoin='round';x.lineCap='round';
 x.fillP=(...ps)=>ps.forEach(p=>x.fill(p));
 x.layer=(...ps)=>{x.globalCompositeOperation='destination-out';x.lineWidth=G;ps.forEach(p=>{x.stroke(p);x.fill(p)});x.globalCompositeOperation='source-over';ps.forEach(p=>x.fill(p))};
 x.cut=(...ps)=>{x.globalCompositeOperation='destination-out';ps.forEach(p=>x.fill(p));x.globalCompositeOperation='source-over'};
 x.cutLine=(p,w)=>{x.globalCompositeOperation='destination-out';x.lineWidth=w||G;x.stroke(p);x.globalCompositeOperation='source-over'};
 draw(x);
 const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');const gr=g.createConicGradient(-67.5*Math.PI/180,N/2,N/2);
 ['#C13CFF','#7B5CFF','#00C2A8','#FFB703','#FF5E3A','#C13CFF','#7B5CFF','#00C2A8','#FFB703','#FF5E3A','#C13CFF'].forEach((col,i,a)=>gr.addColorStop(i/(a.length-1),col));
 g.fillStyle=gr;g.fillRect(0,0,N,N);g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);return c.toDataURL('image/png')}
// mini mandala (8 pétalas + centro), como a logo
const flor=(x,cx,cy,len,w)=>{const ps=[];for(let i=0;i<8;i++)ps.push(petal(cx,cy,len,w,i*45));x.layer(...ps);x.layer(circ(cx,cy,len*.28));x.cut(circ(cx,cy,len*.11))};
const centro=(x,cx,cy,r)=>{x.fillP(circ(cx,cy,r));const ring=P();ring.arc(cx,cy,r*.66,0,Math.PI*2);x.cutLine(ring,G);x.cut(circ(cx,cy,r*.3))};
const I={};
I['line-up']=mk(x=>{ // nota dupla: cabeças = centro da logo
 x.fillP(rr(37,20,5.5,52,2.5),rr(77,12,5.5,52,2.5));const beam=P();beam.moveTo(37,20);beam.lineTo(82.5,12);beam.lineTo(82.5,25);beam.lineTo(37,33);beam.closePath();x.fillP(beam);
 x.layer(circ(30,73,12));x.layer(circ(70,65,12));
 const r1=P();r1.arc(30,73,7.8,0,Math.PI*2);x.cutLine(r1);x.cut(circ(30,73,3.4));const r2=P();r2.arc(70,65,7.8,0,Math.PI*2);x.cutLine(r2);x.cut(circ(70,65,3.4));
 x.fillP(petal(14,30,12,3.4,-30),petal(92,40,10,3,30));});
I['sem-sinal']=mk(x=>{ // barras pontudas + risco como as pontas da rosa dos ventos
 [[24,22],[41,36],[58,50],[75,66]].forEach(([cx,h])=>{const p=P();p.moveTo(cx-6.5,86);p.lineTo(cx-6.5,86-h+9);p.quadraticCurveTo(cx-6.5,86-h,cx,86-h-3);p.quadraticCurveTo(cx+6.5,86-h,cx+6.5,86-h+9);p.lineTo(cx+6.5,86);p.closePath();x.fillP(p)});
 x.layer(lens(12,12,90,90,4.6));});
I['mapa']=mk(x=>{ // pin com a mandala dentro
 const pin=P();pin.moveTo(50,95);pin.bezierCurveTo(38,76,20,62,20,41);pin.arc(50,41,30,Math.PI,0);pin.bezierCurveTo(80,62,62,76,50,95);pin.closePath();x.fillP(pin);
 x.cut(circ(50,41,20));flor(x,50,41,17,4.4);});
I['palcos']=mk(x=>{ // caixa de som com a mandala no alto-falante
 x.fillP(rr(24,6,52,88,11));x.cut(circ(50,24,9));x.layer(circ(50,24,4.6));x.cut(circ(50,24,1.6));
 x.cut(circ(50,62,21));flor(x,50,62,18,4.6);});
I['camping']=mk(x=>{ // barraca com o pico em ponta de rosa dos ventos
 const t=P();t.moveTo(50,4);t.lineTo(55,24);t.lineTo(90,86);t.lineTo(10,86);t.lineTo(45,24);t.closePath();x.fillP(t);
 x.cut(lens(50,87,50,52,9.5));x.fillP(rr(6,89,88,5,2.5));x.fillP(petal(86,26,9,2.6,20),petal(14,34,8,2.4,-20));});
I['amigos']=mk(x=>{ // duas pessoas, cabeças = centro da logo
 x.fillP(circ(66,26,12));const bB=P();bB.moveTo(46,80);bB.bezierCurveTo(46,56,56,46,66,46);bB.bezierCurveTo(76,46,88,56,88,80);bB.closePath();x.fillP(bB);
 const bA=P();bA.moveTo(12,90);bA.bezierCurveTo(12,64,24,54,36,54);bA.bezierCurveTo(48,54,60,64,60,90);bA.closePath();x.layer(bA);x.layer(circ(36,32,13));
 const r=P();r.arc(36,32,8.5,0,Math.PI*2);x.cutLine(r);x.cut(circ(36,32,3.6));const r2=P();r2.arc(66,26,7.6,0,Math.PI*2);x.cutLine(r2);x.cut(circ(66,26,3.2));});
I['por-do-sol']=mk(x=>{ // meia mandala nascendo
 const ps=[];for(let i=0;i<7;i++){const a=-90+i*30;const r=(a)*Math.PI/180;ps.push(petal(50+27*Math.cos((a-90)*Math.PI/180)*0+0,0,0,0,0))}
 const sol=P();sol.arc(50,66,19,Math.PI,0);sol.closePath();x.fillP(sol);
 for(let i=0;i<7;i++){const a=-90+i*30;const rad=(a-0)*Math.PI/180;const bx=50+25*Math.sin(rad),by=66-25*Math.cos(rad);x.fillP(petal(bx,by,(i%2?11:17),(i%2?3:4.2),a))}
 const ring=P();ring.arc(50,66,12.5,Math.PI,0);x.cutLine(ring);x.cut(circ(50,66,5));
 x.layer(rr(6,68,88,5,2.5));const w1=P();w1.moveTo(18,82);w1.bezierCurveTo(30,76,38,88,50,82);w1.bezierCurveTo(62,76,70,88,82,82);x.lineWidth=4.5;x.stroke(w1);const w2=P();w2.moveTo(30,92);w2.bezierCurveTo(40,87,46,96,56,92);w2.bezierCurveTo(64,88,68,94,72,92);x.stroke(w2);});
I['o-que-levar']=mk(x=>{ // mochila
 const h=P();h.moveTo(39,27);h.bezierCurveTo(39,10,61,10,61,27);x.lineWidth=5.5;x.stroke(h);
 x.layer(rr(22,24,56,70,16));const f=P();f.moveTo(22,46);f.quadraticCurveTo(50,58,78,46);x.cutLine(f);
 x.layer(rr(32,62,36,26,8));const r=P();r.roundRect(36,66,28,18,5);x.cutLine(r);x.fillP(petal(50,62,9,2.6,180));});
I['caminho']=mk(x=>{ // estrada em curva chegando num pin com a mandala
 const r=P();r.moveTo(20,98);r.bezierCurveTo(20,74,70,78,66,56);r.bezierCurveTo(63,44,40,48,42,36);x.lineWidth=15;x.stroke(r);
 x.globalCompositeOperation='destination-out';x.setLineDash([5,5]);x.lineWidth=2.6;x.stroke(r);x.setLineDash([]);x.globalCompositeOperation='source-over';
 const pin=P();pin.moveTo(66,44);pin.bezierCurveTo(60,34,50,28,50,18);pin.arc(66,18,16,Math.PI,0);pin.bezierCurveTo(82,28,72,34,66,44);pin.closePath();x.layer(pin);
 x.cut(circ(66,18,10));flor(x,66,18,8.6,2.4);});
I['onibus']=mk(x=>{ // frente do ônibus, faróis = centro da logo
 x.fillP(rr(16,8,68,78,14));x.cut(rr(24,17,52,28,6));x.fillP(petal(50,17,9,2.6,180));
 x.cut(circ(32,63,8.5));centro(x,32,63,6.5);x.cut(circ(68,63,8.5));centro(x,68,63,6.5);
 const bar=P();bar.moveTo(26,77);bar.lineTo(74,77);x.cutLine(bar);x.fillP(rr(22,86,14,9,4),rr(64,86,14,9,4));});
I['sino']=mk(x=>{ // sino de aviso com badalo = centro da logo
 const s=P();s.moveTo(50,10);s.bezierCurveTo(28,10,24,34,24,50);s.bezierCurveTo(24,62,18,68,12,74);s.lineTo(88,74);s.bezierCurveTo(82,68,76,62,76,50);s.bezierCurveTo(76,34,72,10,50,10);s.closePath();x.fillP(s);
 x.fillP(petal(50,10,9,2.8,0));const f=P();f.moveTo(30,58);f.quadraticCurveTo(50,64,70,58);x.cutLine(f);
 x.layer(circ(50,84,10));const r=P();r.arc(50,84,6.4,0,Math.PI*2);x.cutLine(r);x.cut(circ(50,84,2.8));
 x.fillP(petal(14,30,10,3,-50),petal(86,30,10,3,50));});
I['bussola']=mk(x=>{ // bússola: aro + rosa dos ventos da logo
 x.fillP(circ(50,50,44));x.cut(circ(50,50,38));
 x.layer(lens(50,50,50,14,7.5),lens(50,50,50,86,7.5),lens(50,50,14,50,5.5),lens(50,50,86,50,5.5));
 x.cut(circ(50,50,9));centro(x,50,50,7.5);});
I['carro']=mk(x=>{ // carro de lado, rodas = centro da logo
 const c=P();c.moveTo(8,66);c.lineTo(8,54);c.quadraticCurveTo(9,47,18,46);c.lineTo(28,45);c.lineTo(38,32);c.quadraticCurveTo(41,28,47,28);c.lineTo(66,28);c.quadraticCurveTo(72,28,76,33);c.lineTo(85,45);c.quadraticCurveTo(93,47,93,55);c.lineTo(93,66);c.closePath();x.fillP(c);
 const j=P();j.moveTo(36,44);j.lineTo(44,34);j.lineTo(56,34);j.lineTo(56,44);j.closePath();x.cut(j);const j2=P();j2.moveTo(61,34);j2.lineTo(68,34);j2.lineTo(76,44);j2.lineTo(61,44);j2.closePath();x.cut(j2);
 x.cut(circ(28,68,13));x.cut(circ(73,68,13));centro(x,28,68,10.5);centro(x,73,68,10.5);x.fillP(petal(50,22,9,2.6,0),petal(14,36,8,2.4,-40));});
I['aviao']=mk(x=>{ // avião subindo, com a ponta da rosa dos ventos
 x.save();x.translate(50,50);x.rotate(-35*Math.PI/180);x.translate(-50,-50);
 x.fillP(lens(50,92,50,6,8.5));
 const a1=P();a1.moveTo(46,44);a1.lineTo(10,60);a1.lineTo(10,67);a1.lineTo(47,58);a1.closePath();const a2=P();a2.moveTo(54,44);a2.lineTo(90,60);a2.lineTo(90,67);a2.lineTo(53,58);a2.closePath();x.layer(a1,a2);
 const c1=P();c1.moveTo(47,78);c1.lineTo(34,88);c1.lineTo(34,92);c1.lineTo(48,87);c1.closePath();const c2=P();c2.moveTo(53,78);c2.lineTo(66,88);c2.lineTo(66,92);c2.lineTo(52,87);c2.closePath();x.layer(c1,c2);
 x.cut(circ(50,34,5));x.fillP(circ(50,34,2.6));x.restore();});
const out={};for(const k in I)out[k]=I[k];return out;});
for(const k in res){fs.writeFileSync(OUT+k+'.png',Buffer.from(res[k].split(',')[1],'base64'));}
console.log(Object.keys(res).join(' '));await b.close();})();
