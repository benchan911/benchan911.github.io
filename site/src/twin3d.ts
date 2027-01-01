import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// A 3D Benjamin, modelled in code. Units: the head is about 2 tall, centred on 0,0,0.

const { smoothstep, lerp } = THREE.MathUtils;
const mat = (color: string, roughness = 0.6, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, ...extra });

const skin = () => mat('#f8cbaa', 0.6, { sheen: 0.3, sheenColor: new THREE.Color('#ff9a80'), sheenRoughness: 0.5 });

/** Shapes a unit sphere into a head: an oval face with a defined jaw and chin. */
function shapeHead(v: THREE.Vector3) {
  const { y } = v;
  const jaw = smoothstep(-y, 0.15, 1);
  const full = y < 0 ? Math.max(1 - y * y, 0.02) ** -0.13 : 1; // a fuller lower face than a plain sphere
  const cheek = 0.025 * Math.exp(-((y + 0.12) ** 2) / 0.05);
  const front = Math.max(v.z, 0);
  v.x *= (0.85 * (1 - 0.1 * jaw) + cheek) * full;
  v.z = v.z * 0.9 * (1 - 0.1 * jaw) * full + front * 0.1 * jaw; // chin sits a little forward
  v.y *= 1.12;
  return v;
}

/** A lock of hair (or a brow): a flat, tapered ribbon along a curve. */
function lock(points: THREE.Vector3[], width: number, thickness: number) {
  const curve = new THREE.CatmullRomCurve3(points), n = 28, m = 14;
  const position: number[] = [], index: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, at = curve.getPoint(t), along = curve.getTangent(t);
    const up = at.clone().normalize();
    const side = new THREE.Vector3().crossVectors(along, up).normalize();
    up.crossVectors(side, along).normalize();
    const size = Math.max(0.001, Math.sin(Math.PI * lerp(0.06, 1, t ** 0.9)) ** 0.55);
    for (let k = 0; k <= m; k++) {
      const a = (k / m) * Math.PI * 2;
      const p = at.clone().addScaledVector(side, Math.cos(a) * width * size).addScaledVector(up, Math.sin(a) * thickness * size);
      position.push(p.x, p.y, p.z);
      if (i < n && k < m) { const q = i * (m + 1) + k; index.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function reshape(geometry: THREE.BufferGeometry, fn: (v: THREE.Vector3) => void) {
  const p = geometry.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); }
  geometry.computeVertexNormals();
  return geometry;
}

function add(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, at = [0, 0, 0], scale = [1, 1, 1], turn = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(at[0], at[1], at[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.rotation.set(turn[0], turn[1], turn[2]);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function buildHead() {
  const head = new THREE.Group();
  const skinMat = skin(), hairMat = mat('#17131c', 0.5, { sheen: 0.7, sheenColor: new THREE.Color('#7d6a96'), sheenRoughness: 0.4, side: THREE.DoubleSide });
  const face = add(head, reshape(new THREE.SphereGeometry(1, 128, 128), shapeHead), skin());
  // Warmth in the cheeks and nose, painted into the skin.
  const at = face.geometry.attributes.position, tint: number[] = [];
  for (let i = 0; i < at.count; i++) {
    const x = Math.abs(at.getX(i)), y = at.getY(i), glow = at.getZ(i) > 0
      ? 0.8 * Math.exp(-((x - 0.47) ** 2 + (y + 0.2) ** 2) / 0.035) + 0.5 * Math.exp(-(x ** 2 + (y + 0.17) ** 2) / 0.015) : 0;
    tint.push(1, 1 - 0.13 * glow, 1 - 0.14 * glow);
  }
  face.geometry.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  (face.material as THREE.MeshPhysicalMaterial).vertexColors = true;
  face.castShadow = face.receiveShadow = false;
  add(head, face.geometry, skinMat, [0, 0, 0], [0.88, 0.88, 0.88]); // casts the shadow on his shirt
  face.updateMatrixWorld();

  // Finds the front of the face, so features can sit on it.
  const ray = new THREE.Raycaster();
  const surface = (x: number, y: number) => {
    ray.set(new THREE.Vector3(x, y, 4), new THREE.Vector3(0, 0, -1));
    return ray.intersectObject(face)[0]?.point.z ?? 0;
  };
  const onFace = (x: number, y: number, lift: number) => new THREE.Vector3(x, y, surface(x, y) + lift);

  for (const s of [-1, 1]) {
    add(head, new THREE.SphereGeometry(1, 32, 32), skinMat, [s * 0.86, -0.06, -0.08], [0.07, 0.18, 0.12], [0, s * 0.35, s * -0.14]).castShadow = false;
    add(head, new THREE.SphereGeometry(1, 24, 24), mat('#e8a88c', 0.7), [s * 0.9, -0.05, -0.04], [0.035, 0.11, 0.065], [0, s * 0.35, s * -0.14]).castShadow = false;
  }

  // Hair: a close-cut cap whose lower edge sinks into the head...
  add(head, reshape(new THREE.SphereGeometry(1, 160, 120), (v) => {
    const side = Math.abs(Math.atan2(v.x, v.z));
    const edge = side < 1.35 ? lerp(0.6, 0.12, smoothstep(side, 0.6, 1.2)) : lerp(0.12, -0.5, smoothstep(side, 1.55, 2.3));
    const over = smoothstep(v.y, edge - 0.03, edge + 0.08);
    shapeHead(v).multiplyScalar(lerp(0.94, 1.03 + 0.07 * smoothstep(v.y, 0.3, 0.95), over));
  }), hairMat);
  // ...then soft locks swept from the parting, up and across the forehead.
  const scalp = (x: number, z: number, lift: number) => {
    const y = Math.sqrt(Math.max(0.05, 1 - (x / 0.85) ** 2 - (z / 0.9) ** 2)) * 1.12;
    return new THREE.Vector3(x, y, z).multiplyScalar(lift);
  };
  const LOCKS = 9;
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < LOCKS; i++) {
      const u = i / (LOCKS - 1), x = lerp(0.47, -0.5, u) + layer * 0.05, wobble = Math.sin(i * 2.4 + layer * 1.7);
      const back = -0.45 + layer * 0.16, rise = 1.13 + 0.05 * wobble + 0.07 * Math.sin(u * Math.PI);
      add(head, lock([
        scalp(x * 0.75 + 0.06, back, 1.04),
        scalp(x * 0.9, back + 0.42, rise),
        scalp(x * 0.95 - 0.05, 0.5 - layer * 0.1, rise + 0.05),
        scalp(x * 0.98 - 0.17, 0.68 - layer * 0.14, 1.15 + 0.03 * wobble),
      ], 0.15, 0.075), hairMat);
    }
  }

  const brows = [-1, 1].map((s) => add(head, lock([
    onFace(s * 0.14, 0.235, 0.012), onFace(s * 0.27, 0.275, 0.014), onFace(s * 0.41, 0.28, 0.012), onFace(s * 0.54, 0.225, 0.006),
  ], 0.038, 0.022), hairMat));

  const eyes = [-1, 1].map((s) => {
    const socket = new THREE.Group();
    socket.position.set(s * 0.325, 0.045, surface(0.325, 0.045) - 0.1);
    socket.scale.set(1.12, 0.94, 1);
    head.add(socket);
    const ball = new THREE.Group();
    socket.add(ball);
    add(ball, new THREE.SphereGeometry(0.15, 40, 40), mat('#fdfaf8', 0.18, { clearcoat: 1 })).castShadow = false;
    add(ball, new THREE.SphereGeometry(0.088, 40, 40), mat('#4a2a1a', 0.25, { clearcoat: 1 }), [0, 0, 0.082], [0.9, 1.06, 0.83]);
    add(ball, new THREE.SphereGeometry(0.048, 32, 32), mat('#0d0706', 0.1, { clearcoat: 1 }), [0, 0, 0.117], [0.9, 1.06, 0.83]);
    const glint = new THREE.MeshBasicMaterial({ color: '#fff' });
    add(ball, new THREE.SphereGeometry(0.019, 12, 12), glint, [-0.03, 0.04, 0.143]).castShadow = false;
    add(ball, new THREE.SphereGeometry(0.009, 12, 12), glint, [0.03, -0.03, 0.148]).castShadow = false;
    const lid = add(socket, new THREE.SphereGeometry(0.163, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), skinMat);
    add(lid, new THREE.TorusGeometry(0.162, 0.0125, 10, 48), hairMat, [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    return { ball, lid };
  });

  // Nose: a soft bridge, a tip and two small wings.
  add(head, new THREE.SphereGeometry(1, 32, 32), skinMat, [0, -0.06, surface(0, -0.06) - 0.045], [0.07, 0.19, 0.075], [-0.16, 0, 0]).castShadow = false;
  add(head, new THREE.SphereGeometry(1, 32, 32), skinMat, [0, -0.175, surface(0, -0.175) + 0.005], [0.083, 0.07, 0.09]);
  for (const s of [-1, 1]) add(head, new THREE.SphereGeometry(1, 24, 24), skinMat, [s * 0.068, -0.19, surface(0.068, -0.19) - 0.012], [0.05, 0.042, 0.055]).castShadow = false;

  // Smile, wrapped onto the face.
  const MOUTH = -0.43;
  const mouth = new THREE.Group();
  mouth.position.y = MOUTH;
  head.add(mouth);
  const patch = (top: (u: number) => number, bottom: (u: number) => number, half: number, lift: number, material: THREE.Material) => {
    add(mouth, reshape(new THREE.PlaneGeometry(1, 1, 48, 14), (v) => {
      const x = v.x * 2 * half, y = lerp(bottom(x / half), top(x / half), v.y + 0.5);
      v.set(x, y, surface(x, y + MOUTH) + lift);
    }), material).castShadow = false;
  };
  const HALF = 0.25;
  const upper = (u: number) => 0.06 * u * u, lower = (u: number) => upper(u) - 0.125 * Math.sqrt(Math.max(0, 1 - u * u));
  patch(upper, lower, HALF, 0.006, mat('#5e1a26', 0.5));
  patch((u) => upper(u) - 0.004, (u) => lerp(upper(u), lower(u), 0.74), HALF * 0.94, 0.013, mat('#ffffff', 0.25, { clearcoat: 0.6 }));
  const lip = (edge: (u: number) => number, reach: number, width: number) => {
    const points: THREE.Vector3[] = [];
    for (let i = -10; i <= 10; i++) { const u = (i / 10) * reach; points.push(new THREE.Vector3(u * HALF, edge(u), surface(u * HALF, edge(u) + MOUTH) + 0.006)); }
    add(mouth, lock(points, width, 0.02), mat('#d98378', 0.45, { sheen: 0.4, sheenColor: new THREE.Color('#ffb3a8') })).castShadow = false;
  };
  lip((u) => upper(u) + 0.008, 1.06, 0.019);
  lip((u) => lower(u) - 0.008, 0.9, 0.027);
  return { head, eyes, brows, mouth };
}

function buildBody() {
  const body = new THREE.Group();
  const shirt = mat('#1d1629', 0.85, { sheen: 1, sheenColor: new THREE.Color('#7a5fb0'), sheenRoughness: 0.5 });
  const trim = mat('#2b203d', 0.85, { side: THREE.DoubleSide, sheen: 1, sheenColor: new THREE.Color('#8f74c4') });
  const skinMat = skin();

  add(body, new THREE.CylinderGeometry(0.31, 0.38, 0.9, 48), skinMat, [0, -1.12, -0.08]);
  const profile = [[0.34, 0], [0.5, -0.06], [0.82, -0.17], [1.08, -0.34], [1.2, -0.58], [1.18, -1], [1.12, -1.5], [1.1, -2.1]];
  const curve = new THREE.SplineCurve(profile.map(([x, y]) => new THREE.Vector2(x, y)));
  const outline = curve.getPoints(48).reverse();
  // How far forward the chest is at a given height.
  const chest = (y: number) => outline.reduce((a, b) => (Math.abs(b.y - 1.2 - y) < Math.abs(a.y - 1.2 - y) ? b : a)).x * 0.62 - 0.08;
  add(body, new THREE.LatheGeometry(outline, 72), shirt, [0, -1.2, -0.08], [1, 1, 0.62]);

  // Collar: a band that opens at the front, with two points.
  for (const s of [-1, 1]) {
    const flap = new THREE.PlaneGeometry(1, 1, 30, 10);
    add(body, reshape(flap, (v) => {
      const t = v.x + 0.5, k = 0.5 - v.y; // t: back to front, k: top to bottom
      const a = lerp(Math.PI, 0.3, t);
      const drop = lerp(0.2, 0.44, t ** 3), out = lerp(0.41, 0.62, k ** 0.8);
      const r = out + 0.02 * Math.sin(k * Math.PI);
      v.set(s * Math.sin(a) * r, lerp(-1.0, -1.17, t) - k * drop, Math.cos(a) * r * 0.86 - 0.06 + k * 0.1 * t);
    }), trim);
  }
  add(body, reshape(new THREE.BoxGeometry(0.17, 0.7, 0.05, 2, 24, 1), (v) => { v.y -= 1.8; v.z += chest(v.y); }), trim);
  for (const y of [-1.68, -1.94]) add(body, new THREE.CylinderGeometry(0.032, 0.032, 0.03, 20), mat('#34e5a0', 0.35), [0, y, chest(y) + 0.03], [1, 1, 1], [Math.PI / 2, 0, 0]);

  // His arm on the left of the picture hangs down; the other waves.
  add(body, new THREE.CapsuleGeometry(0.33, 0.8, 12, 32), shirt, [-1.06, -2.28, -0.08], [1, 1, 0.95], [0, 0, -0.16]);
  add(body, new THREE.CapsuleGeometry(0.32, 0.36, 12, 32), shirt, [1.06, -2.1, -0.06], [1, 1, 0.95], [0, 0, 0.5]);

  const arm = new THREE.Group();
  arm.position.set(1.24, -2.2, 0.1);
  body.add(arm);
  add(arm, new THREE.CapsuleGeometry(0.155, 0.86, 12, 28), skinMat, [0.14, 0.45, 0.05], [1, 1, 1], [0, 0, -0.22]);
  const hand = new THREE.Group();
  hand.position.set(0.28, 1.02, 0.06);
  hand.rotation.z = -0.12;
  arm.add(hand);
  add(hand, new THREE.SphereGeometry(1, 32, 32), skinMat, [0, 0.1, 0], [0.2, 0.22, 0.1]);
  for (const [x, y, l, turn] of [[-0.135, 0.34, 0.15, 0.24], [-0.045, 0.39, 0.19, 0.07], [0.05, 0.385, 0.18, -0.09], [0.14, 0.32, 0.13, -0.28]])
    add(hand, new THREE.CapsuleGeometry(0.05, l, 8, 18), skinMat, [x, y, 0], [1, 1, 1], [0, 0, turn]);
  add(hand, new THREE.CapsuleGeometry(0.055, 0.14, 8, 18), skinMat, [-0.21, 0.1, 0.03], [1, 1, 1], [0, 0, 0.85]);
  return { body, arm, hand };
}

export interface Twin3D { talk(): void; dispose(): void }

/** Draws the twin into a canvas. Throws if the browser has no WebGL. */
export function createTwin(canvas: HTMLCanvasElement, still: boolean): Twin3D {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  const studio = new THREE.PMREMGenerator(renderer);
  const room = studio.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.45;
  studio.dispose();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  camera.position.set(0.16, -0.35, 9.1);
  camera.lookAt(0.16, -0.56, 0);

  scene.add(new THREE.HemisphereLight('#ffffff', '#e2cfe8', 1.5));
  const key = new THREE.DirectionalLight('#fff4e6', 2);
  key.position.set(-3, 4, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  key.shadow.normalBias = 0.05;
  key.shadow.bias = -0.002;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -4 });
  scene.add(key);
  const fill = new THREE.DirectionalLight('#ffffff', 0.7);
  fill.position.set(3, 0.5, 6);
  scene.add(fill);
  const glow = new THREE.DirectionalLight('#4dffb8', 2.2);
  glow.position.set(-5, 1, -2.5);
  scene.add(glow);
  const rim = new THREE.DirectionalLight('#b48cff', 4);
  rim.position.set(4, 2.5, -3.5);
  scene.add(rim);

  const person = new THREE.Group();
  const { head, eyes, brows, mouth } = buildHead();
  const { body, arm, hand } = buildBody();
  const neck = new THREE.Group(); // the head turns about the neck
  neck.position.y = -0.9;
  head.position.y = 0.9;
  neck.scale.setScalar(0.92);
  neck.add(head);
  person.add(neck, body);
  scene.add(person);

  const look = { x: 0, y: 0 }, now = { x: 0, y: 0 };
  let turn = 0, spin = 0, dragging = false, lastX = 0, talkUntil = 0, frame = 0, visible = true;
  const start = performance.now();

  const pose = (ms: number) => {
    const t = (ms - start) / 1000;
    now.x += (look.x - now.x) * 0.08;
    now.y += (look.y - now.y) * 0.08;
    if (!dragging) spin *= 0.95; // drifts back to face the visitor
    turn += (spin - turn) * 0.2;
    person.rotation.y = turn;
    neck.rotation.set(now.y * 0.22, now.x * 0.42, still ? 0 : Math.sin(t * 0.9) * 0.025);
    body.scale.y = still ? 1 : 1 + Math.sin(t * 1.7) * 0.004;
    const blinkAt = t % 4.2, shut = still ? 0 : Math.max(0, 1 - Math.abs(blinkAt - 4) / 0.09);
    for (const { ball, lid } of eyes) {
      ball.rotation.set(now.y * 0.3, now.x * 0.4, 0);
      lid.rotation.x = lerp(-0.6, 0.95, shut);
    }
    const waving = still ? 0 : smoothstep(t, 0.3, 0.8) * (1 - smoothstep(t, 4.2, 5)) + (ms < talkUntil ? 0.35 : 0);
    arm.rotation.z = Math.sin(t * 7) * 0.2 * waving;
    hand.rotation.z = -0.12 + Math.sin(t * 7 - 0.6) * 0.16 * waving;
    const talking = ms < talkUntil;
    mouth.scale.y = talking ? 0.75 + 0.3 * Math.sin(t * 19) : 1;
    for (const b of brows) b.position.y = talking ? 0.03 : 0;
  };
  const draw = (ms: number) => { pose(ms); renderer.render(scene, camera); };
  const loop = (ms: number) => { draw(ms); frame = requestAnimationFrame(loop); };
  const resume = () => { cancelAnimationFrame(frame); if (!still && visible) frame = requestAnimationFrame(loop); };

  const size = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw(performance.now());
  });
  size.observe(canvas);
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; resume(); });
  seen.observe(canvas);

  const onMove = (e: PointerEvent) => {
    if (dragging) { spin += (e.clientX - lastX) * 0.012; lastX = e.clientX; }
    const box = canvas.getBoundingClientRect();
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    if (!still) {
      look.x = clamp((e.clientX - box.left - box.width / 2) / 420);
      look.y = clamp((e.clientY - box.top - box.height * 0.4) / 420);
    } else if (dragging) { turn = spin; draw(performance.now()); }
  };
  const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); };
  const onUp = () => { dragging = false; spin = Math.atan2(Math.sin(spin), Math.cos(spin)); };
  addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('pointerdown', onDown);
  addEventListener('pointerup', onUp);
  addEventListener('pointercancel', onUp);

  return {
    talk() { if (!still) talkUntil = performance.now() + 1600; },
    dispose() {
      cancelAnimationFrame(frame);
      size.disconnect(); seen.disconnect();
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
      room.dispose();
      renderer.dispose();
    },
  };
}
