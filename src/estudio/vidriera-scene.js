// «Tu vidriera no cierra» — escena 3D (Three.js) del Reel de estilo 1 (motion tecnológico premium).
// Principios tomados de Ordinary Folk (Webflow: interfaz convertida en losas físicas con espesor, cámara
// que vuela entre capas, un orbe verde como «estado vivo») y de BUCK (Nothing: grilla y pixeles como
// textura secundaria). Todo es determinista: render(t) dibuja el cuadro del segundo t.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const p01 = (t, a, d) => clamp((t - a) / d);
const E = {
  io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x) => 1 - Math.pow(1 - x, 4),
  in: (x) => x * x * x,
  back: (x) => {const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);},
};
const settle = (t, at, amp, freq = 2.4, damp = 6) => (t < at ? 0 : amp * Math.exp(-damp * (t - at)) * Math.sin((t - at) * freq * 2 * Math.PI));
const col = (h) => new THREE.Color(h);
const mixC = (a, b, t) => col(a).lerp(col(b), clamp(t));

// ---------------------------------------------------------------- texturas de texto
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const rr = (g, x, y, w, h, r) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};
const SANS = '"DM Sans", Arial, sans-serif';
const MONO = '"IBM Plex Mono", monospace';

// pantalla de la tienda (la vidriera online)
function storeTex() {
  return canvasTex(720, 1440, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#FBF9FF');
    grd.addColorStop(1, '#EFE8FF');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1B1430';
    g.font = `700 64px ${SANS}`;
    g.fillText('tu tienda', 56, 150);
    g.fillStyle = '#8B80A8';
    g.font = `500 26px ${MONO}`;
    g.fillText('ABIERTO · 24 H', 58, 200);
    // banner
    const b = g.createLinearGradient(56, 250, w - 56, 520);
    b.addColorStop(0, '#663ADA');
    b.addColorStop(1, '#9B7BFF');
    g.fillStyle = b;
    rr(g, 56, 250, w - 112, 290, 36);
    g.fill();
    g.fillStyle = '#FFFFFF';
    g.font = `700 54px ${SANS}`;
    g.fillText('Nueva', 100, 370);
    g.fillText('temporada', 100, 432);
    g.beginPath();
    g.arc(w - 170, 395, 88, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.fill();
    // grilla de productos
    const shapes = ['circle', 'tri', 'sq', 'pill'];
    for (let i = 0; i < 4; i++) {
      const x = 56 + (i % 2) * ((w - 112) / 2 + 12);
      const y = 590 + Math.floor(i / 2) * 400;
      const cw = (w - 112) / 2 - 12;
      g.fillStyle = '#FFFFFF';
      rr(g, x, y, cw, 370, 30);
      g.fill();
      g.fillStyle = ['#E9E1FF', '#DCF8E9', '#FFE9DE', '#E4EEFF'][i];
      rr(g, x + 18, y + 18, cw - 36, 230, 22);
      g.fill();
      g.fillStyle = ['#663ADA', '#2E9E6B', '#E0774A', '#3D6AE0'][i];
      const cx = x + cw / 2, cy = y + 133;
      g.beginPath();
      if (shapes[i] === 'circle') g.arc(cx, cy, 62, 0, Math.PI * 2);
      if (shapes[i] === 'tri') { g.moveTo(cx, cy - 70); g.lineTo(cx + 70, cy + 55); g.lineTo(cx - 70, cy + 55); }
      if (shapes[i] === 'sq') rr(g, cx - 60, cy - 60, 120, 120, 18);
      if (shapes[i] === 'pill') rr(g, cx - 80, cy - 40, 160, 80, 40);
      g.fill();
      g.fillStyle = '#1B1430';
      g.font = `600 30px ${SANS}`;
      g.fillText(['Gorra', 'Remera', 'Taza', 'Llavero'][i], x + 24, y + 300);
      g.fillStyle = '#663ADA';
      g.font = `700 30px ${SANS}`;
      g.fillText(['$18.500', '$24.900', '$9.800', '$4.200'][i], x + 24, y + 345);
    }
    g.fillStyle = '#1B1430';
    rr(g, 56, h - 130, w - 112, 90, 45);
    g.fill();
    g.fillStyle = '#FFFFFF';
    g.font = `700 34px ${SANS}`;
    g.textAlign = 'center';
    g.fillText('Comprar ahora', w / 2, h - 72);
  });
}

// ficha de pedido
function orderTex(n, hour, amount) {
  return canvasTex(720, 220, (g, w, h) => {
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#2E9E6B';
    g.beginPath();
    g.arc(70, h / 2, 26, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(58, h / 2);
    g.lineTo(67, h / 2 + 10);
    g.lineTo(84, h / 2 - 10);
    g.stroke();
    g.fillStyle = '#1B1430';
    g.font = `700 44px ${SANS}`;
    g.fillText(`Pedido #${n}`, 125, 98);
    g.fillStyle = '#8B80A8';
    g.font = `500 28px ${MONO}`;
    g.fillText(`${hour} · pagado`, 127, 150);
    g.fillStyle = '#663ADA';
    g.font = `700 44px ${SANS}`;
    g.textAlign = 'right';
    g.fillText(amount, w - 44, 124);
  });
}

// cartel del local
function signTex(text, color) {
  return canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#17112A';
    g.fillRect(0, 0, w, h);
    g.fillStyle = color;
    g.font = `700 118px ${SANS}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 6);
  });
}

// ---------------------------------------------------------------- pedidos
export const ORDERS = [
  {at: 4.9, n: 1043, hour: '21:47', amount: '$18.500'},
  {at: 5.55, n: 1044, hour: '23:14', amount: '$43.400'},
  {at: 6.15, n: 1045, hour: '00:52', amount: '$9.800'},
  {at: 6.7, n: 1046, hour: '02:41', amount: '$24.900'},
  {at: 7.2, n: 1047, hour: '04:18', amount: '$22.700'},
  {at: 7.65, n: 1048, hour: '06:05', amount: '$18.500'},
  {at: 8.05, n: 1049, hour: '07:30', amount: '$31.300'},
];

// ---------------------------------------------------------------- cámara
// Tomas: (pos, objetivo, fov) por tiempo; entre tomas se interpola con aceleración/frenado.
const CAM = [
  {t: 0.0, p: [-0.9, 0.9, 3.9], l: [-0.6, 2.35, -1.2], fov: 42},
  {t: 2.3, p: [-0.4, 1.2, 5.8], l: [-0.4, 1.95, -1.2], fov: 40},
  {t: 4.0, p: [2.4, 2.5, 7.2], l: [1.1, 1.45, 1.0], fov: 38},
  {t: 6.4, p: [3.1, 0.9, 6.2], l: [1.3, 1.6, 1.2], fov: 36},
  {t: 8.6, p: [3.2, 2.7, 8.8], l: [1.5, 1.3, 1.3], fov: 38},
  {t: 10.4, p: [1.9, 2.5, 11.4], l: [1.05, 0.6, 0.2], fov: 38},
  {t: 13.0, p: [1.8, 2.4, 10.8], l: [1.05, 0.6, 0.2], fov: 38},
];
function camAt(t) {
  let i = 0;
  while (i < CAM.length - 2 && t > CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1];
  const k = E.io(p01(t, a.t, b.t - a.t));
  const v = (x, y) => x.map((q, j) => lerp(q, y[j], k));
  return {p: v(a.p, b.p), l: v(a.l, b.l), fov: lerp(a.fov, b.fov, k)};
}

export function createVidriera(canvas, W, H) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.fog = new THREE.Fog('#2A2145', 9, 26);

  const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);

  // piso y fondo curvo (estudio)
  const floorMat = new THREE.MeshStandardMaterial({color: '#E4DDF0', roughness: 0.92});
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), floorMat);
  wall.position.set(0, 20, -4);
  wall.receiveShadow = true;
  scene.add(wall);
  // grilla fina sobre el piso (textura secundaria tipo plano técnico)
  const grid = new THREE.GridHelper(40, 80, '#B9AEDA', '#CFC6E8');
  grid.position.y = 0.002;
  grid.material.transparent = true;
  grid.material.opacity = 0.5;
  scene.add(grid);

  // luces
  const hemi = new THREE.HemisphereLight('#FFFFFF', '#B9A8E8', 0.6);
  scene.add(hemi);
  const key = new THREE.DirectionalLight('#FFF3E6', 2.2);
  key.position.set(-4, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -8;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const glow = new THREE.PointLight('#8F6BFF', 0, 6, 1.6); // luz que emite la pantalla de noche
  glow.position.set(1.0, 1.7, 1.6);
  scene.add(glow);

  // ----------------------------------------------------- local: persiana de chapa
  const shop = new THREE.Group();
  shop.position.set(-0.6, 0, -1.2);
  scene.add(shop);
  const frameMat = new THREE.MeshPhysicalMaterial({color: '#2A1A5E', roughness: 0.35, metalness: 0.2, clearcoat: 0.6});
  const SW = 3.0, SH = 2.7;
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(new RoundedBoxGeometry(0.18, SH + 0.5, 0.3, 4, 0.05), frameMat);
    rail.position.set(sx * (SW / 2 + 0.09), (SH + 0.5) / 2, 0);
    rail.castShadow = true;
    shop.add(rail);
  }
  const box = new THREE.Mesh(new RoundedBoxGeometry(SW + 0.6, 0.55, 0.55, 4, 0.08), frameMat);
  box.position.set(0, SH + 0.5, 0.05);
  box.castShadow = true;
  shop.add(box);
  const slatMat = new THREE.MeshPhysicalMaterial({color: '#6A44E0', roughness: 0.28, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15});
  const slatGeo = new RoundedBoxGeometry(SW, 0.2, 0.06, 3, 0.025);
  const SLATS = 13;
  const slats = [];
  for (let i = 0; i < SLATS; i++) {
    const m = new THREE.Mesh(slatGeo, slatMat);
    m.castShadow = true;
    m.receiveShadow = true;
    shop.add(m);
    slats.push(m);
  }
  // vidriera iluminada detrás de la persiana
  const shopGlowMat = new THREE.MeshBasicMaterial({color: '#FFE7C7'});
  const shopGlow = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), shopGlowMat);
  shopGlow.position.set(0, SH / 2, -0.08);
  shop.add(shopGlow);
  // cartel
  const signA = signTex('ABIERTO', '#9BF0C4');
  const signB = signTex('CERRADO', '#FF8A7A');
  const signMat = new THREE.MeshBasicMaterial({map: signA, toneMapped: false});
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), signMat);
  sign.position.set(0, SH + 0.5, 0.34);
  shop.add(sign);

  // ----------------------------------------------------- teléfono-losa: la tienda online
  const phone = new THREE.Group();
  phone.position.set(2.6, 1.75, 0.8);
  scene.add(phone);
  const bodyMat = new THREE.MeshPhysicalMaterial({color: '#21124F', roughness: 0.25, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1});
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.55, 3.05, 0.16, 6, 0.14), bodyMat);
  body.castShadow = true;
  phone.add(body);
  const screenMat = new THREE.MeshBasicMaterial({map: storeTex(), toneMapped: false});
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.8), screenMat);
  screen.position.z = 0.082;
  phone.add(screen);
  // capas que se separan del teléfono (la vidriera «se arma» en el aire)
  const storeMap = screenMat.map;
  const U = 1.4 / 720;
  // piezas de la interfaz (px del lienzo de la tienda) que se levantan de la pantalla como losas
  const PIECES = [
    {x: 56, y: 250, w: 608, h: 290},
    {x: 56, y: 590, w: 292, h: 370},
    {x: 372, y: 990, w: 292, h: 370},
    {x: 56, y: 1310, w: 608, h: 90},
  ];
  const layers = PIECES.map((pc) => {
    const g = new THREE.Group();
    const w = pc.w * U, h = pc.h * U;
    const slab = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.035, 3, 0.012), new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.4, clearcoat: 0.6}));
    slab.castShadow = true;
    g.add(slab);
    const m = storeMap.clone();
    m.repeat.set(pc.w / 720, pc.h / 1440);
    m.offset.set(pc.x / 720, 1 - (pc.y + pc.h) / 1440);
    m.needsUpdate = true;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: m, toneMapped: false}));
    face.position.z = 0.0185;
    g.add(face);
    g.userData.base = new THREE.Vector3((pc.x + pc.w / 2 - 360) * U, (720 - (pc.y + pc.h / 2)) * U, 0.1);
    phone.add(g);
    return g;
  });
  // orbe verde de «en línea»
  const orbMat = new THREE.MeshStandardMaterial({color: '#2EDB8F', emissive: '#2EDB8F', emissiveIntensity: 1.2, roughness: 0.2});
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 48, 24), orbMat);
  phone.add(orb);
  const haloMat = new THREE.MeshBasicMaterial({color: '#2EDB8F', transparent: true, opacity: 0.4, depthWrite: false});
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.13, 0.17, 64), haloMat);
  phone.add(halo);

  // ----------------------------------------------------- fichas de pedido
  const orderGeo = new RoundedBoxGeometry(1.25, 0.38, 0.07, 3, 0.03);
  const orders = ORDERS.map((o) => {
    const g = new THREE.Group();
    const side = new THREE.MeshPhysicalMaterial({color: '#F4F0FC', roughness: 0.5, clearcoat: 0.3});
    const m = new THREE.Mesh(orderGeo, side);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.366), new THREE.MeshStandardMaterial({map: orderTex(o.n, o.hour, o.amount), roughness: 0.6}));
    face.position.z = 0.0365;
    g.add(face);
    scene.add(g);
    return g;
  });

  // ----------------------------------------------------- partículas-pixel (textura secundaria)
  const PIX = 140;
  const pixGeo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
  const pixMat = new THREE.MeshStandardMaterial({color: '#B7A2FF', emissive: '#7B4DFF', emissiveIntensity: 0.6, roughness: 0.4});
  const pix = new THREE.InstancedMesh(pixGeo, pixMat, PIX);
  scene.add(pix);
  const rnd = (i, k) => {const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x);};
  const dummy = new THREE.Object3D();

  function render(t) {
    // ------------------- día → noche → día
    const night = p01(t, 1.2, 1.6) * (1 - p01(t, 8.4, 1.6));
    const bg = mixC('#EEE8FA', '#1C1636', night);
    scene.background = bg;
    scene.fog.color.copy(bg);
    floorMat.color = mixC('#E4DDF0', '#2A2247', night);
    grid.material.opacity = lerp(0.5, 0.22, night);
    key.intensity = lerp(2.4, 0.35, night);
    key.color = mixC('#FFF3E6', '#8EA2FF', night);
    hemi.intensity = lerp(0.7, 0.18, night);
    hemi.color = mixC('#FFFFFF', '#6F64B8', night);
    renderer.toneMappingExposure = lerp(1.0, 1.15, night);
    glow.intensity = night * 9;
    scene.environmentIntensity = lerp(1, 0.35, night);

    // ------------------- persiana: baja a las 20:00, sube a la mañana
    const down = E.out(p01(t, 0.35, 1.5));
    const up = E.io(p01(t, 9.0, 1.3));
    const closed = down * (1 - up);
    for (let i = 0; i < SLATS; i++) {
      // cada tablilla baja desde el rollo con retraso; rebota al tocar el piso (inercia)
      const yRest = 0.11 + i * 0.205;
      const yTop = SH + 0.45;
      const y = yRest + (1 - closed) * (SH + 0.1);
      const bounce = settle(t, 1.85, 0.045) * (1 - i / SLATS) - settle(t, 1.85, 0.012) * (i / SLATS);
      slats[i].position.set(0, y + bounce, 0.02);
      slats[i].visible = y < yTop - 0.01;
    }
    shopGlowMat.color = mixC('#FFE7C7', '#3A2F5E', closed);
    signMat.map = t > 1.7 && t < 9.4 ? signB : signA;
    // parpadeo del cartel al cambiar
    signMat.color = col('#FFFFFF').multiplyScalar(t > 1.6 && t < 1.95 ? (Math.sin(t * 90) > 0 ? 1 : 0.2) : 1);

    // ------------------- teléfono: aparece flotando, capas que se despliegan
    const pIn = E.back(p01(t, 2.7, 1.1));
    phone.position.set(1.0, lerp(-1.6, 1.75, pIn) + Math.sin(t * 1.3) * 0.03, 1.0);
    phone.rotation.set(lerp(0.5, -0.06, pIn) + Math.sin(t * 0.9) * 0.015, lerp(-0.9, -0.28, pIn) + 0.05 * Math.sin(t * 0.6), lerp(0.25, 0.03, pIn));
    phone.visible = t > 2.6;
    layers.forEach((l, i) => {
      const k = E.back(p01(t, 3.5 + i * 0.12, 0.9)) * (1 - E.io(p01(t, 9.8 + i * 0.05, 0.7)));
      const b0 = l.userData.base;
      l.position.set(b0.x, b0.y, b0.z + k * (0.22 + i * 0.09) + Math.sin(t * 1.7 + i) * 0.015 * k);
      l.rotation.set(k * 0.05 * Math.sin(i + 1), k * 0.06 * Math.cos(i * 2), 0);
      l.visible = k > 0.002;
    });
    const spread = E.out(p01(t, 3.6, 1.0)) * (1 - E.io(p01(t, 10.0, 0.8)));
    orb.position.set(0.52, 1.38, 0.12 + spread * 0.5);
    const beat = ORDERS.reduce((m, o) => Math.max(m, t > o.at ? Math.exp(-(t - o.at) * 5) : 0), 0);
    orb.scale.setScalar(1 + beat * 0.6);
    orbMat.emissiveIntensity = 1 + beat * 3 + night * 1.5;
    halo.position.copy(orb.position);
    halo.scale.setScalar(1 + ((t * 1.4) % 1) * 0.9);
    haloMat.opacity = 0.5 * (1 - ((t * 1.4) % 1)) * (t > 3.4 ? 1 : 0);

    // ------------------- pedidos: salen de la pantalla y se apilan con arco e inercia
    const stack = new THREE.Vector3(2.35, 0.04, 2.3);
    orders.forEach((g, i) => {
      const o = ORDERS[i];
      const k = p01(t, o.at, 0.8);
      g.visible = t > o.at;
      if (!g.visible) return;
      const startP = new THREE.Vector3().copy(phone.position).add(new THREE.Vector3(0, 0.2, 0.3));
      const end = stack.clone().add(new THREE.Vector3(Math.sin(i * 2.3) * 0.05, 0.075 * i + 0.035, Math.cos(i * 1.7) * 0.05));
      const e = E.out(k);
      const pos = startP.clone().lerp(end, e);
      pos.y += Math.sin(e * Math.PI) * 0.9; // arco
      pos.z += Math.sin(e * Math.PI) * 0.6;
      g.position.copy(pos);
      // de parada (frente a cámara) a acostada sobre la pila, con un giro
      const flat = E.io(clamp(k * 1.25 - 0.1));
      g.rotation.set(lerp(-0.1, -Math.PI / 2, flat), lerp(-0.3, 0.15 * Math.sin(i * 3.1), flat), lerp(0.1, 0.25 * Math.sin(i), flat) + settle(t, o.at + 0.75, 0.05));
      const pop = E.back(p01(t, o.at, 0.35));
      g.scale.setScalar(0.4 + 0.6 * pop);
    });

    // ------------------- pixeles: se desprenden de la persiana y viajan al teléfono (los clientes van a la tienda online)
    for (let i = 0; i < PIX; i++) {
      const delay = rnd(i, 1) * 3.6;
      const life = p01(t, 3.0 + delay, 1.6) * (t < 9.6 ? 1 : 1 - p01(t, 9.6, 0.4));
      const a = new THREE.Vector3(-2.1 + rnd(i, 2) * 3.0, 0.2 + rnd(i, 3) * 2.6, -1.0);
      const b = new THREE.Vector3(0.4 + rnd(i, 4) * 1.2, 0.4 + rnd(i, 5) * 2.7, 1.0 + rnd(i, 6) * 0.4);
      const e = E.io(life);
      dummy.position.copy(a.lerp(b, e));
      dummy.position.y += Math.sin(e * Math.PI) * (0.4 + rnd(i, 7) * 0.8);
      dummy.position.z += Math.sin(e * Math.PI) * 0.8;
      const s = life > 0 && life < 1 ? Math.sin(life * Math.PI) * (0.6 + rnd(i, 8)) : 0;
      dummy.scale.setScalar(s);
      dummy.rotation.set(t * 2 + i, t * 3 + i * 0.3, 0);
      dummy.updateMatrix();
      pix.setMatrixAt(i, dummy.matrix);
    }
    pix.instanceMatrix.needsUpdate = true;

    // ------------------- cámara
    const c = camAt(t);
    // temblor mínimo de cámara en mano + empuje en el golpe de la persiana
    const hit = settle(t, 1.85, 0.03, 5, 7);
    camera.position.set(c.p[0] + Math.sin(t * 0.8) * 0.02, c.p[1] + Math.sin(t * 1.1) * 0.015 + hit, c.p[2]);
    camera.fov = c.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(c.l[0], c.l[1], c.l[2]);
    renderer.render(scene, camera);
  }

  return {
    render,
    dispose() {
      renderer.dispose();
      pmrem.dispose();
    },
  };
}
