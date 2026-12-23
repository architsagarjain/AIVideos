import * as THREE from 'three';
import {random} from 'remotion';
import {BAR, C} from './theme';
import {type Build} from './Three';
import {type3D} from './type3d';
import {india, mapCamera} from './india';
import {inOut, inn, io, mix, out, seg} from './ui';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const shake = (t: number, at: number, amp: number) => (t < at ? 0 : amp * Math.exp(-(t - at) / 6) * Math.sin((t - at) * 1.9));
const light = (key: THREE.DirectionalLight, x: number, y: number) => {
  key.position.set(x - 3.2, y + 5.5, 6.5);
  key.target.position.set(x, y, -0.8);
  const c = key.shadow.camera;
  c.left = c.bottom = -4;
  c.right = c.top = 4;
  c.near = 1;
  c.far = 16;
  c.updateProjectionMatrix();
};

// Steel cables that carry the numerals, one per character.
const hang = (o: THREE.Object3D) => {
  const steel = new THREE.MeshPhysicalMaterial({color: '#39414f', metalness: 0.6, roughness: 0.35});
  o.children.forEach((m) => {
    const g = (m as THREE.Mesh).geometry;
    g.computeBoundingBox();
    const b = g.boundingBox!;
    const y = b.max.y - (b.max.x - b.min.x > 0.9 && b.max.y < 1.4 ? 0.5 : 0.08);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 4, 8), steel);
    c.position.set(0, y + 2, (b.min.z + b.max.z) / 2);
    m.add(c);
  });
  return o;
};

// --- 2026, from a macro glide to the full monument
export const opening: Build = ({scene, camera, font, paint, key, wall}) => {
  wall.visible = false;
  const m = paint(C.orange, 0.26);
  const a = type3D(font, '20', 1.95, 1.2, 0.4, m);
  const b = type3D(font, '26', 1.95, 1.2, 0.4, m);
  a.position.set(0, 1.34, -0.95);
  b.position.set(0, 0.05, -0.95);
  scene.add(a, b);
  light(key, 0, 1.3);
  const P = [V(-1.25, 2.3, 0.35), V(0.15, 1.75, 0.95), V(0.0, 1.22, 6.9)];
  const L = [V(0.1, 1.9, -0.7), V(0.45, 1.15, -0.7), V(0, 1.12, -0.7)];
  return (t) => {
    const p1 = seg(t, -8, 82, (x) => x * (1.25 - 0.25 * x));
    const p2 = seg(t, 62, 112, inOut);
    camera.position.lerpVectors(P[0], P[1], p1).lerp(P[2], p2);
    camera.position.z -= Math.max(0, t - 96) * 0.0035;
    camera.lookAt(new THREE.Vector3().lerpVectors(L[0], L[1], p1).lerp(L[2], p2));
    camera.rotateZ(mix(-0.12, 0, p2));
    key.position.x = -3.2 + mix(-3, 0, seg(t, 0, 110, io)); // light sweeps across the paint
  };
};

// --- the word, and the boom that comes through it
export const breakthrough: Build = ({scene, camera, font, paint, key, cut, wall}) => {
  wall.visible = false;
  const top = type3D(font, 'BREAK', 2.55, 1.06, 0.32, paint(C.orange));
  const bot = type3D(font, 'THROUGH', 2.55, 0.86, 0.32, paint(C.blue));
  top.position.set(0, 1.4, 0);
  bot.position.set(0, 0.46, 0);
  const boom = cut('spider', 3.45);
  scene.add(top, bot, boom);
  light(key, 0, 1.4);
  return (t) => {
    const a = seg(t, -3, 7, out);
    const b = seg(t, 17, 27, out);
    top.position.z = mix(4.6, 0, a);
    bot.position.z = mix(4.6, 0, b);
    bot.visible = t > 16;
    const rise = seg(t, 38, 74, out);
    boom.position.set(0.05, mix(-4.6, -0.48, rise), -0.45);
    // each letter is knocked as the boom passes, then settles
    [...top.children].forEach((l, i) => {
      const d = t - 47 - Math.abs(i - 2) * 1.5;
      const k = d < 0 ? 0 : Math.exp(-d / 13) * Math.sin(d * 0.36);
      l.rotation.set(k * 0.42, k * (i - 2) * 0.16, 0);
      l.position.z = Math.max(0, k) * 0.45;
    });
    [...bot.children].forEach((l, i) => {
      const d = t - 41 - Math.abs(i - 3) * 1.2;
      const k = d < 0 ? 0 : Math.exp(-d / 12) * Math.sin(d * 0.38);
      l.rotation.set(k * 0.4, k * (i - 3) * 0.12, 0);
      l.position.z = Math.max(0, k) * 0.4;
    });
    const s = shake(t, 2, 0.05) + shake(t, 22, 0.05) + shake(t, 44, 0.045);
    const p = t / 160;
    camera.position.set(mix(-0.4, 0.35, io(Math.min(1, p))) + s, 1.3 + s, 7.35 - p * 0.4);
    camera.lookAt(s * 0.5, 1.28, -0.2);
  };
};

// --- one unbroken take past every number of the year
export const GAP = 4.3;
export const numbers: Build = ({scene, camera, font, paint, key, cut, wall, hall}) => {
  const blue = paint(C.blue);
  const orange = paint(C.orange);
  const add = (i: number, o: THREE.Object3D, x: number, y: number, z: number) => {
    o.position.set(i * GAP + x, y, z);
    scene.add(o);
    return o;
  };
  add(0, hang(type3D(font, '292', 2.66, 1.62, 0.34, blue)), 0, 1.36, -0.95);
  add(1, hang(type3D(font, '+38', 2.62, 1.62, 0.34, orange)), 0, 1.3, -0.95);
  add(2, hang(type3D(font, '26', 2.3, 1.72, 0.34, blue)), 0, 1.24, -0.95);
  add(3, hang(type3D(font, '2×', 2.4, 1.62, 0.34, blue)), 0, 1.34, -0.95);
  const map = india(paint, 4 * GAP);
  scene.add(map.group);
  const jlg = add(0, cut('jlg', 1.8), 0, 0, 0.35);
  const sany = add(1, cut('sany', 2.5), 0, -0.06, 0.35);
  const green = add(2, cut('green', 1.5), 0, -0.1, 0.35);
  const j2 = add(3, cut('tata', 0.8), 0, 0, 0.3);
  const j1 = add(3, cut('eicher', 0.98), 0, 0, 0.6);
  j2.renderOrder = 9;
  return (t) => {
    let x = 0;
    for (let k = 1; k < 5; k++) x += GAP * seg(t, k * BAR - 13, k * BAR + 11, inOut);
    const i = Math.min(4, Math.max(0, Math.round(x / GAP)));
    const u = t - i * BAR; // time inside this bar
    const p = u / BAR;
    light(key, i * GAP, 1.3);
    // the hall is far away, so it slides past more slowly; it gives way to the clean studio for the map
    const inHall = 1 - seg(t, 4 * BAR - 9, 4 * BAR + 5, io);
    wall.visible = inHall < 0.5;
    if (hall) {
      hall.visible = inHall > 0;
      (hall.material as THREE.MeshBasicMaterial).opacity = 0.86 * inHall;
    }
    camera.position.set(x + mix(-0.12, 0.12, p), 1.3 + shake(t, 1, 0.05), 7.45 - 0.45 * p);
    camera.lookAt(x, 1.2, -0.3);
    if (hall) {
      const H = 9.3;
      hall.scale.set(H, H, 1);
      hall.position.set(camera.position.x + mix(4.3, -4.3, Math.min(1, x / (3 * GAP))) - (camera.position.x - x) * 0.6, 0.55, -8);
    }
    jlg.position.y = -0.1;
    jlg.position.x = mix(0.5, -0.12, seg(t, -6, 26));
    sany.position.x = GAP + mix(0.5, 0.02, seg(t, BAR - 8, BAR + 26));
    green.position.x = 2 * GAP + mix(0.75, 0.0, seg(t, 2 * BAR - 8, 2 * BAR + 26));
    // growth, literally doubled: a second machine rolls out from behind the first
    const d = seg(t, 3 * BAR + 14, 3 * BAR + 40, inOut);
    j1.position.set(3 * GAP + mix(0.1, -0.48, d), mix(0.1, -0.14, d), 0.6);
    j2.position.set(3 * GAP + mix(0.1, 0.44, d), mix(0.14, 0.42, d), 0.3);
    j2.visible = d > 0.02;
    map.pose(t - 4 * BAR);
    if (i === 4) {
      const m = mapCamera(t - 4 * BAR, x);
      camera.position.copy(m.pos);
      camera.lookAt(m.look);
      light(key, camera.position.x, 1.4);
    }
  };
};
export const numbersBlur = (t: number) => ([1, 2, 3, 4].some((k) => t > k * BAR - 10 && t < k * BAR + 6) ? 16 : 1);

// --- people: a solid block turns from one name to the next
export const people: Build = ({scene, camera, font, paint, key, cut, wall}) => {
  wall.visible = false;
  const a = type3D(font, '22', 1.95, 1.42, 0.28, paint(C.orange));
  const b = type3D(font, '46', 1.95, 1.42, 0.28, paint(C.blue));
  b.rotation.y = Math.PI;
  a.position.z = 0.02;
  b.position.z = -0.02;
  const g = new THREE.Group();
  g.add(a, b);
  g.position.set(0, 0.76, -0.4);
  scene.add(g);
  const crew = cut('crew', 1.72);
  crew.position.set(0, -0.72, 1.3);
  scene.add(crew);
  light(key, 0, 1.4);
  return (t) => {
    const turn = seg(t, BAR - 12, BAR + 16, inOut);
    g.rotation.y = mix(-0.1, 0.06, t / 160) + turn * Math.PI;
    a.visible = turn < 0.5;
    b.visible = turn >= 0.5;
    crew.position.x = mix(0.1, -0.1, t / 160);
    crew.position.y = mix(-1.4, -0.86, seg(t, -4, 22));
    camera.position.set(mix(-0.25, 0.25, t / 160), 1.3, 7.3 - (t / 160) * 0.55);
    camera.lookAt(0, 1.28, 0);
  };
};

// --- the last lift
const hook = (paint: (c: string, r?: number) => THREE.Material) => {
  const g = new THREE.Group();
  const steel = new THREE.MeshPhysicalMaterial({color: '#2a3142', metalness: 0.7, roughness: 0.3});
  const mk = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    g.add(o);
    return o;
  };
  for (const x of [-0.07, 0.07]) mk(new THREE.CylinderGeometry(0.011, 0.011, 8, 8), steel, x, 4.7);
  mk(new THREE.BoxGeometry(0.32, 0.34, 0.16), paint(C.white, 0.35), 0, 0.62);
  for (const z of [-0.1, 0.1]) mk(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 32), steel, 0, 0.64, z).rotation.x = Math.PI / 2;
  mk(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 16), steel, 0, 0.4);
  const h = mk(new THREE.TorusGeometry(0.095, 0.03, 16, 40, Math.PI * 1.45), steel, 0, 0.24);
  h.rotation.z = -Math.PI * 0.95;
  const slings = new THREE.Group();
  for (const s of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.33, 8), steel);
    c.position.set(s * 0.14, 0.06, 0);
    c.rotation.z = s * 1.02;
    slings.add(c);
  }
  g.add(slings);
  return {g, slings};
};

export const HIT = BAR;
const CAP = 1.16;
const Y0 = 0.56;
export const finale: Build = ({scene, camera, font, paint, key, wall}) => {
  wall.visible = false;
  const orange = paint(C.orange, 0.26);
  const a = type3D(font, '20', 1.95, CAP, 0.4, orange);
  a.position.set(0, Y0 + CAP + 0.09, -0.95);
  const b = type3D(font, '26', 1.95, CAP, 0.4, orange);
  b.position.set(0, Y0, -0.95);
  const c = type3D(font, '27', 1.95, CAP, 0.4, paint(C.blue, 0.26));
  c.position.set(0, Y0, -0.95);
  c.children[0].visible = false;
  scene.add(a, b, c);
  const six = b.children[1];
  const seven = c.children[1];
  const H = hook(paint);
  scene.add(H.g);
  light(key, 0, 1.4);
  return (t) => {
    const k = t - HIT;
    // 6 comes forward, then up and away
    const f6 = seg(t, 2, 16, io);
    const up = seg(t, 13, 42, inn);
    six.position.z = f6 * 0.75;
    six.position.y = up * 4.2;
    six.rotation.y = Math.sin(t * 0.12) * 0.05 * f6 + up * 0.35;
    six.visible = up < 1;
    // 7 comes down in front of the stack, then sets back into place exactly on the hit
    const dn = seg(t, 38, 71, (x) => 1 - Math.pow(1 - x, 2.6));
    const inP = seg(t, 69, HIT, inn);
    seven.visible = t >= 38;
    seven.position.y = mix(4.2, 0.05, dn) - 0.05 * inP;
    seven.position.z = 0.75 * (1 - inP);
    seven.rotation.y = mix(-0.4, 0, dn) + Math.sin(t * 0.11) * 0.03 * (1 - inP);
    const load = up < 1 ? six : seven;
    const free = seg(k, 2, 13, inn);
    H.g.visible = k < 14;
    H.g.position.set(b.children[1].position.x, Y0 + CAP + load.position.y + 0.02 + free * 4, -0.95 + 0.2 + (up < 1 ? six.position.z : seven.position.z));
    H.slings.visible = k < 2;
    camera.position.set(mix(0.25, -0.1, t / HIT), 1.62, 7.4 - t * 0.004);
    camera.lookAt(0, 1.42, -0.4);
  };
};
export const finaleBlur = (t: number) => (t > 24 && t < 52 ? 4 : 1);

// --- 2027: one clean line, the team in front of it
export const newYear: Build = ({scene, camera, font, paint, key, cut, wall}) => {
  wall.visible = false;
  const a = type3D(font, '20', 1.36, 1.5, 0.36, paint(C.orange, 0.2));
  const b = type3D(font, '27', 1.36, 1.5, 0.36, paint(C.blue, 0.2));
  a.position.set(-0.7, 1.06, -0.6);
  b.position.set(0.7, 1.06, -0.6);
  scene.add(a, b);
  const digits = [...a.children, ...b.children];
  digits.forEach((d) => (d.castShadow = d.receiveShadow = false)); // open sky behind them
  const team = cut('team', 0.85);
  team.castShadow = false;
  scene.add(team);
  light(key, 0, 1.6);
  const N = 90;
  const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.042), new THREE.MeshBasicMaterial({side: THREE.DoubleSide, toneMapped: false}), N);
  const cols = [C.orange, C.blue, '#F7A81B', '#FFFFFF'];
  for (let i = 0; i < N; i++) conf.setColorAt(i, new THREE.Color(cols[i % 4]));
  conf.renderOrder = 20;
  conf.frustumCulled = false;
  scene.add(conf);
  const o = new THREE.Object3D();
  return (k) => {
    digits.forEach((d, i) => {
      const p = seg(k, i * 1.5 - 2, i * 1.5 + 18);
      d.position.z = (1 - p) * 2.6;
      d.rotation.y = (1 - p) * (i - 1.5) * 0.5;
    });
    team.position.set(0, mix(-2.4, -0.46, seg(k, 6, 32)), 0.7);
    const s = shake(k, 0, 0.06);
    camera.position.set(mix(-0.22, 0.22, k / 160) + s, 1.25 + s, 7.65 - k * 0.0025);
    camera.lookAt(0, 1.25, -0.3);
    for (let i = 0; i < N; i++) {
      const r = (n: string) => random(n + i);
      o.position.set((r('x') - 0.5) * 4.2 + Math.sin(k * 0.06 + i) * 0.12, 3.6 + r('y') * 3.4 - k * (0.022 + r('v') * 0.016), -0.1 + r('z') * 2);
      o.rotation.set(k * 0.12 * (0.5 + r('a')) + i, k * 0.09 * (0.5 + r('b')), i);
      o.updateMatrix();
      conf.setMatrixAt(i, o.matrix);
    }
    conf.instanceMatrix.needsUpdate = true;
  };
};

export const endStage: Build = ({scene, camera, key, cut, wall}) => {
  wall.visible = false;
  const j = cut('jlg', 2.25);
  scene.add(j);
  light(key, 0, 1);
  return (t) => {
    j.position.set(mix(0.6, 0.02, seg(t, -4, 40)), -0.42, 0.3);
    camera.position.set(mix(-0.12, 0.12, t / 126), 1.3, 7.3 - t * 0.003);
    camera.lookAt(0, 1.3, 0);
  };
};
