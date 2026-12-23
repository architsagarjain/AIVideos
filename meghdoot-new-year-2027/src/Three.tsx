import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import opentype from 'opentype.js';
import cutouts from './cutouts.json';
import {C, HEIGHT, WIDTH} from './theme';
import {loadFont3D} from './type3d';

export type Stage = {scene: THREE.Scene; camera: THREE.PerspectiveCamera; font: opentype.Font; cut: (name: keyof typeof cutouts, height: number) => THREE.Mesh; paint: (color: string, rough?: number) => THREE.MeshPhysicalMaterial; key: THREE.DirectionalLight; wall: THREE.Mesh; hall?: THREE.Mesh};
// Called once; returns the pose function for local time t (in frames).
export type Build = (s: Stage) => (t: number) => void;

const loadTex = (path: string) =>
  new Promise<THREE.Texture>((res, rej) =>
    new THREE.TextureLoader().load(staticFile(path), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      res(t);
    }, undefined, rej),
  );

// Softbox studio used only for reflections.
const studio = (r: THREE.WebGLRenderer) => {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0.62, 0.64, 0.68);
  const box = (x: number, y: number, z: number, w: number, h: number, i: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(i, i, i), side: THREE.DoubleSide}));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  box(0, 9, 3, 12, 5, 5);
  box(-9, 2, 5, 2.2, 11, 6);
  box(9, 3, 4, 1.6, 11, 4);
  box(0, 2, 11, 8, 1.2, 1.8);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({color: new THREE.Color(0.5, 0.5, 0.54), side: THREE.DoubleSide}));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -5;
  s.add(floor);
  const p = new THREE.PMREMGenerator(r);
  const t = p.fromScene(s, 0.02).texture;
  p.dispose();
  return t;
};

export const Three: React.FC<{build: Build; cuts: (keyof typeof cutouts)[]; samples?: (t: number) => number; lead?: number; hall?: boolean}> = ({build, cuts, samples, lead = 0, hall}) => {
  const t = useCurrentFrame() - lead;
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender('3D stage', {timeoutInMilliseconds: 120000}));
  const [draw, setDraw] = useState<((t: number) => void) | null>(null);

  useEffect(() => {
    const gl = document.createElement('canvas');
    const r = new THREE.WebGLRenderer({canvas: gl, antialias: true, alpha: true, preserveDrawingBuffer: true});
    r.setSize(WIDTH, HEIGHT, false);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.VSMShadowMap;
    r.toneMapping = THREE.NeutralToneMapping;
    const scene = new THREE.Scene();
    scene.environment = studio(r);
    scene.environmentIntensity = 0.75;
    const camera = new THREE.PerspectiveCamera(30, WIDTH / HEIGHT, 0.1, 100);
    const key = new THREE.DirectionalLight('#fff6ee', 1.7);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 9;
    key.shadow.blurSamples = 14;
    key.shadow.bias = -0.0006;
    scene.add(key, key.target);
    // wall and floor only show shadows; the page colour is the studio
    const sm = new THREE.ShadowMaterial({color: '#1a2338', opacity: 0.26});
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), sm);
    wall.position.set(10, 5, -1.1);
    wall.receiveShadow = true;
    scene.add(wall);
    let dead = false;
    Promise.all([loadFont3D(), ...cuts.map((c) => loadTex(`cut/${c}.webp`)), ...(hall ? [loadTex('bg/hall.webp')] : [])]).then(([font, ...tex]) => {
      if (dead) return;
      const cut: Stage['cut'] = (name, height) => {
        const m = cutouts[name];
        const map = tex[cuts.indexOf(name)] as THREE.Texture;
        // height is the machine's own height; origin sits at its lowest ground contact, centred on the machine
        const H = height / (m.b - m.t);
        const W = (H * m.w) / m.h;
        const geo = new THREE.PlaneGeometry(W, H);
        geo.translate(W * (0.5 - (m.l + m.r) / 2), H * (m.b - 0.5), 0);
        const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map, transparent: true, toneMapped: false, depthWrite: false}));
        mesh.renderOrder = 10;
        mesh.castShadow = true;
        // the machine casts a real shadow on the numerals; its painted ground shadow does not
        const dm = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map});
        dm.onBeforeCompile = (sh) => {
          sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', 'if (diffuseColor.a < 0.8) discard;');
        };
        mesh.customDepthMaterial = dm;
        return mesh;
      };
      const paint: Stage['paint'] = (color, rough = 0.3) => new THREE.MeshPhysicalMaterial({color, roughness: rough, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12});
      let room: THREE.Mesh | undefined;
      if (hall) {
        room = new THREE.Mesh(new THREE.PlaneGeometry(1672 / 941, 1), new THREE.MeshBasicMaterial({map: tex[cuts.length] as THREE.Texture, transparent: true, toneMapped: false, depthWrite: false}));
        room.renderOrder = -5;
        scene.add(room);
      }
      const pose = build({scene, camera, font: font as opentype.Font, cut, paint, key, wall, hall: room});
      const ctx = ref.current!.getContext('2d')!;
      setDraw(() => (time: number) => {
        const n = samples ? samples(time) : 1;
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        if (n === 1) {
          pose(time);
          r.render(scene, camera);
          ctx.drawImage(gl, 0, 0);
          return;
        }
        // motion blur: average n sub-frames at full precision, in premultiplied space
        const g = r.getContext();
        const px = new Uint8Array(WIDTH * HEIGHT * 4);
        const sum = new Uint16Array(px.length);
        for (let i = 0; i < n; i++) {
          pose(time + (i / n - 0.5) * 0.7);
          r.render(scene, camera);
          g.readPixels(0, 0, WIDTH, HEIGHT, g.RGBA, g.UNSIGNED_BYTE, px);
          for (let q = 0; q < px.length; q++) sum[q] += px[q];
        }
        const im = ctx.createImageData(WIDTH, HEIGHT);
        for (let y = 0; y < HEIGHT; y++) {
          let a = (HEIGHT - 1 - y) * WIDTH * 4;
          let b = y * WIDTH * 4;
          for (let x = 0; x < WIDTH; x++, a += 4, b += 4) {
            const al = sum[a + 3];
            if (al === 0) continue;
            im.data[b] = (sum[a] * 255) / al;
            im.data[b + 1] = (sum[a + 1] * 255) / al;
            im.data[b + 2] = (sum[a + 2] * 255) / al;
            im.data[b + 3] = al / n;
          }
        }
        ctx.putImageData(im, 0, 0);
      });
    });
    return () => {
      dead = true;
      r.dispose();
      r.forceContextLoss();
    };
  }, []);

  useLayoutEffect(() => {
    if (draw) {
      draw(t);
      continueRender(handle);
    }
  }, [draw, t]);

  return <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT}} />;
};

export const studioBackground = `radial-gradient(120% 80% at 50% 28%, #FFFFFF 0%, ${C.light} 55%, #E3E6EC 100%)`;
