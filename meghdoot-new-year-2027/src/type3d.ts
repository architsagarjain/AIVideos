import opentype from 'opentype.js';
import * as THREE from 'three';
import {staticFile} from 'remotion';

let font: Promise<opentype.Font> | null = null;
export const loadFont3D = () => (font ??= fetch(staticFile('fonts/Archivo-CondBlack.ttf')).then((r) => r.arrayBuffer()).then((b) => opentype.parse(b)));

// Extruded text, scaled to fill a w x h box, origin at its bottom centre. One mesh per character.
export const type3D = (f: opentype.Font, text: string, w: number, h: number, depth: number, mat: THREE.Material) => {
  const g = new THREE.Group();
  const size = 100;
  const cap = f.charToGlyph('H').getMetrics().yMax / f.unitsPerEm * size;
  const glyphs: {geo: THREE.ExtrudeGeometry; x: number}[] = [];
  let pen = 0;
  const sy = h / cap;
  let total = 0;
  for (const ch of text) total += (f.charToGlyph(ch).advanceWidth ?? 0) / f.unitsPerEm * size;
  const sx = w / total;
  for (const ch of text) {
    const gl = f.charToGlyph(ch);
    const path = new THREE.ShapePath();
    const s = (v: number) => v * sy; // y up
    for (const c of gl.getPath(0, 0, size).commands) {
      if (c.type === 'M') path.moveTo(c.x * sx, s(-c.y));
      else if (c.type === 'L') path.lineTo(c.x * sx, s(-c.y));
      else if (c.type === 'Q') path.quadraticCurveTo(c.x1 * sx, s(-c.y1), c.x * sx, s(-c.y));
      else if (c.type === 'C') path.bezierCurveTo(c.x1 * sx, s(-c.y1), c.x2 * sx, s(-c.y2), c.x * sx, s(-c.y));
    }
    const geo = new THREE.ExtrudeGeometry(path.toShapes(false), {depth, curveSegments: 14, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.012, bevelOffset: -0.008, bevelSegments: 4});
    glyphs.push({geo, x: pen * sx});
    pen += (gl.advanceWidth ?? 0) / f.unitsPerEm * size;
  }
  for (const {geo, x} of glyphs) {
    geo.computeBoundingBox();
    const b = geo.boundingBox!;
    const cx = (b.min.x + b.max.x) / 2;
    geo.translate(-cx, 0, 0);
    const m = new THREE.Mesh(geo, mat);
    m.position.x = x + cx - w / 2;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
};
