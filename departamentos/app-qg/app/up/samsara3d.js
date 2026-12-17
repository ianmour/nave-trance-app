// Espaço da Samsara em 3D dentro do mapa: palco reto com a arte, ferro, cabine do DJ, tendas, lona da pista, mastros, coqueiros e luzes da noite.
// Medidas em metros. Montado com o palco na origem, de frente para -z (pista), e depois girado para o lado certo no mapa.
// Peças repetidas (ferros, coqueiros, grade) são desenhadas de uma vez só (instâncias), para ficar leve no celular.
export function montar(THREE, o) {
  const NOITE = o.noite, BASE = o.pasta || 'samsara/', V = (x, y, z) => new THREE.Vector3(x, y, z);
  const mat = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || 0 });
  const raiz = new THREE.Group(), cena = new THREE.Group(); raiz.add(cena);
  const tl = new THREE.TextureLoader(), TEMPO = { value: 0 };

  // ---------- PALCO (montado olhando para +z; o grupo gira 180° para olhar a pista, em -z) ----------
  const palco = new THREE.Group(); cena.add(palco);
  const [PW, PH, C1, C2] = [1323, 444, 396, 926], m = 36 / PW, ALT = PH * m;
  const PROJ = `uniform sampler2D map; uniform float noite; varying vec2 vUv;
void main(){ vec4 c = texture2D(map, vUv); if (c.a < .5) discard; vec3 cor = noite > .5 ? pow(c.rgb, vec3(1.15)) * 1.02 : c.rgb;
  gl_FragColor = vec4(cor, 1.);
  #include <colorspace_fragment>
}`;
  function painel(arq, larg, x) {
    const tex = tl.load(BASE + arq); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(larg, ALT), new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, noite: { value: NOITE ? 1 : 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: PROJ }));
    const c = new THREE.Mesh(new THREE.PlaneGeometry(larg, ALT), new THREE.MeshLambertMaterial({ color: 0xb7ab98, map: tex, alphaTest: .5, side: THREE.DoubleSide }));
    f.position.set(x, ALT / 2 + .4, 0); c.position.set(x, ALT / 2 + .4, -.15); f.castShadow = c.castShadow = true; palco.add(f, c);
  }
  const LC = (C2 - C1) * m, LE = C1 * m, LD = (PW - C2) * m;
  painel('palco-esq.webp', LE, -LC / 2 - LE / 2); painel('palco-centro.webp', LC, 0); painel('palco-dir.webp', LD, LC / 2 + LD / 2);
  if (NOITE) { // brilho da arte vazando pelas bordas
    const tb = tl.load(BASE + 'palco-brilho.webp'); tb.colorSpace = THREE.SRGBColorSpace; const LW = PW * m, pad = 40 / 2646 * LW;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(LW + 2 * pad, ALT + 2 * pad), new THREE.MeshBasicMaterial({ map: tb, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.position.set(0, ALT / 2 + .4, -.6); palco.add(halo);
  }
  const cx = (w, h, d, c, x, y, z, g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; (g || palco).add(b); return b; };
  cx(40, 1.4, 12.6, 0x1c1826, 0, .7, -6.5);                         // tablado
  cx(9, 5.5, .2, 0x0c0a12, 0, 4.15, -2.4);                           // fundo escuro da cabine (atrás do arco)
  cx(3, 1.1, 1, 0x111018, 0, 1.95, -1.3); cx(3.2, .06, 1.1, 0x2b2738, 0, 2.53, -1.3); // mesa do DJ

  // ferro (treliça cinza): todas as barras numa instância só
  const barras = [];
  const barra = (a, b, e) => barras.push([a.clone(), b.clone(), e]);
  function trelica(a, b) { const d = new THREE.Vector3().subVectors(b, a), L = d.length(), u = d.clone().normalize(), up = Math.abs(u.y) > .9 ? V(1, 0, 0) : V(0, 1, 0);
    const s1 = new THREE.Vector3().crossVectors(u, up).normalize().multiplyScalar(.22), s2 = new THREE.Vector3().crossVectors(u, s1).normalize().multiplyScalar(.22);
    const k = [s1.clone().add(s2), s1.clone().sub(s2), s1.clone().negate().sub(s2), s1.clone().negate().add(s2)]; k.forEach(c => barra(a.clone().add(c), b.clone().add(c), .03));
    const n = Math.max(2, Math.round(L / .9)); for (let i = 0; i < n; i++) { const p0 = a.clone().addScaledVector(d, i / n), p1 = a.clone().addScaledVector(d, (i + 1) / n); for (let j = 0; j < 4; j++) barra(p0.clone().add(k[j]), p1.clone().add(k[(j + 1) % 4]), .014); } }
  for (const [x, h] of [[-13, ALT * .5], [-6.5, ALT * .68], [6.5, ALT * .68], [13, ALT * .5]]) { trelica(V(x, 0, -1), V(x, h, -1)); trelica(V(x, 0, -6), V(x, h, -6)); trelica(V(x, h, -1), V(x, h, -6)); }
  trelica(V(-6.5, ALT * .68, -1), V(6.5, ALT * .68, -1)); trelica(V(-13, ALT * .5, -1), V(-6.5, ALT * .5, -1)); trelica(V(6.5, ALT * .5, -1), V(13, ALT * .5, -1));
  const TOPO = ALT + 1.8; trelica(V(-13, ALT * .5, -1), V(-13, TOPO, -1)); trelica(V(13, ALT * .5, -1), V(13, TOPO, -1)); trelica(V(-13, TOPO, -1), V(13, TOPO, -1));
  const REFL = [-10.5, -6.3, -2.1, 2.1, 6.3, 10.5]; REFL.forEach(x => { cx(.55, .7, .55, 0x121216, x, TOPO - .6, -.55); cx(.4, .08, .4, 0x3a3a44, x, TOPO - .98, -.55); });
  for (const x of [-20.2, 20.2]) { trelica(V(x - 1, 0, .4), V(x - 1, 13, .4)); trelica(V(x + 1, 0, .4), V(x + 1, 13, .4)); trelica(V(x - 1, 13, .4), V(x + 1, 13, .4));
    for (let i = 0; i < 14; i++) { const b = cx(1.2, .42, .8, 0x121212, x, 12.3 - i * .44, .6); b.rotation.x = -.025 * i; } }
  for (const x of [-9.5, -8.3, 8.3, 9.5]) for (let k = 0; k < 2; k++) cx(1.1, .7, .9, 0x101010, x, .35 + k * .7, 1.8);
  { const cil = new THREE.CylinderGeometry(1, 1, 1, 6), im = new THREE.InstancedMesh(cil, new THREE.MeshLambertMaterial({ color: 0x8d9098 }), barras.length), o3 = new THREE.Object3D();
    barras.forEach(([a, b, e], i) => { const d = new THREE.Vector3().subVectors(b, a), L = d.length(); o3.position.copy(a).addScaledVector(d, .5); o3.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o3.scale.set(e, L, e); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); });
    im.castShadow = true; palco.add(im); }
  // grade na frente do palco
  { const g = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 1.1, .05), new THREE.MeshLambertMaterial({ color: 0x9aa0a8, transparent: true, opacity: .7 }), 19), o3 = new THREE.Object3D(); let n = 0;
    for (let x = -19; x <= 19; x += 2.1) { o3.position.set(x, .55, 3.2); o3.updateMatrix(); g.setMatrixAt(n++, o3.matrix); } g.count = n; palco.add(g); }
  // cabine do DJ: telhado branco com cumeeira, alto encostado no palco e descendo em rampa para a praia
  const branco = new THREE.MeshLambertMaterial({ color: 0xf7f7f4, side: THREE.DoubleSide }), parede = new THREE.MeshLambertMaterial({ color: 0xe9e9e4, side: THREE.DoubleSide });
  function malha(pts, tris, mt) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setIndex(tris); g.computeVertexNormals(); const ob = new THREE.Mesh(g, mt); ob.castShadow = ob.receiveShadow = true; palco.add(ob); }
  { const x0 = 0, larg = 11, z0 = -1, comp = 12, cumeF = ALT * .62, cumeT = 4.6, beiralF = ALT * .48, beiralT = 3.2, xl = x0 - larg / 2, xr = x0 + larg / 2, z1 = z0 - comp, y0 = 1.4;
    malha([[xl, beiralF, z0], [x0, cumeF, z0], [xr, beiralF, z0], [xl, beiralT, z1], [x0, cumeT, z1], [xr, beiralT, z1]], [0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4], branco);
    malha([[xl, y0, z0], [xl, beiralF, z0], [xl, beiralT, z1], [xl, y0, z1], [xr, y0, z0], [xr, beiralF, z0], [xr, beiralT, z1], [xr, y0, z1]], [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6], parede);
    malha([[xl, y0, z1], [xl, beiralT, z1], [x0, cumeT, z1], [xr, beiralT, z1], [xr, y0, z1]], [0, 1, 2, 0, 2, 4, 2, 3, 4], parede); }
  // tendas piramidais brancas: 3 atrás e 2 coladas na cabine (em cima do palco); umas fechadas nas laterais, outras abertas
  function tenda(x, z, s, fechada, h, y0) { h = h || 2.6; const g = new THREE.Group();
    const topo = new THREE.Mesh(new THREE.ConeGeometry(s * .71, s * .5, 4), mat(0xfbfbf8)); topo.position.y = h + s * .25; topo.rotation.y = Math.PI / 4; topo.castShadow = true;
    const borda = new THREE.Mesh(new THREE.BoxGeometry(s + .1, .3, s + .1), mat(0xe2e2dc)); borda.position.y = h - .15; g.add(topo, borda);
    if (fechada) { const b = new THREE.Mesh(new THREE.BoxGeometry(s, h, s), mat(0xf0f0ec)); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b); }
    else for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const pe = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, h, 6), mat(0xbfc2c8)); pe.position.set(a * (s / 2 - .05), h / 2, c * (s / 2 - .05)); g.add(pe); }
    g.position.set(x, y0 || 0, z); palco.add(g); }
  tenda(-7, -17, 6.5, true); tenda(0, -17, 6.5, true); tenda(7, -17, 6.5, false);
  tenda(-8.6, -9.4, 5.6, false, 2.6, 1.4); tenda(8.6, -9.4, 5.6, true, 2.6, 1.4);
  palco.rotation.y = Math.PI;

  // ---------- CHÃO PRÓPRIO (o satélite gratuito é borrado de perto): mar, espuma, areia, coqueiral e a estrada ----------
  // A praia aqui é quase reta e paralela ao palco: o mar fica para +z (atrás do palco), a estrada para -z.
  const AREIA = 24, AGUA = 62, ESTRADA = -72, LARG = 900; // distâncias (m) a partir do palco
  const borda = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 4; const g = c.getContext('2d'), lg = g.createLinearGradient(0, 0, 256, 0);
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.12, 'rgba(255,255,255,1)'); lg.addColorStop(.88, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.fillRect(0, 0, 256, 4); return new THREE.CanvasTexture(c); })();
  const ruido = (cores, n) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = cores[0]; g.fillRect(0, 0, 256, 256);
    let sd = 11; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < n; k++) { g.fillStyle = cores[1 + Math.floor(r() * (cores.length - 1))]; g.globalAlpha = .25 + r() * .5; g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 14, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; };
  const faixa = (z0, z1, mt, y) => { const m2 = new THREE.Mesh(new THREE.PlaneGeometry(LARG, z1 - z0), mt); m2.rotation.x = -Math.PI / 2; m2.position.set(0, y, (z0 + z1) / 2); m2.receiveShadow = true; m2.renderOrder = -3; cena.add(m2); return m2; };
  const escurece = NOITE ? .32 : 1, cor = (h) => new THREE.Color(h).multiplyScalar(escurece);
  const tAreia = ruido(['#e4cf9c', '#d8c08a', '#efdcae', '#cdb27a'], 900); tAreia.repeat.set(60, 4);
  const tMato = ruido(['#8f8a4e', '#6f7a3c', '#a39a62', '#5f6b34', '#b8a46e'], 1400); tMato.repeat.set(70, 12);
  const mA = new THREE.MeshLambertMaterial({ map: tAreia, color: cor('#ffffff'), alphaMap: borda, transparent: true, depthWrite: false });
  const mM = new THREE.MeshLambertMaterial({ map: tMato, color: cor('#ffffff'), alphaMap: borda, transparent: true, depthWrite: false });
  // chão da festa: círculo de areia na cor da areia da praia, com a borda bem definida (a linha roxa flutua em cima dela)
  const RX = 72, RZ = 63, CZ = -29;
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), rg = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(.95, 'rgba(255,255,255,1)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    const ta = tAreia.clone(); ta.needsUpdate = true; ta.repeat.set(16, 12);
    const m2 = new THREE.Mesh(new THREE.CircleGeometry(1, 128), new THREE.MeshLambertMaterial({ map: ta, color: cor('#ead7a8'), alphaMap: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m2.rotation.x = -Math.PI / 2; m2.scale.set(RX, RZ, 1); m2.position.set(0, .06, CZ); m2.receiveShadow = true; m2.renderOrder = -2; cena.add(m2); }
  const uMar = { t: { value: 0 } }; // (o mar agora é o do próprio mapa)
  // LINHA DO ALCANCE DA FESTA: um contorno de luz flutuando um pouco acima do chão, em volta da areia (liga com cena3d.limite)
  let limite = null;
  if (o.limite) {
    const pts = []; for (let k = 0; k < 128; k++) { const a = k / 128 * Math.PI * 2; pts.push(V(Math.cos(a) * RX, 0, CZ + Math.sin(a) * RZ)); } // exatamente na borda do círculo
    const curva = new THREE.CatmullRomCurve3(pts, true);
    const cl = NOITE ? 0xc77dff : 0xa64bff; // roxo
    limite = new THREE.Group(); limite.position.y = 1.2; cena.add(limite);
    const fio = new THREE.Mesh(new THREE.TubeGeometry(curva, 256, .4, 8, true), new THREE.MeshBasicMaterial({ color: cl, transparent: true, opacity: .95 }));
    const halo = new THREE.Mesh(new THREE.TubeGeometry(curva, 256, 1.5, 8, true), new THREE.MeshBasicMaterial({ color: cl, transparent: true, opacity: NOITE ? .28 : .18, blending: THREE.AdditiveBlending, depthWrite: false }));
    limite.add(fio, halo); limite.userData.halo = halo;
  }

  // ---------- estrutura da festa (como na edição passada): tapume branco, cerca de palha na praia, portal, bar e banheiros ----------
  const FX = 74, FZ0 = -66, FZ1 = 22; // área cercada
  if (!o.limite) { const tap = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 2.2, .12), mat(NOITE ? 0x4a4860 : 0xf3f3f1), 400), o3 = new THREE.Object3D(); let n = 0;
    const muro = (x1, z1, x2, z2, pular) => { const L = Math.hypot(x2 - x1, z2 - z1), k = Math.round(L / 2.4), a = Math.atan2(z2 - z1, x2 - x1);
      for (let i = 0; i < k; i++) { const t = (i + .5) / k, x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t; if (pular && pular(x, z)) continue;
        o3.position.set(x, 1.1, z); o3.rotation.set(0, -a, 0); o3.scale.set(L / k - .05, 1, 1); o3.updateMatrix(); tap.setMatrixAt(n++, o3.matrix); } };
    muro(-FX, FZ0, FX, FZ0, (x) => Math.abs(x) < 7); muro(-FX, FZ0, -FX, FZ1); muro(FX, FZ0, FX, FZ1);
    tap.count = n; tap.castShadow = true; cena.add(tap);
    // cerca de palha seca do lado da praia
    const pa = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, .35), mat(NOITE ? 0x2a2018 : 0x5a4630), 200); n = 0; let sd = 5; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let x = -FX; x <= FX; x += .9) { const h = 2.3 + r() * .8; o3.position.set(x, h / 2, FZ1 + r() * .3); o3.rotation.set(0, 0, (r() - .5) * .12); o3.scale.set(1, h, 1); o3.updateMatrix(); pa.setMatrixAt(n++, o3.matrix); }
    pa.count = n; pa.castShadow = true; cena.add(pa); }
  // portal de entrada do lado da estrada (bambu cruzado com a placa redonda azul da Samsara)
  { const bambu = mat(NOITE ? 0x4a4630 : 0xc8b46a), g = new THREE.Group(); g.position.set(22, 0, -88); g.rotation.y = -.3;
    for (const s2 of [-1, 1]) for (const k of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, 8, 6), bambu); b.position.set(s2 * 5 + k * .9, 3.8, 0); b.rotation.z = k * .22; b.castShadow = true; g.add(b); }
    const placa = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, .15, 24), new THREE.MeshLambertMaterial({ color: 0x46a9d8, emissive: NOITE ? 0x1a4a66 : 0 })); placa.rotation.x = Math.PI / 2; placa.position.set(0, 6.4, 0); g.add(placa);
    const viga = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 12, 6), bambu); viga.rotation.z = Math.PI / 2; viga.position.y = 7.2; g.add(viga); cena.add(g); }
  // BAR: tenda branca fechada do lado direito da lona (como no vídeo de drone da edição passada)
  { const g = new THREE.Group(); g.position.set(-24, 0, -46); g.rotation.y = .5;
    const base = new THREE.Mesh(new THREE.BoxGeometry(9, 2.8, 9), mat(0xf4f4f1)); base.position.y = 1.4; base.castShadow = base.receiveShadow = true;
    const topo = new THREE.Mesh(new THREE.ConeGeometry(6.6, 3, 4), mat(0xffffff)); topo.position.y = 4.3; topo.rotation.y = Math.PI / 4; topo.castShadow = true;
    const balcao = new THREE.Mesh(new THREE.BoxGeometry(7, 1.1, .9), mat(NOITE ? 0x5a3a28 : 0xa8743e)); balcao.position.set(0, .55, 5); g.add(base, topo, balcao);
    if (NOITE) { const l = new THREE.PointLight(0xffc27a, 70, 20, 1.6); l.position.set(0, 3, 6); g.add(l); } cena.add(g); }
  // BANHEIROS: cabines químicas em dois grupos perto do muro branco da diagonal (como no vídeo)
  { const pos = [];
    for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) pos.push([-6 - i * 1.4 + k * .7, -70 - k * 1.5 - i * .35]);          // grupo 1: duas fileiras logo abaixo da lona, à direita
    for (let i = 0; i < 8; i++) pos.push([4 - i * 1.4, -86 - i * .3]); for (let i = 0; i < 5; i++) pos.push([5.6, -87.5 - i * 1.4]); // grupo 2: em L, mais ao fundo
    const cab = [0xc9483a, 0x2f6fd6, 0xe9e9e4, 0xc9483a, 0xe9e9e4];
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 2.3, 1.3), new THREE.MeshLambertMaterial(), pos.length), teto = new THREE.InstancedMesh(new THREE.BoxGeometry(1.42, .16, 1.42), mat(NOITE ? 0x6a6a70 : 0xf7f7f7), pos.length), o3 = new THREE.Object3D(), c = new THREE.Color();
    pos.forEach(([x, z], i) => { o3.position.set(x, 1.15, z); o3.rotation.set(0, .35, 0); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); im.setColorAt(i, c.set(cab[i % cab.length]).multiplyScalar(NOITE ? .35 : 1)); o3.position.y = 2.38; o3.updateMatrix(); teto.setMatrixAt(i, o3.matrix); });
    im.castShadow = teto.castShadow = true; cena.add(im, teto);
    const muro = new THREE.Mesh(new THREE.BoxGeometry(.15, 2.2, 34), mat(NOITE ? 0x4a4860 : 0xf3f3f1)); muro.position.set(-16, 1.1, -82); muro.rotation.y = -.42; muro.castShadow = true; cena.add(muro); } // muro branco da diagonal
  // tenda branca comprida no canto do fundo à esquerda (produção)
  { const g = new THREE.Group(); g.position.set(34, 0, -76); const b = new THREE.Mesh(new THREE.BoxGeometry(16, 2.6, 6), mat(0xf2f2ee)); b.position.y = 1.3; b.castShadow = true;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 16, 4, 1, false, Math.PI / 4), mat(0xffffff)); t.rotation.z = Math.PI / 2; t.scale.set(1, 1, .45); t.position.y = 2.6; g.add(b, t); cena.add(g); }
  // ESTACIONAMENTO: carros no canto perto da praia, ao lado do palco (esquerda = +x)
  { const cores = [0xffffff, 0xd9d9d9, 0x2b2b2e, 0xb43a32, 0x8a8f96, 0xffffff, 0x3b5fa8], im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 1.4, 4.3), new THREE.MeshLambertMaterial(), 26), o3 = new THREE.Object3D(), c = new THREE.Color();
    let sd = 9; const r = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 26; i++) { o3.position.set(36 + (i % 9) * 2.8 + r() * .4, .7, 2 + Math.floor(i / 9) * 6.5); o3.rotation.y = (r() - .5) * .2; o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); im.setColorAt(i, c.set(cores[i % cores.length]).multiplyScalar(NOITE ? .35 : 1)); }
    im.castShadow = true; cena.add(im); }

  // ---------- LONA GRANDE sobre a pista (mastros azuis); fica transparente quando a pessoa chega perto ----------
  const LX = 60, LZ = 52, cxL = 13, czL = -26;
  const can = document.createElement('canvas'); can.width = can.height = 512; const g2 = can.getContext('2d');
  { const P = 512 / Math.SQRT2, F = 30; g2.fillStyle = '#b8e6f4'; g2.fillRect(0, 0, 512, 512); g2.save(); g2.translate(256, 256); g2.rotate(Math.PI / 4);
    const camadas = ['#6a43b8', '#9468e0', '#d08ae6', '#ff9cc4', '#ffd0e2'];
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const cx0 = i * P, cy0 = j * P, L = P - F;
      camadas.forEach((cor, k) => { const m = L * (1 - k * .17); g2.fillStyle = cor; g2.fillRect(cx0 - m / 2, cy0 - m / 2, m, m); });
      g2.fillStyle = 'rgba(255,255,255,.55)'; g2.fillRect(cx0 - P / 2, cy0 - 2, P, 4); g2.fillRect(cx0 - 2, cy0 - P / 2, 4, P); // listra clara no meio de cada faixa
    }
    g2.restore(); g2.save(); g2.translate(256, 256); g2.rotate(Math.PI / 4); g2.fillStyle = '#1c1626';
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = (i + .5) * P, y = (j + .5) * P; g2.beginPath(); g2.moveTo(x - 16, y - 9); g2.lineTo(x, y); g2.lineTo(x - 16, y + 9); g2.closePath(); g2.moveTo(x + 16, y - 9); g2.lineTo(x, y); g2.lineTo(x + 16, y + 9); g2.closePath(); g2.fill(); } // "laços" pretos
    g2.restore(); }
  const texL = new THREE.CanvasTexture(can); texL.colorSpace = THREE.SRGBColorSpace; texL.wrapS = texL.wrapT = THREE.RepeatWrapping; texL.repeat.set(3.2, 3.2);
  const mastros = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) mastros.push([cxL + i * LX / 3, czL + j * LZ / 3]);
  const geo = new THREE.PlaneGeometry(LX, LZ, 46, 40); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + cxL, z = pos.getZ(i) + czL; let y = 11;
    for (const [mx, mz] of mastros) y = Math.max(y, 15.5 - Math.hypot(x - mx, z - mz) * .35);
    const borda = Math.min(LX / 2 - Math.abs(x - cxL), LZ / 2 - Math.abs(z - czL)); if (borda < 9) { const t = Math.max(0, borda) / 9, sm = t * t * (3 - 2 * t); y = 9.5 + (y - 9.5) * sm; }
    pos.setXYZ(i, x, y, z); }
  geo.computeVertexNormals();
  const fLona = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff';
    const P = [], N = 8; for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2 + Math.PI / 8; P.push([256 + Math.cos(a) * 250 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) * .98, 256 + Math.sin(a) * 250 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) * .98]); }
    g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let k = 0; k < N; k++) { const A = P[k], B = P[(k + 1) % N], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; g.quadraticCurveTo(mx + (256 - mx) * .22, my + (256 - my) * .22, B[0], B[1]); } g.fill(); // pontas esticadas, bordas curvas para dentro
    g.fillStyle = '#000'; for (let i = 1; i < 6; i++) for (let j = 1; j < 6; j++) if ((i + j) % 2 === 0) { g.beginPath(); g.ellipse(i * 512 / 6, j * 512 / 6, 7, 5, 0, 0, 7); g.fill(); } // furinhos nas emendas
    return new THREE.CanvasTexture(c); })();
  const matLona = new THREE.MeshLambertMaterial({ alphaMap: fLona, alphaTest: .02, map: texL, side: THREE.DoubleSide, transparent: true, opacity: .85, depthWrite: false, emissive: NOITE ? 0x3a1850 : 0, emissiveMap: NOITE ? texL : null });
  const lona = new THREE.Mesh(geo, matLona); lona.renderOrder = 2; cena.add(lona);
  const matCabo = new THREE.LineBasicMaterial({ color: NOITE ? 0x8a86a0 : 0x55575f, transparent: true, opacity: .35 });
  const azul = new THREE.MeshLambertMaterial({ color: 0x3a7be0, transparent: true, opacity: .55, depthWrite: false }), postes = []; // mastros meio transparentes
  for (const [x, z] of mastros) postes.push([x, z, 15.5, .17]);
  const bordas = []; for (let k = 0; k < 16; k++) { const t = k / 16; let x, z; if (k < 4) { x = -LX / 2 + t * 4 * LX; z = -LZ / 2; } else if (k < 8) { x = LX / 2; z = -LZ / 2 + (t * 4 - 1) * LZ; } else if (k < 12) { x = LX / 2 - (t * 4 - 2) * LX; z = LZ / 2; } else { x = -LX / 2; z = LZ / 2 - (t * 4 - 3) * LZ; } if (!(z > LZ / 2 - 1 && Math.abs(x) < 26)) bordas.push([x + cxL, z + czL]); } // o lado do palco fica aberto (sem mastro na frente do DJ)
  bordas.forEach(([x, z]) => postes.push([x, z, 9.5, .11]));
  { const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 8), azul, postes.length), o3 = new THREE.Object3D();
    postes.forEach(([x, z, h, r], i) => { o3.position.set(x, h / 2, z); o3.scale.set(r, h, r); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); }); im.castShadow = true; cena.add(im);
    const pts = []; bordas.forEach(([x, z]) => { const out = V(x - cxL, 0, z - czL).normalize().multiplyScalar(8); pts.push(V(x, 9.5, z), V(x + out.x, 0, z + out.z)); });
    cena.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), matCabo)); }

  // ---------- COQUEIRAL: cheio entre a estrada e a praia, mais ralo do outro lado da estrada, e alguns dentro da festa ----------
  { let sd = 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280, cq = [];
    const naFesta = (x, z) => Math.abs(x) < FX + 2 && z > FZ0 - 2 && z < FZ1 + 2;
    const livre = (x, z) => !(Math.abs(x - cxL) < LX / 2 + 4 && Math.abs(z - czL) < LZ / 2 + 4) && !(Math.abs(x) < 27 && z > -6 && z < 24) && !(Math.abs(Math.abs(x) - 52) < 9 && Math.abs(z + 40) < 9) && !(x < -60 && z < -50) && !(Math.abs(x) < 9 && z < FZ0 + 8);
    const dentro = (x, z) => (x / RX) ** 2 + ((z - CZ) / RZ) ** 2 < 1.04;
    for (let i = 0; i < 4000 && cq.length < 1100; i++) { // em volta da festa (fora do círculo), ficando ralo aos poucos
      const ang = rnd() * Math.PI * 2, raio = 75 + Math.pow(rnd(), .8) * 250, x = Math.cos(ang) * raio * 1.5, z = -25 + Math.sin(ang) * raio;
      if (z > AREIA - 2 || dentro(x, z)) continue; if (rnd() > 1 - Math.pow((raio - 75) / 250, 1.4)) continue; cq.push([x, z, 12 + rnd() * 8, rnd()]); }
    // dentro da festa: coqueiros nos lugares em que aparecem no vídeo de drone (imagem 720×1280, palco em 470,550; ~0,1 m/px de lado e ~0,15 m/px de frente)
    const VID = [[30, 110], [60, 230], [130, 240], [210, 200], [270, 210], [305, 200], [340, 270], [400, 290], [425, 335], [475, 345], [570, 350], [630, 450], [580, 490], [675, 520], [700, 570],
      [60, 300], [105, 330], [60, 450], [95, 410], [135, 415], [25, 520], [150, 480], [240, 420], [300, 335],
      [680, 680], [620, 760], [505, 800], [560, 860], [600, 910], [688, 852], [640, 960], [700, 950],
      [40, 960], [100, 940], [30, 1050], [60, 1100], [130, 1070], [230, 1020], [250, 1085], [300, 1100], [330, 960], [380, 1000], [440, 1035], [500, 950], [545, 965], [470, 1085], [520, 1120], [420, 1150], [240, 1180], [90, 1180], [560, 1180], [625, 1065], [655, 1105]];
    VID.forEach(([u, v]) => { const x = -(u - 470) * .1 + (rnd() - .5), z = -(v - 550) * (v < 550 ? .11 : .15) + (rnd() - .5); if (Math.abs(x) < 22 && z > -6 && z < 14) return; cq.push([x, z, 15 + rnd() * 7, rnd()]); });
    const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(.16, .3, 1, 6), mat(NOITE ? 0x3a3024 : 0x7a6040), cq.length), folha = new THREE.InstancedMesh(new THREE.ConeGeometry(.6, 6.2, 3), mat(NOITE ? 0x14301f : 0x55963c), cq.length * 10), o3 = new THREE.Object3D();
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    cq.forEach(([x, z, h, a], i) => { const inc = (a - .5) * .22; e.set(inc, 0, (a * 7 % 1 - .5) * .22); q.setFromEuler(e);
      o3.position.set(x, h / 2, z); o3.quaternion.copy(q); o3.scale.set(1, h, 1); o3.updateMatrix(); tronco.setMatrixAt(i, o3.matrix);
      const topo = new THREE.Vector3(0, h / 2, 0).applyQuaternion(q).add(new THREE.Vector3(x, h / 2, z));
      for (let k = 0; k < 10; k++) { const b = k / 10 * Math.PI * 2 + a * 6; o3.position.set(topo.x + Math.cos(b) * 2.6, topo.y - .7, topo.z + Math.sin(b) * 2.6); o3.quaternion.setFromEuler(e.set(Math.sin(b) * 1.5, 0, -Math.cos(b) * 1.5)); o3.scale.set(1, 1, 1); o3.updateMatrix(); folha.setMatrixAt(i * 10 + k, o3.matrix); } });
    tronco.castShadow = folha.castShadow = true; cena.add(tronco, folha); }

  // ---------- luzes da noite ----------
  let lasers = null, fachos = [], holofotes = [], fumaca = [];
  if (NOITE) {
    const add = (cor, op) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    lasers = new THREE.Group(); lasers.position.set(0, .4 + ALT * .72, -.2); cena.add(lasers); // saem do olho do sol
    for (let i = 0; i < 5; i++) { const a = -.5 + i * .25, d = V(Math.sin(a) * 40, 1.5, -60); const l = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, d.length(), 5), add(i % 2 ? 0x22ffcc : 0xd04bff, .85));
      l.position.copy(d).multiplyScalar(.5); l.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); lasers.add(l); }
    const coresF = [0xff2bd6, 0x2bf3ff, 0xb6ff2b, 0x9b5bff, 0xffa31a, 0x2bf3ff];
    REFL.forEach((xl, i) => { const g = new THREE.Group(); g.position.set(-xl, TOPO - 1, .5); cena.add(g); // refletores no ferro de cima
      const L = 36, fx = new THREE.Mesh(new THREE.CylinderGeometry(1.8, .12, L, 16, 1, true), add(coresF[i], .08)); fx.position.y = -L / 2; g.add(fx); fachos.push(g);
      const h = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), add(coresF[i], .9)); h.position.set(-xl, TOPO - 1.05, .3); cena.add(h); });
    [-22, -15, -8, 8, 15, 22].forEach((x) => { const base = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, .8, 12), mat(0x222228)); base.position.set(x, .4, 15); cena.add(base); // holofotes atrás, para o céu
      const g = new THREE.Group(); g.position.set(x, .9, 15); cena.add(g); const L = 90, fx = new THREE.Mesh(new THREE.CylinderGeometry(3.2, .4, L, 16, 1, true), add(0xdfe8ff, .07)); fx.position.y = L / 2; g.add(fx); holofotes.push(g); });
    // fumaça leve: placas bem transparentes flutuando sobre a pista
    const cf = document.createElement('canvas'); cf.width = cf.height = 128; const gf = cf.getContext('2d'), rg = gf.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, 'rgba(255,255,255,.9)'); rg.addColorStop(.5, 'rgba(255,255,255,.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); gf.fillStyle = rg; gf.fillRect(0, 0, 128, 128);
    const tf = new THREE.CanvasTexture(cf); let sf = 3; const rf = () => (sf = (sf * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 18; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tf, color: [0x8a6cff, 0xff6ad5, 0x6ad8ff][i % 3], transparent: true, opacity: .05 + rf() * .04, depthWrite: false, blending: THREE.AdditiveBlending }));
      const s = 12 + rf() * 14; p.scale.set(s, s * .7, 1); p.rotation.x = -Math.PI / 2; p.position.set(-18 + rf() * 36, 2 + rf() * 5, czL - 16 + rf() * 32); p.userData = { x: p.position.x, z: p.position.z, f: .05 + rf() * .08, p: rf() * 6.3 }; cena.add(p); fumaca.push(p); }
    const pl = new THREE.PointLight(0xff4fd8, 400, 45, 1.6); pl.position.set(0, 8, -12); cena.add(pl);
    const pl2 = new THREE.PointLight(0x4fd8ff, 250, 40, 1.6); pl2.position.set(0, 9, -24); cena.add(pl2);
  }

  // posição no mapa: o palco fica no ponto dado e a pista vira para o lado indicado (azimute, em graus a partir do norte)
  const [x0, z0] = o.xz(o.palco[0], o.palco[1]); raiz.position.set(x0, 0, z0); raiz.rotation.y = -o.pista * Math.PI / 180;
  raiz.traverse((ob) => { if (ob.isMesh && ob.castShadow === undefined) ob.castShadow = true; });

  function atualizar(t, zoom) {
    TEMPO.value = t; uMar.t.value = t;
    if (limite) { limite.position.y = 1.2 + Math.sin(t * 1.2) * .2; limite.userData.halo.material.opacity = (NOITE ? .22 : .2) + Math.sin(t * 2) * .06; }
    // lona: forte de longe, quase transparente quando a pessoa chega perto (para ver a pista)
    matLona.opacity = zoom == null ? .6 : Math.max(.2, Math.min(.7, .7 - (zoom - 17.6) * .3)); // cores vivas de longe; transparente de perto // sempre meio transparente; ainda mais de perto // forte de longe; some aos poucos quando a pessoa entra na pista
    const perto = zoom == null ? 0 : Math.max(0, Math.min(1, (zoom - 18.6) / 1.4)); azul.opacity = .55 - perto * .4; matCabo.opacity = .35 - perto * .27; // somem aos poucos perto do palco
    if (!NOITE) return;
    lasers.rotation.y = Math.sin(t * .8) * .3; lasers.rotation.x = Math.sin(t * .5) * .06;
    fachos.forEach((g, i) => { g.rotation.x = 1.05 + Math.sin(t * 1.3 + i) * .25; g.rotation.z = Math.sin(t * .9 + i * 1.7) * .45; });
    holofotes.forEach((g, i) => { g.rotation.z = Math.sin(t * .5 + i * 1.1) * .35; g.rotation.x = Math.cos(t * .4 + i * .7) * .25; });
    fumaca.forEach((p) => { const u = p.userData; p.position.x = u.x + Math.sin(t * u.f + u.p) * 3; p.position.z = u.z + Math.cos(t * u.f * .8 + u.p) * 2; });
    matLona.emissive.setHSL((t * .06) % 1, .8, .35); texL.offset.set(t * .02, t * .01);
  }
  return { grupo: raiz, atualizar };
}
