/** 3D set pieces — extras of Capítulo 5 (Arquipélago de Tinta): the lighthouse interior and Capitã Coral's stilt house. */
import * as THREE from 'three';
import { houseShell, table, chair, cupboard, hangingLamp, corkBoard, mesh, toon, glow, inked, tiled, stoneBox } from '../models';

const INKSEA = '#2b3a55';

/** Round porthole with brass ring and a view of the ink sea; front face at z=0. */
function porthole(r: number): THREE.Group {
  const p = new THREE.Group();
  p.add(new THREE.Mesh(new THREE.CircleGeometry(r, 28), glow('#8fb6d8')));
  const wave = new THREE.Mesh(new THREE.CircleGeometry(r, 28, Math.PI, Math.PI), glow(INKSEA)); wave.position.z = 0.01; wave.scale.y = 0.55; p.add(wave);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.04, 0.11, 10, 28), toon('#c9a043')); ring.position.z = 0.05; p.add(inked(ring, 0.02));
  return p;
}

/** A ship in a bottle: green glass, a tiny hull and a paper sail. */
function bottle(x: number, y: number, z: number, sail: string): THREE.Group {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.6, 12), new THREE.MeshBasicMaterial({ color: '#9fd6b0', transparent: true, opacity: 0.45 }));
  glass.rotation.z = Math.PI / 2; g.add(glass);
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.16, 8), toon('#9fd6b0'), 0.38, 0, 0, 0.012).rotateZ(Math.PI / 2));
  g.add(mesh(new THREE.BoxGeometry(0.32, 0.07, 0.1), toon('#8a5a34'), 0, -0.06, 0, 0.01));
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.18), toon(sail, undefined, { side: THREE.DoubleSide })); s.position.set(0, 0.06, 0); g.add(s);
  return g;
}

/** Inside Vovó Luzia's lighthouse: curved stone walls, spiral stair, the great lens on its crank, logbook desk and bottled ships. */
function farolInterior(): THREE.Group {
  const g = houseShell('pedra_clara', 'madeira', '#e6edf2');
  const wood = toon('#ffffff', tiled('madeira', 1, 0.4));
  // spiral stair climbing the left corner
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7;
    const step = mesh(new THREE.BoxGeometry(1.1, 0.14, 0.45), wood, -7.4 + Math.cos(a) * 0.5, 0.35 + i * 0.5, -2.6 + Math.sin(a) * 0.35, 0.015);
    step.rotation.y = -a; g.add(step);
  }
  g.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.2, 8), toon('#5a3a24'), -7.4, 2.6, -2.6, 0.015));
  // the great lens: pedestal, brass crown, glass rings and the crank
  const lens = new THREE.Group(); lens.position.set(0, 0, -2.4);
  lens.add(stoneBox(1.6, 1.0, 1.2, 0, 0.5, 0, 'pedra', 1.2));
  lens.add(mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.2, 18), toon('#c9a043'), 0, 1.1, 0, 0.02));
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff1b8', transparent: true, opacity: 0.55 })); glass.position.y = 1.85; glass.name = 'flame'; lens.add(glass);
  for (const y of [1.45, 1.85, 2.25]) lens.add(mesh(new THREE.TorusGeometry(0.72 - Math.abs(y - 1.85) * 0.5, 0.05, 6, 24), toon('#c9a043'), 0, y, 0, 0.012).rotateX(Math.PI / 2));
  lens.add(mesh(new THREE.ConeGeometry(0.8, 0.5, 18), toon('#c23b2e'), 0, 2.85, 0, 0.02));
  const crank = new THREE.Group(); crank.position.set(0.95, 0.75, 0.3);
  crank.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 6), toon('#3a3f47'), 0, 0, 0, 0.012).rotateZ(Math.PI / 2));
  crank.add(mesh(new THREE.BoxGeometry(0.08, 0.45, 0.06), toon('#3a3f47'), 0.2, 0.2, 0, 0.012));
  crank.add(mesh(new THREE.SphereGeometry(0.09, 8, 6), toon('#c23b2e'), 0.2, 0.42, 0.06, 0.012));
  lens.add(crank);
  g.add(lens);
  // logbook desk
  const desk = table(2.0, 1.0, '#3f63a8'); desk.position.set(-4.6, 0, -2.4); g.add(desk);
  const book = mesh(new THREE.BoxGeometry(0.6, 0.08, 0.45), toon('#8a3a2e'), -4.7, 1.02, -2.3, 0.012); book.rotation.y = 0.25; g.add(book);
  g.add(mesh(new THREE.BoxGeometry(0.56, 0.02, 0.4), toon('#f4ecd6'), -4.7, 1.07, -2.3, 0.008).rotateY(0.25));
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 10), toon('#2a2230'), -4.0, 1.04, -2.5, 0.012));
  const c = chair(); c.position.set(-4.6, 0, -1.7); c.rotation.y = Math.PI; g.add(c);
  // charts and portholes
  const chart = corkBoard(1.8, 1.2); chart.position.set(-4.6, 2.6, -3.0); g.add(chart);
  for (const x of [-2.0, 2.4]) { const p = porthole(0.6); p.position.set(x, 3.0, -3.05); g.add(p); }
  // telescope on a tripod by the window
  const scope = new THREE.Group(); scope.position.set(3.4, 0, -2.5);
  for (let i = 0; i < 3; i++) { const leg = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), toon('#8a5a34'), Math.cos(i * 2.1) * 0.25, 0.68, Math.sin(i * 2.1) * 0.25, 0.01); leg.rotation.set(Math.sin(i * 2.1) * 0.35, 0, -Math.cos(i * 2.1) * 0.35); scope.add(leg); }
  const tube = mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.1, 12), toon('#c9a043'), 0, 1.5, 0, 0.015); tube.rotation.set(0.9, 0, 0.3); scope.add(tube);
  g.add(scope);
  // shelf of ships in bottles
  const sh = cupboard(1.6, 2.2, 'livros'); sh.position.set(6.4, 0, -2.75); g.add(sh);
  g.add(mesh(new THREE.BoxGeometry(1.8, 0.1, 0.5), wood, 6.4, 2.35, -2.7, 0.012));
  for (const [x, c2] of [[5.85, '#f4ecd6'], [6.6, '#e2483a']] as const) g.add(bottle(x, 2.56, -2.6, c2));
  // compass rose on the floor around the plates
  const rose = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.4, 32), glow('#c9a043')); rose.rotation.x = -Math.PI / 2; rose.position.set(3.6, 0.02, 2.1); g.add(rose);
  const lamp = hangingLamp(true); lamp.position.set(-4.6, 3.9, -1.6); g.add(lamp);
  const l2 = new THREE.PointLight('#fff1b8', 6, 8, 1.6); l2.position.set(0, 2.2, -1.4); g.add(l2);
  return g;
}

/** Capitã Coral's stilt house: plank walls, portholes on the ink sea, a net hammock, chart table, anchor and fishing nets. */
function palafitaInterior(): THREE.Group {
  const g = houseShell('madeira', 'madeira', '#cfe3dc');
  const wood = toon('#ffffff', tiled('madeira', 1, 0.4));
  for (const x of [-3.4, 5.0]) { const p = porthole(0.55); p.position.set(x, 3.0, -3.05); g.add(p); }
  // hammock of fishing net between two posts
  for (const x of [-7.0, -4.2]) g.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.4, 8), toon('#8a5a34'), x, 1.2, -2.5, 0.015));
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-7.0, 1.7, -2.5), new THREE.Vector3(-5.6, 0.6, -2.4), new THREE.Vector3(-4.2, 1.7, -2.5));
  const ham = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.32, 8), toon('#e8d9b0', undefined, { side: THREE.DoubleSide })); ham.scale.z = 0.6; ham.position.z = -1.0; g.add(inked(ham, 0.02));
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.22, 5), toon('#e2725b', undefined, { side: THREE.DoubleSide })); star.position.set(-6.4, 1.35, -2.25); star.rotation.x = -0.6; g.add(star);
  // chart table with rolled maps
  const t = table(2.4, 1.1, '#f4ecd6'); t.position.set(-1.8, 0, -2.3); g.add(t);
  for (const [x, c] of [[-2.4, '#f4ecd6'], [-1.5, '#d6ecf7'], [-0.9, '#fff3c0']] as const) g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 8), toon(c), x, 1.06, -2.3, 0.012).rotateZ(Math.PI / 2));
  const map = corkBoard(2.2, 1.3); map.position.set(-1.8, 2.5, -3.0); g.add(map);
  // anchor on the wall
  const an = new THREE.Group(); an.position.set(3.4, 2.4, -3.0);
  const iron = toon('#3a3f47');
  an.add(mesh(new THREE.BoxGeometry(0.14, 1.4, 0.1), iron, 0, 0, 0, 0.02));
  an.add(mesh(new THREE.TorusGeometry(0.16, 0.05, 6, 16), iron, 0, 0.8, 0, 0.015));
  an.add(mesh(new THREE.TorusGeometry(0.6, 0.07, 6, 20, Math.PI), iron, 0, -0.1, 0, 0.02).rotateZ(Math.PI));
  an.add(mesh(new THREE.BoxGeometry(0.8, 0.1, 0.1), iron, 0, 0.45, 0, 0.015));
  g.add(an);
  // fishing net draped on the right wall
  const net = new THREE.Group(); net.position.set(6.7, 2.6, -3.08);
  const cord = toon('#c9b07a');
  for (let i = -3; i <= 3; i++) { net.add(mesh(new THREE.BoxGeometry(0.03, 1.6, 0.03), cord, i * 0.26, 0, 0, 0)); net.add(mesh(new THREE.BoxGeometry(1.7, 0.03, 0.03), cord, 0, i * 0.24, 0, 0)); }
  for (const [x, y] of [[-0.5, 0.3], [0.4, -0.4]] as const) net.add(mesh(new THREE.SphereGeometry(0.14, 10, 8), toon('#e2725b'), x, y, 0.08, 0.012));
  g.add(net);
  const shelf = cupboard(1.4, 2.0, 'potes'); shelf.position.set(1.0, 0, -2.75); g.add(shelf);
  const c = chair(); c.position.set(-1.8, 0, -1.6); c.rotation.y = Math.PI; g.add(c);
  g.add(mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.95, 14), toon('#ffffff', tiled('madeira', 2, 1)), 4.6, 0.48, -2.6));
  g.add(mesh(new THREE.BoxGeometry(0.9, 0.08, 0.9), wood, 4.6, 0.98, -2.6, 0.012));
  const lamp = hangingLamp(true); lamp.position.set(0, 3.9, -1.6); g.add(lamp);
  return g;
}

export const BUILDERS: Record<string, () => THREE.Group> = {
  x5_farol_interior: farolInterior,
  x5_palafita_interior: palafitaInterior,
};
