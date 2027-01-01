import * as THREE from 'three';

// A 3D Benjamin, modelled in code. Units: the head is about 2 tall, centred on 0,0,0.

const { smoothstep, lerp } = THREE.MathUtils;
const mat = (color: string, roughness = 0.6, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, ...extra });

const skin = () => mat('#f8cbaa', 0.6, { sheen: 0.3, sheenColor: new THREE.Color('#ff9a80'), sheenRoughness: 0.5 });

/** Shapes a unit sphere into a head: taller than wide, with a soft jaw. */
function shapeHead(v: THREE.Vector3) {
  const jaw = smoothstep(-v.y, 0.1, 1);
  const full = v.y < 0 ? Math.max(1 - v.y * v.y, 0.02) ** -0.2 : 1; // a fuller lower face than a plain sphere
  const cheek = Math.exp(-((v.y + 0.25) ** 2) / 0.08) * 0.04;
  v.x *= (0.9 * (1 - 0.12 * jaw) + cheek) * full;
  v.z *= 0.9 * (1 - 0.06 * jaw) * full;
  v.y *= 1.08;
  return v;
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

const tube = (points: number[][], radius: number) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z))), 24, radius, 12);

function buildHead() {
  const head = new THREE.Group();
  const skinMat = skin(), hairMat = mat('#1d181d', 0.42, { sheen: 0.6, sheenColor: new THREE.Color('#6a6072'), side: THREE.DoubleSide });
  const face = add(head, reshape(new THREE.SphereGeometry(1, 96, 96), shapeHead), skinMat);
  face.updateMatrixWorld();
  // A slightly smaller head casts the shadow, so the face doesn't speckle itself.
  face.castShadow = false;
  add(head, face.geometry, skinMat, [0, 0, 0], [0.93, 0.93, 0.93]);

  // Finds the front of the face, so features can sit on it.
  const ray = new THREE.Raycaster();
  const surface = (x: number, y: number) => {
    ray.set(new THREE.Vector3(x, y, 4), new THREE.Vector3(0, 0, -1));
    return ray.intersectObject(face)[0]?.point.z ?? 0;
  };
  const onFace = (points: number[][], lift: number) => points.map(([x, y]) => [x, y, surface(x, y) + lift]);

  for (const s of [-1, 1]) {
    add(head, new THREE.SphereGeometry(1, 32, 32), skinMat, [s * 0.9, -0.08, -0.05], [0.1, 0.2, 0.15], [0, s * 0.3, s * -0.12]);
    add(head, new THREE.SphereGeometry(1, 24, 24), mat('#e3a283', 0.7), [s * 0.955, -0.07, 0.0], [0.05, 0.12, 0.08], [0, s * 0.3, s * -0.12]);
  }

  // Hair: a close cap whose lower edge sinks into the head, then loose clumps on top.
  add(head, reshape(new THREE.SphereGeometry(1, 160, 120), (v) => {
    const side = Math.abs(Math.atan2(v.x, v.z));
    const edge = side < 1.35 ? lerp(0.56, 0.1, smoothstep(side, 0.55, 1.2)) : lerp(0.1, -0.5, smoothstep(side, 1.5, 2.3));
    const over = smoothstep(v.y, edge - 0.03, edge + 0.07);
    const strands = 0.012 * Math.sin(side * 34 + v.y * 9);
    shapeHead(v).multiplyScalar(lerp(0.94, 1.055 + 0.07 * smoothstep(v.y, 0.3, 1) + strands, over));
  }), hairMat);

  const clumpShape = reshape(new THREE.SphereGeometry(1, 20, 20), (v) => {
    const t = (v.y + 1) / 2;
    v.x *= 1 - 0.5 * t; v.z *= 1 - 0.5 * t; v.x += 0.3 * t * t;
  });
  const clump = (at: number[], dir: number[], length: number, width: number, roll: number) => {
    const m = add(head, clumpShape, hairMat, at, [width, length, width * 0.6]);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize())
      .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), roll));
  };
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let ring = 0; ring < 5; ring++) {
    const n = 4 + ring * 4, polar = 0.1 + ring * 0.2;
    for (let i = 0; i < n; i++) {
      const a = ((i + rand() * 0.6) / n) * Math.PI * 2;
      const d = [Math.sin(polar) * Math.sin(a), Math.cos(polar), Math.sin(polar) * Math.cos(a)];
      const at = shapeHead(new THREE.Vector3(...d)).multiplyScalar(1.06);
      clump(at.toArray(), [d[0] * 0.8 - 0.75 + rand() * 0.5, 0.06 + rand() * 0.3, d[2] * 0.4 + 0.4], 0.3 + rand() * 0.08, 0.17, rand() * 0.8 - 0.4);
    }
  }
  // Fringe, swept to one side.
  for (const [x, y, dx, dy, l] of [[0.42, 0.72, -0.5, -0.35, 0.27], [0.24, 0.78, -0.8, -0.4, 0.3], [0.04, 0.8, -0.9, -0.42, 0.3], [-0.16, 0.77, -0.9, -0.5, 0.28], [-0.36, 0.7, -0.7, -0.6, 0.25], [0.56, 0.62, 0.35, -0.6, 0.2], [-0.54, 0.6, -0.35, -0.8, 0.22]])
    clump([x, y, surface(x, y) + 0.03], [dx, dy, 0.25], l, 0.15, 0);

  const brows = [-1, 1].map((s) => {
    const points = onFace([[s * 0.16, 0.245], [s * 0.34, 0.275], [s * 0.53, 0.235]], 0.015);
    const brow = add(head, tube(points, 0.036), hairMat);
    for (const end of [points[0], points[2]]) add(brow, new THREE.SphereGeometry(0.036, 16, 16), hairMat, end);
    return brow;
  });

  const eyes = [-1, 1].map((s) => {
    const socket = new THREE.Group();
    socket.position.set(s * 0.33, 0.035, surface(0.33, 0.035) - 0.085);
    head.add(socket);
    const ball = new THREE.Group();
    socket.add(ball);
    add(ball, new THREE.SphereGeometry(0.145, 32, 32), mat('#fffaf5', 0.2, { clearcoat: 1 }));
    add(ball, new THREE.SphereGeometry(0.086, 32, 32), mat('#2b1a13', 0.15, { clearcoat: 1 }), [0, 0, 0.088], [1, 1, 0.75]);
    add(ball, new THREE.SphereGeometry(0.02, 12, 12), new THREE.MeshBasicMaterial({ color: '#fff' }), [0.032, 0.036, 0.148]);
    const lid = add(socket, new THREE.SphereGeometry(0.158, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), skin());
    add(lid, new THREE.TorusGeometry(0.157, 0.011, 10, 40), hairMat, [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    return { ball, lid };
  });

  add(head, new THREE.SphereGeometry(1, 32, 32), skinMat, [0, -0.16, surface(0, -0.16) - 0.005], [0.1, 0.08, 0.1]);
  for (const s of [-1, 1]) add(head, new THREE.SphereGeometry(1, 24, 24), skinMat, [s * 0.075, -0.175, surface(0.075, -0.175) - 0.02], [0.055, 0.045, 0.055]);

  // Smile, wrapped onto the face.
  const mouth = new THREE.Group();
  mouth.position.y = -0.4;
  head.add(mouth);
  const patch = (top: (x: number) => number, bottom: (x: number) => number, half: number, lift: number, material: THREE.Material) => {
    const g = new THREE.PlaneGeometry(1, 1, 40, 14);
    add(mouth, reshape(g, (v) => {
      const x = v.x * 2 * half, y = lerp(bottom(x / half), top(x / half), v.y + 0.5);
      v.set(x, y, surface(x, y - 0.4) + lift);
    }), material).castShadow = false;
  };
  const corner = (u: number) => 0.075 * u * u;
  patch(corner, (u) => corner(u) - 0.2 * Math.sqrt(Math.max(0, 1 - u * u)), 0.29, 0.006, mat('#6d1f24', 0.5));
  patch((u) => corner(u) - 0.006, (u) => corner(u) - 0.1 * Math.sqrt(Math.max(0, 1 - u * u)), 0.265, 0.014, mat('#fffdf8', 0.25, { clearcoat: 0.6 }));
  const lip: number[][] = [];
  for (let i = -8; i <= 8; i++) { const u = i / 8; lip.push([u * 0.3, corner(u) + 0.004, surface(u * 0.3, corner(u) - 0.396) + 0.006]); }
  add(mouth, tube(lip, 0.013), mat('#c9755f', 0.5));

  return { head, eyes, brows, mouth };
}

function buildBody() {
  const body = new THREE.Group();
  const shirt = mat('#5d4738', 0.9, { sheen: 1, sheenColor: new THREE.Color('#a98a72'), sheenRoughness: 0.6 });
  const trim = mat('#6e5544', 0.9, { side: THREE.DoubleSide, sheen: 1, sheenColor: new THREE.Color('#b3947c') });
  const skinMat = skin();

  add(body, new THREE.CylinderGeometry(0.34, 0.4, 0.75, 40), skinMat, [0, -1.12, -0.08]);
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
  for (const y of [-1.68, -1.94]) add(body, new THREE.CylinderGeometry(0.032, 0.032, 0.03, 20), mat('#2f231b', 0.3), [0, y, chest(y) + 0.03], [1, 1, 1], [Math.PI / 2, 0, 0]);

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
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  camera.position.set(0.16, -0.3, 9.6);
  camera.lookAt(0.16, -0.48, 0);

  scene.add(new THREE.HemisphereLight('#ffffff', '#e6c9b5', 2.2));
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
  const rim = new THREE.DirectionalLight('#ffffff', 2.5);
  rim.position.set(4, 2.5, -3.5);
  scene.add(rim);

  const person = new THREE.Group();
  const { head, eyes, brows, mouth } = buildHead();
  const { body, arm, hand } = buildBody();
  const neck = new THREE.Group(); // the head turns about the neck
  neck.position.y = -0.9;
  head.position.y = 0.9;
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
      renderer.dispose();
    },
  };
}
