/* AETHERIS — Hero: teclado mecânico desmontado que se monta com a rolagem.
   Cena 3D (Three.js r158) com materiais físicos: chassi de alumínio anodizado, espuma acústica,
   PCB, placa de latão escovado, 83 switches e 83 keycaps PBT com legendas.
   Tudo é função pura de KB.state.T (0 → 10), controlado pelo ScrollTrigger: rolar para cima desmonta. */
const KB = (() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const bounce = (s) => Math.exp(-5.2 * s) * Math.sin(Math.PI * 2.6 * s) * (1 - s);
  const CP = 0.6; // parcela do intervalo de cada peça gasta "caindo"

  const COLORS = { a: '#e6cfae', m: '#1b1718', x: '#72021A' };
  const LEGEND = { a: '#2b1c17', m: '#ECD3B4', x: '#ECD3B4' };

  // layout 75% (unidades de tecla)
  const F = (n) => [`F${n}`, 1, 'm'];
  const A = (s) => [...s].map((c) => [c, 1, 'a']);
  const ROWS = [
    [['Esc', 1, 'x'], ...Array.from({ length: 12 }, (_, i) => F(i + 1)), ['PrtSc', 1, 'm'], ['Del', 1, 'm']],
    [...A('`1234567890-='), ['⌫', 2, 'm'], ['Home', 1, 'm']],
    [['Tab', 1.5, 'm'], ...A('QWERTYUIOP[]'), ['\\', 1.5, 'a'], ['PgUp', 1, 'm']],
    [['Caps', 1.75, 'm'], ...A("ASDFGHJKL;'"), ['Enter', 2.25, 'x'], ['PgDn', 1, 'm']],
    [['Shift', 2.25, 'm'], ...A('ZXCVBNM,./'), ['Shift', 1.75, 'm'], ['↑', 1, 'm'], ['End', 1, 'm']],
    [['Ctrl', 1.25, 'm'], ['❖', 1.25, 'm'], ['Alt', 1.25, 'm'], ['', 6.25, 'a'], ['Alt', 1, 'm'], ['Fn', 1, 'x'], ['Ctrl', 1, 'm'], ['←', 1, 'm'], ['↓', 1, 'm'], ['→', 1, 'm']],
  ];
  const ROW_TILT = [-0.1, -0.06, -0.02, 0.02, 0.06, 0.1];

  // alturas montadas (y da base de cada camada)
  const Y = { gasket: 0.25, pcb: 0.42, plate: 0.74, sw: 0.81, cap: 1.27, knob: 1.27 };
  // deslocamento vertical no estado "explodido"
  const EX = { kase: -1.2, gasket: 2.3, pcb: 4.0, plate: 5.7, sw: 7.5, cap: 9.8, knob: 11.2 };
  // agenda (unidades de T)
  const SCHED = { kase: [0.4, 1.4], gasket: [1.4, 2.2], pcb: [2.2, 3.0], plate: [3.0, 3.8], sw: [3.8, 5.1], cap: [5.1, 7.3], knob: [7.0, 7.6], power: [7.5, 8.5] };
  const STEPS = [0.4, 1.4, 2.2, 3.0, 3.8, 5.1, 7.5];

  const state = { T: 0, intro: 0 };
  let R = null;

  /* ------------------------------ texturas ------------------------------ */
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }

  function keyAtlas(keys) {
    const PX = 112, W = 2048;
    let x = 0, y = 0;
    keys.forEach((k) => {
      const w = Math.round(k.w * PX);
      if (x + w > W) { x = 0; y += PX; }
      k.reg = { x, y, w, h: PX }; x += w;
    });
    const H = 1024;
    const [c, g] = canvas(W, H);
    const [ce, ge] = canvas(W, H);
    ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
    keys.forEach((k) => {
      const { x: rx, y: ry, w, h } = k.reg;
      g.fillStyle = COLORS[k.kind]; g.fillRect(rx, ry, w, h);
      // leve brilho côncavo no topo da tecla (perfil esculpido)
      const grd = g.createRadialGradient(rx + w / 2, ry + h * 0.42, 4, rx + w / 2, ry + h / 2, Math.max(w, h) * 0.6);
      grd.addColorStop(0, 'rgba(255,255,255,0.10)'); grd.addColorStop(1, 'rgba(0,0,0,0.10)');
      g.fillStyle = grd; g.fillRect(rx, ry, w, h);
      if (!k.label) return;
      const big = k.label.length === 1;
      const font = `${big ? 600 : 500} ${big ? 34 : 19}px Inter, Segoe UI, Arial, sans-serif`;
      [[g, LEGEND[k.kind]], [ge, '#fff']].forEach(([ctx, col]) => {
        ctx.font = font; ctx.fillStyle = col;
        if (big) { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(k.label, rx + w / 2, ry + h / 2 + 1); }
        else { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(k.label, rx + 22, ry + 24); }
      });
    });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const te = new THREE.CanvasTexture(ce); te.colorSpace = THREE.SRGBColorSpace;
    return { map: t, emissive: te, W, H };
  }

  function pcbTexture(keys) {
    const [c, g] = canvas(2048, 820);
    const sx = 2048 / 16.2, sz = 820 / 6.5;
    const P = (x, z) => [(x + 8.1) * sx, (z + 3.25) * sz];
    g.fillStyle = '#0d0c0e'; g.fillRect(0, 0, 2048, 820);
    // trilhas
    g.strokeStyle = 'rgba(160,120,60,0.22)'; g.lineWidth = 2;
    keys.forEach((k, i) => {
      const [x, y] = P(k.x, k.z);
      g.beginPath(); g.moveTo(x - 20, y + 18); g.lineTo(x - 20, y + 48); g.lineTo(x + 30 + (i % 3) * 8, y + 60); g.stroke();
    });
    for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(0, 30 + i * 30); g.bezierCurveTo(600, 30 + i * 30, 900, 400, 2048, 20 + i * 31); g.stroke(); }
    // pads dos switches
    keys.forEach((k) => {
      const [x, y] = P(k.x, k.z);
      g.fillStyle = '#c8a35c';
      [[-22, -12], [18, -26]].forEach(([dx, dy]) => { g.beginPath(); g.arc(x + dx, y + dy, 7, 0, 7); g.fill(); });
      g.fillStyle = '#050505'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill();
      g.strokeStyle = 'rgba(236,211,180,.35)'; g.lineWidth = 2; g.strokeRect(x - 32, y - 32, 64, 64);
      g.fillStyle = '#e8e2d8'; g.fillRect(x - 6, y + 22, 12, 7); // LED RGB
    });
    // chip e serigrafia
    g.fillStyle = '#16151a'; g.fillRect(940, 18, 150, 70); g.strokeStyle = '#c8a35c'; g.strokeRect(940, 18, 150, 70);
    g.fillStyle = 'rgba(236,211,180,.75)'; g.font = '600 22px JetBrains Mono, monospace';
    g.fillText('AETHERIS · ONYX-75 · REV 2.6 · HOT-SWAP · 8000Hz', 60, 800);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }

  function plateTexture(keys) {
    const [c, g] = canvas(2048, 820);
    const sx = 2048 / 16.2, sz = 820 / 6.5;
    g.fillStyle = '#b89a6e'; g.fillRect(0, 0, 2048, 820);
    for (let i = 0; i < 2600; i++) { // escovado
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,240,210' : '60,40,20'},${Math.random() * 0.08})`;
      g.fillRect(0, Math.random() * 820, 2048, 1 + Math.random() * 1.5);
    }
    keys.forEach((k) => {
      const x = (k.x + 8.1) * sx, y = (k.z + 3.25) * sz, s = 0.56 * sx;
      g.fillStyle = '#120d0a'; g.fillRect(x - s / 2, y - s / 2, s, s);
    });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }

  function radialTexture(inner, outer) {
    const [c, g] = canvas(256, 256);
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, inner); grd.addColorStop(1, outer);
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  function badgeTexture() {
    const [c, g] = canvas(512, 96);
    g.fillStyle = '#100d0e'; g.fillRect(0, 0, 512, 96);
    g.fillStyle = '#ECD3B4'; g.font = '700 46px Syne, Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.letterSpacing = '14px'; g.fillText('AETHERIS', 262, 50);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  /* ------------------------------ geometria ------------------------------ */
  function roundRect(s, x, y, w, h, r) {
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function slab(w, d, h, r, bevel = 0.03, hole = null) {
    const s = roundRect(new THREE.Shape(), -w / 2, -d / 2, w, d, r);
    if (hole) s.holes.push(roundRect(new THREE.Path(), -hole[0] / 2, -hole[1] / 2, hole[0], hole[1], hole[2]));
    const g = new THREE.ExtrudeGeometry(s, { depth: h - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
    g.rotateX(-Math.PI / 2);
    g.computeBoundingBox(); g.translate(0, -g.boundingBox.min.y, 0);
    return g;
  }

  function capGeometry(k, atlas) {
    const W = k.w - 0.12, D = 0.86;
    const g = new THREE.ExtrudeGeometry(roundRect(new THREE.Shape(), -W / 2, -D / 2, W, D, 0.1),
      { depth: 0.34, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.045, bevelSegments: 3, curveSegments: 4 });
    g.rotateX(-Math.PI / 2);
    g.computeBoundingBox();
    const bb = g.boundingBox, hx = (bb.max.x - bb.min.x) / 2, hz = (bb.max.z - bb.min.z) / 2, hy = bb.max.y - bb.min.y;
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i) - bb.min.y, z = pos.getZ(i);
      const t = y / hy;
      const kx = (hx - 0.085 * t) / hx, kz = (hz - 0.085 * t) / hz;
      // topo levemente côncavo
      const dish = t > 0.98 ? -0.025 * (1 - (z / hz) ** 2) : 0;
      pos.setXYZ(i, x * kx, y + dish, z * kz);
      const u = (k.reg.x + ((x - bb.min.x) / (2 * hx)) * k.reg.w) / atlas.W;
      const v = 1 - (k.reg.y + ((z - bb.min.z) / (2 * hz)) * k.reg.h) / atlas.H;
      uv.setXY(i, u, v);
    }
    pos.needsUpdate = true; uv.needsUpdate = true;
    return g;
  }

  function envMap(renderer) {
    const s = new THREE.Scene();
    const box = new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x070505, side: THREE.BackSide }));
    s.add(box);
    const panel = (w, h, col, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    panel(14, 6, 0xfff0dc, 0, 14, 4);       // softbox superior
    panel(6, 10, 0xd9c2a2, 13, 4, 6);       // rebatedor bege
    panel(8, 10, 0x9b0d2c, -13, 3, -6);     // contraluz bordô
    panel(20, 2, 0x3a2a22, 0, -2, -14);
    const pm = new THREE.PMREMGenerator(renderer);
    const tex = pm.fromScene(s, 0.04).texture;
    pm.dispose();
    s.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    return tex;
  }

  /* ------------------------------ montagem da cena ------------------------------ */
  function mount(section) {
    destroy();
    const cv = section.querySelector('[data-kb-canvas]');
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      section.classList.add('no-webgl');
      return false;
    }
    const mobile = matchMedia('(max-width: 899px)').matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !mobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.environment = envMap(renderer);
    const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 200);

    // luzes
    scene.add(new THREE.HemisphereLight(0xfff0e0, 0x12040a, 0.35));
    const key = new THREE.DirectionalLight(0xfff1e0, 2.4);
    key.position.set(7, 16, 9);
    key.castShadow = !mobile;
    Object.assign(key.shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, near: 1, far: 40 });
    key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xb3163a, 3.2); rim.position.set(-9, 6, -11); scene.add(rim);
    const under = new THREE.PointLight(0xc0143c, 0, 14, 1.6); under.position.set(0, 0.15, 1.5); scene.add(under);
    const sweep = new THREE.PointLight(0xf0d6b4, 0, 6, 2); scene.add(sweep);

    const root = new THREE.Group(); scene.add(root);

    // teclas
    const keys = [];
    ROWS.forEach((row, r) => {
      let cx = 0;
      row.forEach(([label, w, kind]) => {
        keys.push({ label, w, kind, r, x: -8 + cx + w / 2, z: -3 + r + 0.5 + (r === 0 ? -0.15 : 0) });
        cx += w;
      });
    });
    const knobPos = { x: -8 + 15.5, z: -3 + 0.5 - 0.15 };

    const atlas = keyAtlas(keys);
    const metalDark = new THREE.MeshStandardMaterial({ color: 0x151213, metalness: 0.85, roughness: 0.36 });
    const wine = new THREE.MeshStandardMaterial({ color: 0x72021a, metalness: 0.6, roughness: 0.35, emissive: 0x9b0d2c, emissiveIntensity: 0 });

    // chassi
    const kase = new THREE.Group();
    const bottom = new THREE.Mesh(slab(17.1, 7.3, 0.28, 0.5, 0.04), metalDark);
    const walls = new THREE.Mesh(slab(17.1, 7.3, 1.12, 0.5, 0.05, [16.3, 6.6, 0.18]), metalDark);
    const strip = new THREE.Mesh(slab(17.16, 7.36, 0.06, 0.52, 0), wine); strip.position.y = 0.06;
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.3), new THREE.MeshStandardMaterial({ map: badgeTexture(), metalness: 0.4, roughness: 0.4 }));
    badge.rotation.x = -Math.PI / 2; badge.position.set(5.6, 1.121, 3.47);
    [bottom, walls].forEach((m) => { m.castShadow = true; m.receiveShadow = true; });
    kase.add(bottom, walls, strip, badge);
    root.add(kase);

    // espuma / gasket
    const gasket = new THREE.Mesh(slab(16.2, 6.5, 0.13, 0.12, 0.02), new THREE.MeshStandardMaterial({ color: 0x2b2421, roughness: 0.95, metalness: 0 }));
    gasket.receiveShadow = true; root.add(gasket);

    // PCB
    const pcbMat = new THREE.MeshStandardMaterial({ map: pcbTexture(keys), roughness: 0.55, metalness: 0.25 });
    const pcb = new THREE.Mesh(slab(16.2, 6.5, 0.08, 0.1, 0.01), [pcbMat, new THREE.MeshStandardMaterial({ color: 0x0d0c0e })]);
    pcb.receiveShadow = true; pcb.castShadow = true; root.add(pcb);
    fixCapUV(pcb.geometry, 16.2, 6.5);

    // placa de latão
    const plateMat = new THREE.MeshStandardMaterial({ map: plateTexture(keys), metalness: 0.92, roughness: 0.32 });
    const plate = new THREE.Mesh(slab(16.2, 6.5, 0.07, 0.1, 0.01), [plateMat, new THREE.MeshStandardMaterial({ color: 0xa88a5e, metalness: 0.9, roughness: 0.35 })]);
    plate.receiveShadow = true; plate.castShadow = true; root.add(plate);
    fixCapUV(plate.geometry, 16.2, 6.5);

    // switches (instanciados)
    const n = keys.length;
    const swHouse = new THREE.InstancedMesh(new THREE.BoxGeometry(0.74, 0.3, 0.74), new THREE.MeshStandardMaterial({ color: 0x1a1718, roughness: 0.5, metalness: 0.1 }), n);
    const swTop = new THREE.InstancedMesh(new THREE.BoxGeometry(0.66, 0.14, 0.66), new THREE.MeshPhysicalMaterial({ color: 0x2a2224, roughness: 0.15, metalness: 0, transparent: true, opacity: 0.82, clearcoat: 1 }), n);
    const stemGeo = new THREE.BoxGeometry(0.28, 0.2, 0.09);
    const stemGeo2 = new THREE.BoxGeometry(0.09, 0.2, 0.28);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xa3102f, roughness: 0.4, emissive: 0x72021a, emissiveIntensity: 0.15 });
    const stemA = new THREE.InstancedMesh(stemGeo, stemMat, n);
    const stemB = new THREE.InstancedMesh(stemGeo2, stemMat, n);
    [swHouse, swTop, stemA, stemB].forEach((m) => { m.castShadow = !mobile; m.frustumCulled = false; root.add(m); });

    // keycaps
    const atlasMat = new THREE.MeshStandardMaterial({ map: atlas.map, roughness: 0.62, metalness: 0, emissiveMap: atlas.emissive, emissive: 0xe0a7a0, emissiveIntensity: 0 });
    const sideMat = {
      a: new THREE.MeshStandardMaterial({ color: COLORS.a, roughness: 0.66 }),
      m: new THREE.MeshStandardMaterial({ color: COLORS.m, roughness: 0.6 }),
      x: new THREE.MeshStandardMaterial({ color: COLORS.x, roughness: 0.5 }),
    };
    const rnd = mulberry(7);
    keys.forEach((k, i) => {
      const m = new THREE.Mesh(capGeometry(k, atlas), [atlasMat, sideMat[k.kind]]);
      m.castShadow = true; m.receiveShadow = true;
      k.mesh = m; k.i = i;
      // dispersão no estado desmontado
      k.ex = { x: (rnd() - 0.5) * 2.4 + k.x * 0.18, y: EX.cap + rnd() * 1.6 + (5 - k.r) * 0.25, z: (rnd() - 0.5) * 2.2 + k.z * 0.5 };
      k.rot = { x: (rnd() - 0.5) * 1.4, y: (rnd() - 0.5) * 1.2, z: (rnd() - 0.5) * 1.4 };
      k.t0 = SCHED.cap[0] + k.r * 0.27 + ((k.x + 8) / 16) * 0.3 + rnd() * 0.08;
      k.sw0 = SCHED.sw[0] + k.r * 0.14 + ((k.x + 8) / 16) * 0.12;
      k.swEx = { x: (rnd() - 0.5) * 0.8, z: (rnd() - 0.5) * 0.8, y: EX.sw + rnd() * 0.6 };
      root.add(m);
    });

    // knob
    const knob = new THREE.Group();
    const knobMat = new THREE.MeshStandardMaterial({ color: 0xcdb08a, metalness: 1, roughness: 0.22 });
    const kb = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.52, 64), knobMat);
    kb.position.y = 0.26; kb.castShadow = true;
    const kTop = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.04, 64), knobMat); kTop.position.y = 0.54;
    const kLine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.24), wine); kLine.position.set(0, 0.565, -0.16);
    knob.add(kb, kTop, kLine);
    root.add(knob);

    // sombra de contato e ondas de encaixe
    const shadowMat = new THREE.MeshBasicMaterial({ map: radialTexture('rgba(0,0,0,0.85)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false });
    const contact = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), shadowMat);
    contact.rotation.x = -Math.PI / 2; contact.position.y = -0.02; root.add(contact);
    const ringGeo = new THREE.RingGeometry(0.92, 1, 96);
    const rings = ['gasket', 'pcb', 'plate', 'sw', 'cap'].map((k) => {
      const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xc0183e, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.userData.k = k; root.add(m); return m;
    });

    R = {
      section, cv, renderer, scene, camera, root, keys, knob, knobPos, kase, gasket, pcb, plate, swHouse, swTop, stemA, stemB,
      atlasMat, wine, under, sweep, contact, shadowMat, rings, mobile, dummy: new THREE.Object3D(),
      pointer: { x: 0, y: 0, tx: 0, ty: 0 }, visible: true, raf: 0, static: false, t0: performance.now(),
    };

    R.onResize = () => resize();
    addEventListener('resize', R.onResize);
    R.ro = new ResizeObserver(() => resize());
    R.ro.observe(R.section);
    R.onPointer = (e) => { R.pointer.tx = e.clientX / innerWidth - 0.5; R.pointer.ty = e.clientY / innerHeight - 0.5; };
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', R.onPointer, { passive: true });
    R.io = new IntersectionObserver(([e]) => { R.visible = e.isIntersecting; });
    R.io.observe(section);
    resize();
    const loop = () => { R.raf = requestAnimationFrame(loop); if (R.visible) render(); };
    loop();
    return true;
  }

  // UV das tampas de uma laje = coordenadas planas normalizadas
  function fixCapUV(g, w, d) {
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, 1 - (p.getZ(i) + d / 2) / d);
    uv.needsUpdate = true;
  }

  function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function resize() {
    if (!R) return;
    const w = R.section.clientWidth, h = innerHeight;
    R.W = w; R.H = h;
    R.renderer.setSize(w, h, false);
    R.camera.aspect = w / h;
    R.wide = w / h > 1.1;
    R.camera.updateProjectionMatrix();
  }

  /* progresso de uma peça [início, fim] → 0..1 */
  const prog = (T, [a, b]) => clamp((T - a) / (b - a));

  // queda com gravidade + quique ao encaixar
  function fall(p, amp = 0.12) {
    if (p < CP) { const u = p / CP; return { k: 1 - u * u, b: 0 }; }
    const s = (p - CP) / (1 - CP);
    return { k: 0, b: amp * bounce(s), s };
  }

  function placeLayer(mesh, p, baseY, exY, t, i) {
    const f = fall(p);
    const idle = (1 - smooth(0, 0.25, p)) * state.intro;
    mesh.position.y = baseY + exY * f.k + f.b + Math.sin(t * 0.9 + i * 1.3) * 0.16 * idle;
    mesh.rotation.z = (Math.sin(i * 2.1) * 0.06) * f.k + Math.sin(t * 0.6 + i) * 0.02 * idle;
    mesh.rotation.x = (Math.cos(i * 1.7) * 0.08) * f.k;
    return f;
  }

  function render() {
    const T = state.T, t = (performance.now() - R.t0) / 1000;
    const r = R;
    const intro = state.intro;

    // chassi: sobe girando para a posição
    const pk = smooth(SCHED.kase[0], SCHED.kase[1], T);
    r.kase.position.y = lerp(EX.kase, 0, pk) + Math.sin(t * 0.8) * 0.1 * (1 - pk) * intro;
    r.kase.rotation.x = lerp(0.22, 0, pk); r.kase.rotation.z = lerp(-0.08, 0, pk);

    placeLayer(r.gasket, prog(T, SCHED.gasket), Y.gasket, EX.gasket, t, 1);
    placeLayer(r.pcb, prog(T, SCHED.pcb), Y.pcb, EX.pcb, t, 2);
    placeLayer(r.plate, prog(T, SCHED.plate), Y.plate, EX.plate, t, 3);

    // onda de "power on": teclas afundam em sequência
    const power = smooth(SCHED.power[0], SCHED.power[1], T);
    const waveX = lerp(-10, 10, clamp((T - SCHED.power[0]) / (SCHED.power[1] - SCHED.power[0])));
    const waveOn = T > SCHED.power[0] && T < SCHED.power[1] + 0.2 ? 1 : 0;

    const d = r.dummy;
    r.keys.forEach((k, i) => {
      // switch
      const ps = clamp((T - k.sw0) / 0.55);
      const fs = fall(ps, 0.06);
      const idleS = (1 - smooth(0, 0.25, ps)) * intro;
      const sy = Y.sw + k.swEx.y * fs.k + fs.b + Math.sin(t * 0.9 + i * 0.37) * 0.14 * idleS;
      const sxo = k.swEx.x * fs.k, szo = k.swEx.z * fs.k;
      const press = waveOn * Math.exp(-((k.x - waveX) ** 2) / 1.2) * 0.09;
      d.rotation.set(k.rot.x * fs.k * 0.4, k.rot.y * fs.k * 0.4, 0);
      d.position.set(k.x + sxo, sy + 0.15, k.z + szo); d.updateMatrix(); r.swHouse.setMatrixAt(i, d.matrix);
      d.position.y = sy + 0.37; d.updateMatrix(); r.swTop.setMatrixAt(i, d.matrix);
      d.position.y = sy + 0.5 - press; d.updateMatrix(); r.stemA.setMatrixAt(i, d.matrix); r.stemB.setMatrixAt(i, d.matrix);

      // keycap
      const pc = clamp((T - k.t0) / 0.55);
      const fc = fall(pc, 0.1);
      const idle = (1 - smooth(0, 0.25, pc)) * intro;
      const m = k.mesh;
      m.position.set(
        k.x + k.ex.x * fc.k,
        Y.cap + (k.ex.y) * fc.k + fc.b - press + Math.sin(t * 0.85 + i * 0.53) * 0.22 * idle,
        k.z + k.ex.z * fc.k,
      );
      m.rotation.set(ROW_TILT[k.r] * (1 - fc.k) + k.rot.x * fc.k + Math.sin(t * 0.5 + i) * 0.08 * idle, k.rot.y * fc.k, k.rot.z * fc.k);
    });
    [r.swHouse, r.swTop, r.stemA, r.stemB].forEach((im) => { im.instanceMatrix.needsUpdate = true; });

    // knob
    const pn = prog(T, SCHED.knob);
    const fn = fall(pn, 0.12);
    r.knob.position.set(r.knobPos.x + 1.2 * fn.k, Y.knob + EX.knob * fn.k + fn.b + Math.sin(t) * 0.2 * (1 - smooth(0, 0.25, pn)) * intro, r.knobPos.z - 0.6 * fn.k);
    r.knob.rotation.set(0.6 * fn.k, fn.k * 3 + power * Math.PI * 1.5, 0.3 * fn.k);

    // ondas de encaixe (anel bordô se expandindo quando cada camada assenta)
    r.rings.forEach((ring) => {
      const k = ring.userData.k;
      const range = k === 'sw' ? [SCHED.sw[1] - 0.5, SCHED.sw[1]] : k === 'cap' ? [SCHED.cap[1] - 0.45, SCHED.cap[1] + 0.05] : SCHED[k];
      const p = prog(T, range);
      const s = p < CP ? -1 : (p - CP) / (1 - CP);
      const a = s < 0 ? 0 : (1 - s) * (1 - s);
      ring.material.opacity = a * 0.9;
      ring.scale.set(9 + s * 4, 4 + s * 2.2, 1);
      ring.position.y = (Y[k] || 0.3) + 0.02;
      ring.visible = a > 0.001;
    });

    // energia: brilho das legendas, faixa e luz inferior
    r.atlasMat.emissiveIntensity = power * 0.55;
    r.wine.emissiveIntensity = power * 1.6;
    r.under.intensity = power * 22;
    r.sweep.intensity = waveOn * 14;
    r.sweep.position.set(waveX, 2.4, 0.5);

    const asm = smooth(0.4, 7.4, T);
    r.shadowMat.opacity = 0.25 + 0.6 * asm;

    camera(T, t, asm, power);
    r.renderer.render(r.scene, r.camera);
  }

  function camera(T, t, asm, power) {
    const r = R, wide = r.wide;
    const p = r.pointer;
    p.x += (p.tx - p.x) * 0.05; p.y += (p.ty - p.y) * 0.05;

    const c1 = smooth(0.3, 7.6, T), c2 = smooth(7.5, 8.9, T);
    // A: pilha explodida | B: teclado montado | C: plano final
    // No desktop a pilha começa menor, à direita do título, e desliza para o centro nas primeiras etapas
    const A = { tx: 0, ty: 6.2, tz: 0, phi: 1.22, th: -0.55, fitW: wide ? 25.5 : 21, fitH: wide ? 22 : 20, sx: wide ? 0.235 : 0, sy: wide ? 0.02 : 0.2 };
    const B = { tx: 0, ty: 0.7, tz: 0, phi: 0.98, th: -0.3, fitW: 19, fitH: 9, sx: 0, sy: wide ? 0.04 : 0.14 };
    const C = { tx: 0, ty: 0.7, tz: 0.3, phi: 0.82, th: 0.22, fitW: wide ? 23 : 18.5, fitH: 12, sx: 0, sy: wide ? 0.17 : 0.2 };
    if (r.static) Object.assign(B, { sx: wide ? 0.27 : 0, sy: wide ? 0 : 0.18, phi: 0.9, th: -0.35, fitW: 25 });
    const P = {};
    Object.keys(A).forEach((k) => { P[k] = lerp(lerp(A[k], B[k], c1), C[k], r.static ? 0 : c2); });
    if (!r.static) {
      const c0 = smooth(0.1, 2.8, T); // centralização mais rápida que a montagem
      P.sx = lerp(lerp(A.sx, B.sx, c0), C.sx, c2);
    }

    const fov = (r.camera.fov * Math.PI) / 180;
    const tanV = Math.tan(fov / 2), tanH = tanV * r.camera.aspect;
    const fill = wide ? 0.74 : 0.92;
    let dist = Math.max(P.fitH / 2 / tanV, P.fitW / 2 / tanH) / fill;
    dist *= 1 - 0.04 * power;
    const drift = r.static ? 0 : Math.sin(t * 0.18) * 0.04;
    const th = P.th + drift + p.x * 0.12, phi = P.phi + p.y * 0.06;
    const intro = state.intro;
    dist *= lerp(1.25, 1, intro);

    r.camera.position.set(
      P.tx + dist * Math.sin(phi) * Math.sin(th),
      P.ty + dist * Math.cos(phi),
      P.tz + dist * Math.sin(phi) * Math.cos(th),
    );
    r.camera.lookAt(P.tx, P.ty, P.tz);
    r.camera.setViewOffset(r.W, r.H, -P.sx * r.W, P.sy * r.H, r.W, r.H);
  }

  function setStatic(on) {
    if (!R) return;
    R.static = on;
    if (on) { state.T = 10; state.intro = 1; }
  }

  function destroy() {
    if (!R) return;
    cancelAnimationFrame(R.raf);
    removeEventListener('resize', R.onResize);
    R.ro.disconnect();
    removeEventListener('pointermove', R.onPointer);
    R.io.disconnect();
    const seen = new Set();
    R.scene.traverse((o) => {
      if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
      [].concat(o.material || []).forEach((m) => {
        if (seen.has(m)) return; seen.add(m);
        ['map', 'emissiveMap'].forEach((k) => m[k] && m[k].dispose());
        m.dispose();
      });
    });
    if (R.scene.environment) R.scene.environment.dispose();
    R.renderer.dispose();
    R = null;
    state.T = 0; state.intro = 0;
  }

  return { mount, destroy, setStatic, state, STEPS, get ready() { return !!R; } };
})();
