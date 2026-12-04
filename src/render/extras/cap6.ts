/** 3D set pieces — extras of Capítulo 6 (Ferrovia de Cristal): the inside of the night train's mail car. */
import * as THREE from 'three';
import { houseShell, houseWindow, table, cupboard, hangingLamp, mesh, toon, glow, tiled } from '../models';

/** Wall of pigeonholes: a wooden frame split into cells, some holding letters. */
function pigeonholes(w: number, h: number): THREE.Group {
  const g = new THREE.Group();
  const wood = toon('#ffffff', tiled('madeira', 1, 1.2));
  g.add(mesh(new THREE.BoxGeometry(w, h, 0.5), wood, 0, h / 2, 0));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.16, h - 0.16), toon('#4a2e1c')); back.position.set(0, h / 2, 0.26); g.add(back);
  const cols = 5, rows = 5;
  for (let i = 1; i < cols; i++) g.add(mesh(new THREE.BoxGeometry(0.05, h - 0.1, 0.48), wood, -w / 2 + (w / cols) * i, h / 2, 0.02, 0.01));
  for (let j = 1; j < rows; j++) g.add(mesh(new THREE.BoxGeometry(w - 0.1, 0.05, 0.48), wood, 0, (h / rows) * j, 0.02, 0.01));
  const paper = ['#f4ecd6', '#fff3c0', '#d6ecf7', '#f8d6d0'];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    if ((i * 3 + j * 7) % 4 === 0) continue;
    const env = mesh(new THREE.BoxGeometry(w / cols - 0.18, 0.06, 0.3), toon(paper[(i + j) % paper.length]), -w / 2 + (w / cols) * (i + 0.5), (h / rows) * j + 0.08, 0.12, 0.008);
    env.rotation.z = ((i * 5 + j) % 3 - 1) * 0.08; g.add(env);
  }
  return g;
}

/** A canvas mail sack, tied at the top. */
function sack(x: number, z: number, s: number, tilt: number): THREE.Group {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = tilt;
  const body = mesh(new THREE.SphereGeometry(0.55 * s, 14, 10), toon('#c9b07a'), 0, 0.5 * s, 0, 0.025); body.scale.y = 1.15; g.add(body);
  g.add(mesh(new THREE.CylinderGeometry(0.12 * s, 0.22 * s, 0.3 * s, 10), toon('#c9b07a'), 0, 1.15 * s, 0, 0.015));
  g.add(mesh(new THREE.TorusGeometry(0.15 * s, 0.03, 6, 14), toon('#8a5a34'), 0, 1.05 * s, 0, 0.008).rotateX(Math.PI / 2));
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.36 * s, 0.22 * s), toon('#f4ecd6', undefined, { side: THREE.DoubleSide })); tag.position.set(0, 0.5 * s, 0.6 * s); g.add(tag);
  return g;
}

/** The night train's mail car: plank walls, night windows, pigeonholes, the sorting table with its big rubber stamp, sacks. */
function correioInterior(): THREE.Group {
  const g = houseShell('madeira', 'madeira', '#b98e6a');
  for (const x of [-1.8, 1.8]) { const w = houseWindow(1.4, 1.1, '#1d2a4d', '#3f63a8'); w.position.set(x, 2.9, -3.05); g.add(w); }
  // a few stars in the night outside
  for (const [x, y] of [[-2.1, 3.2], [-1.4, 2.8], [1.5, 3.25], [2.2, 2.7]] as const) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.05, 5), glow('#fff1b8')); st.position.set(x, y, -3.1); g.add(st); }
  const ph = pigeonholes(2.6, 2.6); ph.position.set(-5.2, 0, -2.75); g.add(ph);
  // sorting table: piles of letters and a big rubber stamp
  const t = table(2.8, 1.1, '#3f63a8'); t.position.set(0, 0, -2.3); g.add(t);
  const paper = ['#f4ecd6', '#fff3c0', '#d6ecf7'];
  for (let i = 0; i < 6; i++) { const e = mesh(new THREE.BoxGeometry(0.42, 0.03, 0.28), toon(paper[i % 3]), -0.9 + (i % 3) * 0.12, 1.0 + Math.floor(i / 3) * 0.035 + i * 0.012, -2.35 + (i % 2) * 0.06, 0.006); e.rotation.y = (i - 2) * 0.12; g.add(e); }
  const stamp = new THREE.Group(); stamp.position.set(0.8, 0.96, -2.3);
  stamp.add(mesh(new THREE.BoxGeometry(0.5, 0.14, 0.36), toon('#c23b2e'), 0, 0.07, 0, 0.012));
  stamp.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 8), toon('#8a5a34'), 0, 0.3, 0, 0.01));
  stamp.add(mesh(new THREE.SphereGeometry(0.13, 10, 8), toon('#8a5a34'), 0, 0.5, 0, 0.012));
  g.add(stamp);
  g.add(mesh(new THREE.BoxGeometry(0.4, 0.04, 0.3), toon('#2a2230'), 1.3, 0.98, -2.1, 0.008));
  // mail sacks heaped on the right
  g.add(sack(4.8, -2.4, 1.0, 0.1), sack(5.9, -2.5, 0.9, -0.15), sack(5.3, -1.8, 0.7, 0.25));
  const shelf = cupboard(1.2, 2.4, 'livros'); shelf.position.set(7.2, 0, -2.75); g.add(shelf);
  // brass rail along the ceiling and two lamps
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 16, 8), toon('#c9a043'), 0, 4.6, -2.9, 0.01).rotateZ(Math.PI / 2));
  for (const x of [-3.6, 3.6]) { const l = hangingLamp(true); l.position.set(x, 3.9, -1.6); g.add(l); }
  return g;
}

export const BUILDERS: Record<string, () => THREE.Group> = {
  x6_correio_interior: correioInterior,
};
