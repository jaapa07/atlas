/** 3D set pieces — extras of Capítulo 2 (Deserto dos Relógios). Helpers come from ../models (house shells, furniture…). */
import * as THREE from 'three';
import { houseShell, table, chair, cupboard, hangingLamp, banner, corkBoard, mesh, toon, glow, inked, tiled } from '../models';

/** A round wall clock: face, rim, two hands pointing at `h` and `m` (0..1 of a turn). Front at z=0. */
function wallClock(r: number, rim: string, h: number, m: number): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 24), toon('#f4ecd6')));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.12, 8, 24), toon(rim)); ring.position.z = 0.02; g.add(inked(ring, 0.015));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const t = mesh(new THREE.BoxGeometry(r * 0.06, r * 0.18, 0.01), toon('#2a2230'), Math.sin(a) * r * 0.78, Math.cos(a) * r * 0.78, 0.02, 0); t.rotation.z = -a; g.add(t); }
  for (const [turn, len, w] of [[h, 0.5, 0.09], [m, 0.75, 0.06]] as const) {
    const hand = new THREE.Group(); hand.rotation.z = -turn * Math.PI * 2; hand.position.z = 0.04;
    hand.add(mesh(new THREE.BoxGeometry(r * w, r * len, 0.02), toon('#2a2230'), 0, (r * len) / 2, 0, 0));
    g.add(hand);
  }
  g.add(mesh(new THREE.CylinderGeometry(r * 0.08, r * 0.08, 0.04, 10), toon('#c9a043'), 0, 0, 0.06, 0).rotateX(Math.PI / 2));
  return g;
}

/** A little cuckoo house clock with a pendulum and pine-cone weights. Front at z=0. */
function cuckoo(color: string): THREE.Group {
  const g = new THREE.Group();
  const wood = toon(color);
  g.add(mesh(new THREE.BoxGeometry(0.7, 0.7, 0.25), wood, 0, 0, -0.1, 0.02));
  const roof = mesh(new THREE.ConeGeometry(0.58, 0.38, 4), toon('#6a4226'), 0, 0.53, -0.1, 0.02); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.5; g.add(roof);
  const face = wallClock(0.2, '#c9a043', 0.1, 0.6); face.position.set(0, -0.05, 0.03); g.add(face);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.12), toon('#2a1a12')); door.position.set(0, 0.24, 0.04); g.add(door);
  const bird = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), toon('#f0c33c')); bird.position.set(0, 0.24, 0.1); g.add(bird);
  g.add(mesh(new THREE.BoxGeometry(0.02, 0.5, 0.02), toon('#c9a043'), 0, -0.6, 0.0, 0));
  g.add(mesh(new THREE.CircleGeometry(0.09, 12), toon('#c9a043', undefined, { side: THREE.DoubleSide }), 0, -0.86, 0.02, 0.01));
  for (const x of [-0.18, 0.18]) g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.2, 8), toon('#6a4226'), x, -0.75 - Math.abs(x), 0, 0.012));
  return g;
}

/** Seu Pêndulo's tent workshop: sand-coloured cloth walls, a wall of cuckoo clocks, a grandfather clock,
 *  a workbench with gears and lenses, a giant hourglass and the cuckoo's agenda pinned on the right. */
function relojoaria(): THREE.Group {
  const g = houseShell('papel_parede', 'madeira', '#f1d39c');
  // striped tent cloth falling from the beams
  for (let i = 0; i < 9; i++) { const b = banner(1.6, 1.3, i % 2 ? '#e7a85c' : '#f4ecd6'); b.position.set(-7.6 + i * 1.9, 5.4, -3.02); g.add(b); }
  // wall of cuckoo clocks (left)
  const cols = ['#8a5a34', '#a8753f', '#6f4a2c', '#9c6a3a'];
  [[-6.4, 3.4], [-5.2, 3.9], [-4.0, 3.3], [-5.8, 2.3], [-4.6, 2.4], [-3.4, 2.2]].forEach(([x, y], i) => { const c = cuckoo(cols[i % cols.length]); c.position.set(x, y, -2.95); g.add(c); });
  // big clocks above the workbench, all at different hours
  [[-2.2, 3.6, 0.45, '#c9a043', 0.1, 0.5], [-0.6, 4.0, 0.35, '#3f63a8', 0.4, 0.15], [0.9, 3.5, 0.5, '#c23b2e', 0.75, 0.9]].forEach(([x, y, r, c, h, m]) => {
    const k = wallClock(r as number, c as string, h as number, m as number); k.position.set(x as number, y as number, -3.02); g.add(k);
  });
  // workbench with gears, a magnifier and a half sandwich
  const bench = table(2.4, 1.0, '#2a9d9a'); bench.position.set(-1.4, 0, -2.4); g.add(bench);
  const brass = toon('#c9a043');
  for (const [x, z, r] of [[-2.2, -2.3, 0.18], [-1.8, -2.55, 0.12], [-0.9, -2.2, 0.22]] as const) {
    const gear = mesh(new THREE.CylinderGeometry(r, r, 0.05, 10), brass, x, 1.0, z, 0.012); g.add(gear);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.add(mesh(new THREE.BoxGeometry(0.06, 0.05, 0.06), brass, x + Math.cos(a) * (r + 0.03), 1.0, z + Math.sin(a) * (r + 0.03), 0)); }
  }
  const lens = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 16), toon('#3a3f47')); lens.position.set(-0.4, 1.25, -2.4); lens.rotation.x = -0.4; g.add(inked(lens, 0.01));
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), new THREE.MeshBasicMaterial({ color: '#bfe0f2', transparent: true, opacity: 0.6 })); glass.position.copy(lens.position); glass.rotation.x = -0.4; g.add(glass);
  const sand = mesh(new THREE.BoxGeometry(0.4, 0.12, 0.3), toon('#e7c08a'), -2.6, 1.02, -2.05, 0.012); g.add(sand);
  const st = chair(); st.position.set(-1.4, 0, -1.7); st.rotation.y = Math.PI; g.add(st);
  // grandfather clock
  const gf = new THREE.Group(); gf.position.set(2.8, 0, -2.85);
  const wood = toon('#ffffff', tiled('madeira', 0.6, 2));
  gf.add(mesh(new THREE.BoxGeometry(1.0, 3.4, 0.5), wood, 0, 1.7, 0));
  const gface = wallClock(0.36, '#c9a043', 0, 0); gface.position.set(0, 2.85, 0.27); gf.add(gface);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.4), toon('#2a1a12')); win.position.set(0, 1.4, 0.26); gf.add(win);
  const pend = new THREE.Group(); pend.position.set(0, 2.1, 0.3);
  pend.add(mesh(new THREE.BoxGeometry(0.03, 1.0, 0.02), brass, 0, -0.5, 0, 0));
  pend.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 16), brass, 0, -1.05, 0, 0.012).rotateX(Math.PI / 2));
  pend.rotation.z = 0.18; gf.add(pend);
  g.add(gf);
  // giant hourglass on the floor (right corner)
  const hg = new THREE.Group(); hg.position.set(6.6, 0, -2.4);
  for (const y of [0.08, 2.0]) hg.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 16), wood, 0, y, 0));
  for (const a of [0, 2.1, 4.2]) hg.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 6), wood, Math.cos(a) * 0.48, 1.04, Math.sin(a) * 0.48, 0.012));
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#e6f2f6', transparent: true, opacity: 0.45 });
  for (const [y, f] of [[0.55, 1], [1.5, -1]] as const) { const b = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 16), bulbMat); b.position.y = y; b.rotation.x = f > 0 ? Math.PI : 0; hg.add(b); }
  const pile = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.3, 16), toon('#e7c08a')); pile.position.y = 0.31; hg.add(pile);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.25, 16), toon('#e7c08a')); top.position.y = 1.3; top.rotation.x = Math.PI; hg.add(top);
  g.add(hg);
  // the cuckoo's agenda and a shelf of spare parts
  const agenda = corkBoard(1.6, 1.2); agenda.position.set(5.2, 2.5, -3.0); g.add(agenda);
  const parts = cupboard(1.2, 2.0, 'potes'); parts.position.set(4.3, 0, -2.75); g.add(parts);
  // a round window full of dunes
  const w = new THREE.Group(); w.position.set(0.9, 2.1, -3.05);
  w.add(new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), glow('#f6d58a')));
  const dune = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20, 0, Math.PI), glow('#e7a85c')); dune.position.set(0.1, -0.5, 0.01); dune.scale.y = 0.5; w.add(dune);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.12, 14), glow('#fff3c0')); sun.position.set(-0.2, 0.2, 0.01); w.add(sun);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.08, 8, 24), toon('#8a5a34')); ring.position.z = 0.04; w.add(inked(ring, 0.015));
  g.add(w);
  // floor rug under the plate dial
  const rug = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.35, 32), glow('#c9a043')); rug.rotation.x = -Math.PI / 2; rug.position.set(4.2, 0.02, 2.6); g.add(rug);
  const lamp = hangingLamp(true); lamp.position.set(-1.4, 3.9, -1.7); g.add(lamp);
  const lamp2 = hangingLamp(true); lamp2.position.set(4.2, 4.0, 1.0); g.add(lamp2);
  return g;
}

export const BUILDERS: Record<string, () => THREE.Group> = { x2_relojoaria: relojoaria };
