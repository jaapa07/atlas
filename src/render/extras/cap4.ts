/** 3D set pieces — extras of Capítulo 4 (Teatro dos Ecos). Helpers come from ../models (house shells, furniture…). */
import * as THREE from 'three';
import { houseShell, chair, hangingLamp, banner, corkBoard, mesh, toon, glow, inked, tiled } from '../models';

/** A music stand with an open score. */
function musicStand(): THREE.Group {
  const g = new THREE.Group();
  const iron = toon('#2a2230');
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), iron, 0, 0.6, 0, 0.01));
  for (const a of [0, 2.1, 4.2]) { const leg = mesh(new THREE.BoxGeometry(0.03, 0.03, 0.4), iron, Math.sin(a) * 0.15, 0.04, Math.cos(a) * 0.15, 0); leg.rotation.y = a; g.add(leg); }
  const desk = mesh(new THREE.BoxGeometry(0.7, 0.45, 0.03), iron, 0, 1.3, 0.05, 0.012); desk.rotation.x = -0.35; g.add(desk);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4), toon('#f7efd8', undefined, { side: THREE.DoubleSide })); sheet.position.set(0, 1.31, 0.075); sheet.rotation.x = -0.35; g.add(sheet);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.012), toon('#2a2230')); l.position.set(0, 1.4 - i * 0.06, 0.08 + i * 0.02); l.rotation.x = -0.35; g.add(l); }
  return g;
}

/** Grand piano of cardboard: body, lid propped open, keyboard facing the room. */
function piano(): THREE.Group {
  const g = new THREE.Group();
  const black = toon('#2a2230');
  g.add(mesh(new THREE.BoxGeometry(2.4, 0.5, 1.4), black, 0, 1.0, 0));
  for (const [x, z] of [[-1.0, -0.55], [1.0, -0.55], [0, 0.55]] as const) g.add(mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.75, 8), black, x, 0.38, z, 0.012));
  const lid = mesh(new THREE.BoxGeometry(2.4, 0.04, 1.4), black, 0, 1.6, -0.3); lid.rotation.x = 0.6; g.add(lid);
  g.add(mesh(new THREE.BoxGeometry(0.03, 0.8, 0.03), toon('#c9a043'), 0.6, 1.5, 0.1, 0));
  g.add(mesh(new THREE.BoxGeometry(2.2, 0.06, 0.32), toon('#f4ecd6'), 0, 1.22, 0.82, 0.012));
  for (let i = 0; i < 14; i++) if (i % 7 !== 2 && i % 7 !== 6) g.add(mesh(new THREE.BoxGeometry(0.07, 0.05, 0.18), black, -1.0 + i * 0.155, 1.27, 0.76, 0));
  const bench = new THREE.Group(); bench.position.set(0, 0, 1.4);
  bench.add(mesh(new THREE.BoxGeometry(1.0, 0.12, 0.4), toon('#9c2a44'), 0, 0.55, 0));
  for (const x of [-0.4, 0.4]) bench.add(mesh(new THREE.BoxGeometry(0.06, 0.5, 0.3), black, x, 0.25, 0, 0.01));
  g.add(bench);
  return g;
}

/** Big kettle drum (front) and a harp of strings on a gold frame. */
function drums(): THREE.Group {
  const g = new THREE.Group();
  const drum = mesh(new THREE.CylinderGeometry(0.75, 0.6, 0.9, 20), toon('#c9a043'), 0, 0.55, 0.1); g.add(drum);
  g.add(mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.04, 20), toon('#f4ecd6'), 0, 1.02, 0.1, 0.012));
  for (const [x, a] of [[-0.3, 0.5], [0.3, -0.5]] as const) { const st = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), toon('#8a5a34'), x, 1.3, 0.2, 0.01); st.rotation.z = a; g.add(st); }
  const harp = new THREE.Group(); harp.position.set(1.4, 0, -0.2);
  const gold = toon('#c9a043');
  harp.add(mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), gold, -0.5, 1.1, 0));
  harp.add(mesh(new THREE.BoxGeometry(1.1, 0.12, 0.12), gold, 0.05, 2.15, 0));
  const neck = mesh(new THREE.BoxGeometry(0.12, 1.7, 0.12), gold, 0.45, 1.25, 0); neck.rotation.z = 0.32; harp.add(neck);
  for (let i = 0; i < 6; i++) harp.add(mesh(new THREE.BoxGeometry(0.012, 1.5 - i * 0.18, 0.012), toon('#f4ecd6'), -0.36 + i * 0.13, 1.35 + i * 0.09 - 0.45 + 0.45, 0, 0));
  g.add(harp);
  return g;
}

/** Sala de Ensaio: rosy wallpaper, red velvet drapes, a cardboard grand piano, music stands in a half moon,
 *  drums and a harp, the orchestra's notice board and a giant clef painted on the back wall. */
function ensaio(): THREE.Group {
  const g = houseShell('papel_parede', 'madeira', '#f0c8cf');
  // velvet drapes in the corners
  const velvet = toon('#9c2a44', undefined, { side: THREE.DoubleSide });
  for (const x of [-7.6, 7.6]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 5.2), velvet); d.position.set(x, 2.7, -3.0); g.add(inked(d, 0.02)); }
  for (let i = 0; i < 5; i++) { const b = banner(1.2, 0.9, i % 2 ? '#9c2a44' : '#c9a043'); b.position.set(-4.8 + i * 2.4, 5.3, -3.02); g.add(b); }
  // a giant treble clef painted in gold on the back wall
  const clef = new THREE.Group(); clef.position.set(0.6, 3.1, -3.06);
  const goldLine = glow('#c9a043');
  const spiral = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 8, 24, Math.PI * 1.7), goldLine); spiral.position.set(0, -0.3, 0); clef.add(spiral);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 20, Math.PI * 1.3), goldLine); loop.position.set(0.05, 0.75, 0); loop.rotation.z = -0.6; clef.add(loop);
  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.9, 0.02), goldLine); stem.position.set(0.12, 0.25, 0); stem.rotation.z = -0.12; clef.add(stem);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), goldLine); dot.position.set(-0.1, -0.85, 0); clef.add(dot);
  g.add(clef);
  // staff lines across the wall
  for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.035), glow('#a8753f')); l.position.set(0.6, 2.6 + i * 0.22, -3.08); g.add(l); }
  const p = piano(); p.position.set(-5.0, 0, -2.2); g.add(p);
  // music stands and chairs in a half moon around the conductor's spot
  for (const [x, z, r] of [[-2.6, -2.1, 0.35], [-1.3, -2.5, 0.15], [2.0, -2.5, -0.15]] as const) {
    const s = musicStand(); s.position.set(x, 0, z); s.rotation.y = r; g.add(s);
    const c = chair(); c.position.set(x, 0, z - 0.55); c.rotation.y = r; g.add(c);
  }
  const d = drums(); d.position.set(5.4, 0, -2.2); g.add(d);
  const board = corkBoard(1.4, 1.0); board.position.set(3.2, 2.0, -3.0); g.add(board);
  // conductor's podium (low step the maestro stands in front of)
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.18, 0.8), toon('#ffffff', tiled('madeira', 1, 0.4)), 0.6, 0.09, -1.5));
  const lamp = hangingLamp(true); lamp.position.set(-3.0, 3.9, -1.6); g.add(lamp);
  const lamp2 = hangingLamp(true); lamp2.position.set(3.6, 3.9, -1.6); g.add(lamp2);
  return g;
}

export const BUILDERS: Record<string, () => THREE.Group> = { x4_ensaio: ensaio };
