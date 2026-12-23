import * as THREE from 'three';
import data from './india.json';
import {BAR, BEAT, C} from './theme';
import {inOut, mix, out, seg} from './ui';

// India in 3D. Outline: Natural Earth (public domain), India point of view.
export const STATES = data.states.map((s) => s.name);
const SCALE = 0.0985;
const BLUE = ['Gujarat', 'Chhattisgarh', 'Karnataka', 'Odisha'];
// label positions, in map units (roughly degrees) from the map centre
const LABEL: Record<string, [number, number]> = {Maharashtra: [-6.9, -3.1], Gujarat: [-11.2, 0.3], 'Madhya Pradesh': [-4.2, 1.2], Chhattisgarh: [-0.9, -1.4], Jharkhand: [3.3, 1.2], Odisha: [3.7, -3.7], 'Andhra Pradesh': [0.6, -7.2], Karnataka: [-7.4, -7.9], 'Tamil Nadu': [-1.6, -11.6]};
export const popAt = (i: number) => 14 + i * BEAT / 2;
export const ZOOM = 2 * BAR - BEAT; // the pin lands on the bar line, one beat later
export const mapMatrix = (x: number) => new THREE.Matrix4().compose(new THREE.Vector3(x, 1.5, -0.72), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)), new THREE.Vector3(1, 1, 1));
export const labelPos = (i: number, x: number) => new THREE.Vector3(LABEL[STATES[i]][0] * SCALE, LABEL[STATES[i]][1] * SCALE, 0.2).applyMatrix4(mapMatrix(x));
export const jamnagar = (x: number) => new THREE.Vector3(data.jamnagar[0] * SCALE, data.jamnagar[1] * SCALE, 0.17).applyMatrix4(mapMatrix(x));

const shape = (r: number[][]) => new THREE.Shape(r.map(([x, y]) => new THREE.Vector2(x * SCALE, y * SCALE)));
const solid = (rings: number[][][], depth: number, m: THREE.Material) => {
  const o = new THREE.Mesh(new THREE.ExtrudeGeometry(rings.map(shape), {depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.003, bevelOffset: -0.003, bevelSegments: 2}), m);
  o.castShadow = o.receiveShadow = true;
  return o;
};

export const india = (paint: (c: string, r?: number) => THREE.Material, x: number) => {
  const g = new THREE.Group();
  g.applyMatrix4(mapMatrix(x));
  const base = solid(data.base, 0.05, paint('#DDE3EC', 0.5));
  g.add(base);
  const st = data.states.map((s) => {
    const o = solid(s.rings, 0.1, paint(BLUE.includes(s.name) ? C.blue : C.orange, 0.32));
    g.add(o);
    return o;
  });
  // the pin on Jamnagar
  const pin = new THREE.Group();
  const white = paint('#FFFFFF', 0.25);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.17, 40), paint(C.orange, 0.25));
  cone.rotation.x = Math.PI;
  cone.position.y = 0.085;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.072, 48, 32), paint(C.orange, 0.2));
  ball.position.y = 0.2;
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 32, 24), white);
  dot.position.set(0, 0.215, 0.056);
  pin.add(cone, ball, dot);
  pin.children.forEach((c) => (c.castShadow = true));
  const j = jamnagar(x);
  const scene = new THREE.Group();
  scene.add(g, pin);
  return {
    group: scene,
    pose: (u: number) => {
      st.forEach((o, i) => {
        const d = u - popAt(i);
        // up with a small overshoot
        const p = d < 0 ? 0 : 1 - Math.exp(-d / 4.5) * Math.cos(d * 0.38);
        o.visible = d >= 0;
        o.position.z = mix(-0.07, 0.055, p);
        o.scale.z = 1;
      });
      const d = seg(u, ZOOM + 10, ZOOM + 20, (n) => n * n);
      pin.visible = u > ZOOM + 9;
      pin.position.set(j.x, j.y + (1 - d) * 1.6, j.z);
      const q = u - ZOOM - 20;
      const squash = q > 0 ? Math.exp(-q / 5) * Math.cos(q * 0.7) * 0.22 : 0;
      pin.scale.set(1 + squash, 1 - squash, 1 + squash).multiplyScalar(0.68);
    },
  };
};

// Camera for the map: settle, drift, then push in to Jamnagar.
export const mapCamera = (u: number, x: number) => {
  const j = jamnagar(x);
  const p = Math.max(0, u) / ZOOM;
  const z = seg(u, ZOOM - 12, ZOOM + 24, inOut);
  const pos = new THREE.Vector3(x + mix(-0.06, 0.06, p), 1.2, 7.1 - 0.3 * p).lerp(new THREE.Vector3(j.x, j.y + 0.2, j.z + 3.0 - Math.max(0, u - ZOOM) * 0.0015), z);
  const look = new THREE.Vector3(x, 1.2, -0.3).lerp(new THREE.Vector3(j.x, j.y + 0.2, j.z), z);
  return {pos, look};
};
export const popEase = (u: number, i: number) => seg(u, popAt(i) + 2, popAt(i) + 14, out);
