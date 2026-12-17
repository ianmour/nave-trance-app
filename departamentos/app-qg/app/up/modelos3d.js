// Modelos 3D do mapa (coqueiros, árvores, barracas, barco e palcos) desenhados com three.js por cima do MapLibre.
// Modelos: Kenney (CC0, domínio público) — pasta modelos3d/. Se algo falhar, o mapa continua com os blocos simples.
import * as THREE from './vendor/three/three.module.min.js';
import { GLTFLoader } from './vendor/three/loaders/GLTFLoader.js';


const ARQ = { arv: ['tree_default', 'tree_detailed', 'tree_oak', 'tree_fat'], coq: ['tree_palmDetailedTall', 'tree_palmBend', 'tree_palmTall', 'palm-detailed-bend'], tenda: ['tent_detailedOpen', 'tent_smallClosed', 'tent_detailedClosed'], barco: ['ship-medium'] };

let MODELOS = null, RENDER = null;
function carregar(nome) { return new Promise((ok, erro) => new GLTFLoader().load('modelos3d/' + nome + '.glb', (g) => ok(g.scene), undefined, erro)); }

// junta as peças de um modelo (cada material vira uma peça) já na altura pedida, com a base no chão
function pecas(cena, altura) {
  cena.updateMatrixWorld(true);
  const caixa = new THREE.Box3().setFromObject(cena), tam = caixa.getSize(new THREE.Vector3());
  const k = altura / (tam.y || 1), ajuste = new THREE.Matrix4().makeScale(k, k, k).multiply(new THREE.Matrix4().makeTranslation(-(caixa.min.x + caixa.max.x) / 2, -caixa.min.y, -(caixa.min.z + caixa.max.z) / 2));
  const out = []; cena.traverse((o) => { if (o.isMesh) out.push({ geo: o.geometry, mat: o.material, m: ajuste.clone().multiply(o.matrixWorld) }); });
  return out;
}

// instala as camadas 3D no mapa (chamar de novo depois de trocar dia/noite)
export async function instalar(map, cfg) {
  const minha = instalar.vez = (instalar.vez || 0) + 1, velha = () => minha !== instalar.vez; // se já pediram outra montagem (troca dia/noite), esta desiste
  const NOITE = cfg.noite, LL = cfg.LL, CORES = cfg.cores, P3 = cfg.pontos, PALCOS_U = cfg.U.palcos;
  ['chao-3d', 'modelos-3d'].forEach((id) => { if (map.getLayer(id)) map.removeLayer(id); });
  const O = LL(55, 48), origem = maplibregl.MercatorCoordinate.fromLngLat(O, 0), s = origem.meterInMercatorCoordinateUnits();
  const KM = 111320, C = Math.cos(O[1] * Math.PI / 180);
  const xz = (lon, lat) => [(lon - O[0]) * KM * C, -(lat - O[1]) * KM]; // metros: x = leste, z = sul
  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(NOITE ? 0x7a70c0 : 0xd8ecff, NOITE ? 0x14112b : 0x6b5a3a, NOITE ? .9 : 1.5));
  // sol de fim de tarde vindo do continente (oeste): sombras compridas apontando pro mar
  const sol = new THREE.DirectionalLight(NOITE ? 0x9b7bff : 0xffe2b8, NOITE ? .6 : 2.6); sol.position.set(-420, 300, -160); sol.target.position.set(0, 0, 0); cena.add(sol, sol.target);
  sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); sol.shadow.autoUpdate = false; sol.shadow.needsUpdate = true; Object.assign(sol.shadow.camera, { left: -900, right: 900, top: 1300, bottom: -1300, near: 10, far: 2000 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .4;
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(4000, 5000), new THREE.ShadowMaterial({ opacity: NOITE ? .25 : .38 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);

  if (!MODELOS) { try { const m = {}; for (const g of Object.keys(ARQ)) m[g] = await Promise.all(ARQ[g].map(carregar)); MODELOS = m; }
    catch (e) { console.warn('modelos 3D não carregaram', e); return; } }
  if (velha()) return;
  const modelos = MODELOS;
  if (!map.getStyle() || (map.getStyle().layers || []).every((l) => l.id !== 'feixe')) return; // estilo trocou no meio

  const tmp = new THREE.Object3D(), cor = new THREE.Color();
  function plantar(grupo, pontos, altura, opc = {}) {
    const lista = modelos[grupo];
    lista.forEach((modelo, qual) => {
      const meus = pontos.filter((p) => Math.floor(p[2] * lista.length) === qual); if (!meus.length) return;
      pecas(modelo, 1).forEach((pc) => {
        const mat = pc.mat.clone(); if (opc.cor && mat.color) mat.color.set('#ffffff'); else if (mat.color && opc.natural) { const hsl = {}; mat.color.getHSL(hsl); mat.color.setHSL(hsl.h, Math.min(1, hsl.s * .8), hsl.l * .95); }
        if (NOITE && mat.color) mat.color.multiplyScalar(.6); if ('roughness' in mat) mat.roughness = .85;
        const im = new THREE.InstancedMesh(pc.geo, mat, meus.length); im.castShadow = true;
        meus.forEach((p, i) => { const [x, z] = xz(p[0], p[1]), h = typeof altura === 'function' ? altura(p) : altura;
          tmp.position.set(x, 0, z); tmp.rotation.set(0, p[3] * Math.PI * 2, 0); tmp.scale.set(h, h, h); tmp.updateMatrix();
          im.setMatrixAt(i, tmp.matrix.clone().multiply(pc.m));
          if (opc.cor) { cor.set(opc.cor(p)); im.setColorAt(i, cor); } });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; cena.add(im);
      });
    });
  }
  plantar('arv', P3.arv, (p) => 8 + p[3] * 7, { natural: true });
  plantar('coq', P3.coq, (p) => 10 + p[3] * 4, { natural: true });
  plantar('tenda', P3.tenda, (p) => 1.7 + p[2] * .5, { cor: (p) => new THREE.Color(CORES[p[3]]).lerp(new THREE.Color('#ffffff'), .15) });

  // festival com espaço 3D próprio (ex.: Samsara): palco com a arte, ferro, tendas, lona e luzes, no lugar real
  let espaco = null; const E3 = cfg.U.cena3d;
  if (E3) { try { const mod = await import('./' + E3.modulo); espaco = mod.montar(THREE, { noite: NOITE, xz, palco: E3.palco, pista: E3.pista, pasta: E3.pasta, limite: E3.limite }); cena.add(espaco.grupo); }
    catch (e) { console.warn('espaço 3D do festival não carregou', e); } }
  if (velha()) return;
  // palcos: tablado + tenda colorida em cone + mastro, na cor de cada palco
  if (!E3) PALCOS_U.forEach((p) => {
    const [x, z] = xz(...LL(p.x, p.y)), grande = p.id === 'main', r = grande ? 24 : 13, g = new THREE.Group(); g.position.set(x, 0, z);
    if (p.id === 'artboat') { const b = pecas(modelos.barco[0], 1); const grp = new THREE.Group(); b.forEach((pc) => { const me = new THREE.Mesh(pc.geo, pc.mat); me.applyMatrix4(pc.m); grp.add(me); });
      const cx = new THREE.Box3().setFromObject(grp).getSize(new THREE.Vector3()), k = 26 / Math.max(cx.x, cx.z); grp.scale.set(k, k, k); grp.rotation.y = .6; g.add(grp); g.traverse((o) => { o.castShadow = true; }); cena.add(g); return; }
    const c = new THREE.Color(p.cor), claro = c.clone().lerp(new THREE.Color('#ffffff'), .55);
    const tab = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.12, 1.4, 6), new THREE.MeshStandardMaterial({ color: NOITE ? 0x2a2245 : 0xf4efe6, roughness: .9 })); tab.position.y = .7; g.add(tab);
    const n = grande ? 12 : 8; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, poste = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, grande ? 8 : 5.4, 6), new THREE.MeshStandardMaterial({ color: 0xeeeeee })); poste.position.set(Math.cos(a) * r * 1.04, (grande ? 8 : 5.4) / 2 + 1.2, Math.sin(a) * r * 1.04); g.add(poste); }
    // tenda tensionada de uma cor só (lona lisa, sobe suave nas bordas e afina no mastro)
    const h0 = grande ? 9 : 6.4, alto = grande ? 24 : 13, perfil = [];
    for (let k = 0; k <= 24; k++) { const t = k / 24; perfil.push(new THREE.Vector2(Math.max(.5, r * 1.08 * (1 - t)), h0 + alto * Math.pow(t, 1.8))); }
    const lona = new THREE.Mesh(new THREE.LatheGeometry(perfil, 48), new THREE.MeshStandardMaterial({ color: c.clone().lerp(new THREE.Color('#ffffff'), .18), side: THREE.DoubleSide, roughness: .75, emissive: NOITE ? c : 0x000000, emissiveIntensity: NOITE ? .3 : 0 }));
    g.add(lona);
    // barrado da lona caindo entre os postes
    const barra = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 1.08, 1.2, 48, 1, true), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: .8 })); barra.position.y = h0 - .4; g.add(barra);
    const mastro = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 6, 6), new THREE.MeshStandardMaterial({ color: 0xffffff })); mastro.position.y = h0 + alto + 3; g.add(mastro);
    const band = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, emissive: c, emissiveIntensity: NOITE ? .6 : .15 })); band.position.set(2, h0 + alto + 4.6, 0); g.add(band);
    g.traverse((o) => { o.castShadow = true; }); cena.add(g);
  });

  const normais = new THREE.TextureLoader().load('modelos3d/texturas/waternormals.jpg'); normais.wrapS = normais.wrapT = THREE.RepeatWrapping;
  // mar: usa o contorno real do oceano (OpenStreetMap), o mesmo do satélite
  const geoMar = new THREE.BufferGeometry(), pos = [];
  function montarMar() {
    pos.length = 0;
    if (!map.getSource('protomaps')) return;
    map.querySourceFeatures('protomaps', { sourceLayer: 'water' }).filter((f) => f.properties.kind === 'ocean').forEach((f) => {
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      polys.forEach((anel) => { const fora = anel[0].map((c) => xz(c[0], c[1]));
        if (!fora.some((p) => Math.abs(p[0]) < 3000 && Math.abs(p[1]) < 3000)) return;
        const furos = anel.slice(1).map((h) => h.map((c) => new THREE.Vector2(...xz(c[0], c[1]))));
        const tri = THREE.ShapeUtils.triangulateShape(fora.map((p) => new THREE.Vector2(p[0], p[1])), furos);
        const todos = fora.concat(...furos.map((h) => h.map((v) => [v.x, v.y])));
        tri.forEach((t) => t.forEach((k) => pos.push(todos[k][0], 0, todos[k][1])));
      });
    });
    geoMar.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geoMar.computeBoundingSphere();
  }
  montarMar(); if (instalar.ouvinte) map.off('sourcedata', instalar.ouvinte);
  // refaz o mar sempre que chegam pedaços novos do mapa (como era antes; juntando as chamadas para não travar)
  let tMar = null; instalar.ouvinte = (e) => { if (e.sourceId === 'protomaps' && e.isSourceLoaded) { clearTimeout(tMar); tMar = setTimeout(montarMar, 150); } }; map.on('sourcedata', instalar.ouvinte);
  if (instalar.aoParar) map.off('moveend', instalar.aoParar); instalar.aoParar = () => { clearTimeout(tMar); tMar = setTimeout(montarMar, 150); }; map.on('moveend', instalar.aoParar);
  // grão do chão: textura de grama em tons de cinza multiplicada por cima do satélite (só perto)
  const det = new THREE.TextureLoader().load('modelos3d/texturas/detalhe-chao.jpg'); det.wrapS = det.wrapT = THREE.RepeatWrapping;
  const grao = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { d: { value: det } },
    blending: THREE.MultiplyBlending, premultipliedAlpha: true,
    vertexShader: `varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D d; varying vec3 vP; void main(){ float g = texture2D(d, vP.xz/14.0).r * 0.6 + texture2D(d, vP.xz/53.0).r * 0.4; float f = 1.0 - smoothstep(1800.0, 2800.0, length(vP.xz)); float m = mix(1.0, g*1.12, f*0.9); gl_FragColor = vec4(vec3(m), 1.0); }` }));
  grao.rotation.x = -Math.PI / 2; grao.position.y = .02; grao.renderOrder = -2; cena.add(grao);
  const uMar = { t: { value: 0 }, nm: { value: normais }, noite: { value: NOITE ? 1 : 0 } };
  const mar = new THREE.Mesh(geoMar, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: uMar,
    vertexShader: `varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float t; uniform sampler2D nm; uniform float noite; varying vec3 vP;
      void main(){
        vec2 uv = vP.xz / 90.0;
        vec3 n1 = texture2D(nm, uv + vec2(t*0.010, t*0.006)).xyz*2.0-1.0;
        vec3 n2 = texture2D(nm, uv*0.37 - vec2(t*0.004, -t*0.007)).xyz*2.0-1.0;
        vec3 n = normalize(vec3(n1.x+n2.x, 3.2, n1.y+n2.y));
        vec3 sol = normalize(vec3(-0.6, 0.5, -0.25));
        vec3 olho = normalize(vec3(0.15, 1.0, 0.55));
        float esp = pow(max(dot(reflect(-sol, n), olho), 0.0), 120.0);
        float luz = 0.55 + 0.45*dot(n, normalize(vec3(0.3,1.0,0.2)));
        vec3 raso = vec3(0.30,0.72,0.74), fundo = vec3(0.05,0.32,0.45);
        vec3 c = mix(raso, fundo, 0.5 + 0.5*n1.x*0.3) * luz + vec3(1.0,0.93,0.8)*esp*1.6;
        c = mix(c, c*vec3(0.25,0.25,0.45), noite);
        float borda = 1.0 - smoothstep(2000.0, 3000.0, length(vP.xz)); gl_FragColor = vec4(c, (0.9 + esp*0.1) * borda);
      }` }));
  mar.position.y = .05; mar.renderOrder = -1; cena.add(mar);

  // duas camadas: o mar/chão fica embaixo das linhas do mapa (espuma, caminhos); os modelos ficam por cima de tudo
  const cenaChao = new THREE.Scene(); cena.remove(mar); cena.remove(grao); cenaChao.add(grao, mar);
  const camera = new THREE.Camera();
  function matriz(args) { const mm = args && args.defaultProjectionData ? args.defaultProjectionData.mainMatrix : args;
    const l = new THREE.Matrix4().makeTranslation(origem.x, origem.y, origem.z).scale(new THREE.Vector3(s, -s, s)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
    camera.projectionMatrix = new THREE.Matrix4().fromArray(mm).multiply(l); }
  function criar(m, gl) { if (!RENDER) { RENDER = new THREE.WebGLRenderer({ canvas: m.getCanvas(), context: gl, antialias: true }); RENDER.autoClear = false; RENDER.shadowMap.enabled = true; RENDER.shadowMap.autoUpdate = false; RENDER.shadowMap.type = THREE.PCFShadowMap; } }
  const camadaChao = { id: 'chao-3d', type: 'custom', renderingMode: '3d', onAdd: criar,
    render(gl, args) { if (map.getZoom() < 14) return; matriz(args); uMar.t.value = performance.now() / 1000; RENDER.resetState(); RENDER.setViewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); RENDER.render(cenaChao, camera); } };
  let sombraPendente = true; // as sombras não mudam: calcula uma vez só (bem mais leve na pinça)
  const camada = { id: 'modelos-3d', type: 'custom', renderingMode: '3d', onAdd: criar,
    render(gl, args) { if (map.getZoom() < 14.3) return; matriz(args); if (espaco) espaco.atualizar(performance.now() / 1000, map.getZoom()); RENDER.resetState(); if (sombraPendente) { RENDER.shadowMap.needsUpdate = true; sombraPendente = false; } RENDER.setViewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); RENDER.render(cena, camera); } };
  if (!E3) map.addLayer(camadaChao, map.getLayer('raso') ? 'raso' : map.getLayer('espuma') ? 'espuma' : undefined); // festival com espaço 3D próprio desenha o próprio chão e mar
  map.addLayer(camada, map.getLayer('feixe') ? 'feixe' : undefined);
  window.MODELOS_OK = true;
}
