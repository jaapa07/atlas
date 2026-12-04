/** 3D set pieces — extras of Capítulo 0 (Vila do Compasso e Prólogo): the windmill on the hill, its interior, hay bales and the fair booth. */
import * as THREE from 'three';
import { houseShell, houseWindow, cupboard, hangingLamp, banner, mesh, toon, glow, inked, tiled } from '../models';

const wood = (rx = 1, ry = 0.4): THREE.MeshToonMaterial => toon('#ffffff', tiled('madeira', rx, ry));

/** One sail of the windmill: a wooden spar with a lattice and a cream paper sail, pointing up (+y) from the hub. */
function sail(len: number, patch: boolean): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.14, len, 0.12), toon('#8a5a34'), 0, len / 2, 0.04, 0.02));
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.95, len * 0.78), toon('#f4ecd6', undefined, { side: THREE.DoubleSide }));
  cloth.position.set(0.56, len * 0.58, 0); g.add(inked(cloth, 0.02));
  for (let i = 0; i <= 4; i++) g.add(mesh(new THREE.BoxGeometry(1.08, 0.05, 0.05), toon('#8a5a34'), 0.52, len * 0.19 + i * len * 0.195, 0.05, 0));
  g.add(mesh(new THREE.BoxGeometry(0.05, len * 0.8, 0.05), toon('#8a5a34'), 1.04, len * 0.58, 0.05, 0));
  if (patch) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), toon('#e2483a', undefined, { side: THREE.DoubleSide })); p.position.set(0.7, len * 0.8, 0.02); g.add(inked(p, 0.012)); }
  return g;
}

/** The windmill of the hill (Alto do Moinho): whitewashed round tower, red conical roof, a door and four paper sails. */
function moinhoFora(): THREE.Group {
  const g = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.9, 4.6, 20), toon('#fbf4e4', tiled('pedra_clara', 5, 1.6)));
  tower.position.y = 2.3; g.add(inked(tower));
  g.add(mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.25, 20), toon('#d8cdb4'), 0, 0.12, 0, 0.03));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.85, 1.9, 20), toon('#ffffff', tiled('telhado', 3, 1)));
  roof.position.y = 5.5; g.add(inked(roof, 0.04));
  g.add(mesh(new THREE.SphereGeometry(0.16, 10, 8), toon('#c9a043'), 0, 6.5, 0, 0.02));
  // door and windows on the front face
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.7), toon('#6a4226')); door.position.set(0, 0.95, 1.86); g.add(door);
  g.add(mesh(new THREE.BoxGeometry(1.25, 0.14, 0.12), wood(), 0, 1.86, 1.86, 0.015));
  for (const sx of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.12, 1.75, 0.12), wood(), sx * 0.58, 0.9, 1.86, 0.015));
  g.add(mesh(new THREE.SphereGeometry(0.06, 6, 4), toon('#c9a043'), 0.3, 0.95, 1.92, 0));
  const win = new THREE.Mesh(new THREE.CircleGeometry(0.32, 16), glow('#fbe27a')); win.position.set(0.9, 3.0, 1.55); win.rotation.y = 0.5; g.add(win);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 6, 16), toon('#8a5a34')); ring.position.set(0.92, 3.0, 1.58); ring.rotation.y = 0.5; g.add(ring);
  // hub and sails in front of the cap
  const hub = new THREE.Group(); hub.position.set(0, 4.3, 1.75);
  hub.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 12), toon('#8a5a34'), 0, 0, -0.1, 0.02).rotateX(Math.PI / 2));
  for (let i = 0; i < 4; i++) { const s = sail(2.7, i === 1); s.rotation.z = (i / 4) * Math.PI * 2 + 0.35; s.position.z = 0.15; hub.add(s); }
  hub.add(mesh(new THREE.SphereGeometry(0.18, 10, 8), toon('#c9a043'), 0, 0, 0.25, 0.015));
  g.add(hub);
  // a little flour sack by the door
  const sack = mesh(new THREE.SphereGeometry(0.42, 10, 8), toon('#efe3c4'), -1.25, 0.38, 1.6, 0.02); sack.scale.set(1, 1.1, 0.85); g.add(sack);
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.18, 8), toon('#c79a62'), -1.25, 0.86, 1.6, 0.012));
  return g;
}

/** Hay bale lying on its side (Eira do Moinho). */
function feno(): THREE.Group {
  const g = new THREE.Group();
  const b = mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 16), toon('#e8c25a'), 0, 0.75, 0, 0.035); b.rotation.z = Math.PI / 2; g.add(b);
  for (const x of [-0.35, 0.35]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.035, 6, 20), toon('#8a5a34')); r.position.set(x, 0.75, 0); r.rotation.y = Math.PI / 2; g.add(r); }
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), toon('#d6a840')); face.position.set(0.66, 0.75, 0); face.rotation.y = Math.PI / 2; g.add(face);
  return g;
}

/** The fair booth of the castle yard (Barraca do Carimbo): striped awning, a counter with prizes and a sign. */
function barraca(): THREE.Group {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.16, 2.6, 0.16), wood(0.3, 2), sx * 1.25, 1.3, 0.4, 0.02));
  for (const sx of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.16, 2.6, 0.16), wood(0.3, 2), sx * 1.25, 1.3, -0.5, 0.02));
  // striped awning
  for (let i = 0; i < 6; i++) {
    const st = mesh(new THREE.BoxGeometry(0.44, 0.08, 1.35), toon(i % 2 ? '#f4ecd6' : '#e2483a'), -1.1 + i * 0.44, 2.72, 0.05, 0.015);
    st.rotation.x = 0.18; g.add(st);
  }
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.22, 10, Math.PI, Math.PI), toon(i % 2 ? '#f4ecd6' : '#e2483a', undefined, { side: THREE.DoubleSide })); f.position.set(-1.1 + i * 0.44, 2.6, 0.73); g.add(inked(f, 0.012)); }
  // counter
  g.add(mesh(new THREE.BoxGeometry(2.6, 1.0, 0.7), wood(1.2, 0.5), 0, 0.5, 0.35, 0.03));
  g.add(mesh(new THREE.BoxGeometry(2.8, 0.1, 0.85), toon('#c9a043'), 0, 1.05, 0.35, 0.015));
  const front = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.6), toon('#3f63a8')); front.position.set(0, 0.55, 0.71); g.add(front);
  for (const x of [-0.7, 0, 0.7]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.18, 14), toon('#f0c33c')); d.position.set(x, 0.55, 0.72); g.add(d); }
  // prizes on the back shelf: jars, a teddy of folded paper, little targets
  g.add(mesh(new THREE.BoxGeometry(2.4, 0.08, 0.4), wood(), 0, 1.75, -0.45, 0.015));
  for (const [x, c] of [[-0.9, '#6fb3a6'], [-0.45, '#f0c33c'], [0.85, '#c23b2e']] as const) g.add(mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.3, 10), toon(c), x, 1.94, -0.45, 0.015));
  const bear = mesh(new THREE.SphereGeometry(0.2, 8, 6), toon('#c79a62'), 0.25, 2.0, -0.45, 0.015); g.add(bear);
  g.add(mesh(new THREE.SphereGeometry(0.14, 8, 6), toon('#c79a62'), 0.25, 2.28, -0.45, 0.012));
  for (const [x, y] of [[-0.8, 1.3], [0.8, 1.35]] as const) {
    const t = new THREE.Group(); t.position.set(x, y, -0.55);
    for (const [r, c] of [[0.28, '#f4ecd6'], [0.2, '#e2483a'], [0.12, '#f4ecd6'], [0.05, '#f0c33c']] as const) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 18), toon(c)); d.position.z = (0.3 - r) * 0.1; t.add(d); }
    g.add(t);
  }
  const b = banner(0.7, 1.3, '#3f63a8'); b.position.set(1.6, 2.4, 0.4); g.add(b);
  return g;
}

/** Inside the windmill: whitewashed stone, the great millstone under its hopper, a wall gear, flour sacks and a ladder. */
function moinhoDentro(): THREE.Group {
  const g = houseShell('pedra_clara', 'madeira', '#f6eedd');
  // the millstone and hopper, back centre
  const mill = new THREE.Group(); mill.position.set(0, 0, -2.2);
  mill.add(mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.7, 24), wood(2, 0.3), 0, 0.35, 0, 0.03));
  const stone = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.38, 24), toon('#ffffff', tiled('pedra', 2, 0.4))); stone.position.y = 0.9; mill.add(inked(stone, 0.03));
  mill.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.4, 10), toon('#3a3f47'), 0, 1.12, 0, 0.015));
  const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.22, 0.9, 4, 1, true), toon('#ffffff', tiled('madeira', 1, 0.5), { side: THREE.DoubleSide })); hopper.position.y = 2.0; hopper.rotation.y = Math.PI / 4; mill.add(inked(hopper, 0.025));
  for (const sx of [-1, 1]) mill.add(mesh(new THREE.BoxGeometry(0.12, 2.6, 0.12), wood(0.3, 2), sx * 0.95, 1.3, -0.3, 0.015));
  mill.add(mesh(new THREE.BoxGeometry(2.1, 0.12, 0.14), wood(), 0, 2.5, -0.3, 0.015));
  mill.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 10), toon('#8a5a34'), 0, 3.6, 0, 0.02));
  // spilled flour around the stone
  const flour = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), toon('#fbf7ec')); flour.rotation.x = -Math.PI / 2; flour.position.y = 0.02; mill.add(flour);
  g.add(mill);
  // big gear on the back wall
  const gear = new THREE.Group(); gear.position.set(-3.6, 3.4, -3.0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.13, 8, 24), toon('#8a5a34')); gear.add(inked(rim, 0.02));
  for (let i = 0; i < 12; i++) { const t = mesh(new THREE.BoxGeometry(0.2, 0.26, 0.16), toon('#8a5a34'), Math.cos((i / 12) * Math.PI * 2) * 1.02, Math.sin((i / 12) * Math.PI * 2) * 1.02, 0, 0.012); t.rotation.z = (i / 12) * Math.PI * 2; gear.add(t); }
  for (let i = 0; i < 3; i++) { const sp = mesh(new THREE.BoxGeometry(1.7, 0.1, 0.08), toon('#6a4226'), 0, 0, 0.02, 0.012); sp.rotation.z = (i / 3) * Math.PI; gear.add(sp); }
  gear.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.2, 12), toon('#c9a043'), 0, 0, 0.06, 0.012).rotateX(Math.PI / 2));
  g.add(gear);
  // the lever that engages the stone
  const lever = new THREE.Group(); lever.position.set(3.2, 0, -2.6);
  lever.add(mesh(new THREE.BoxGeometry(0.5, 0.6, 0.4), wood(), 0, 0.3, 0, 0.02));
  const arm = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8), toon('#3a3f47'), 0.2, 1.1, 0, 0.015); arm.rotation.z = -0.45; lever.add(arm);
  lever.add(mesh(new THREE.SphereGeometry(0.14, 10, 8), toon('#e2483a'), 0.5, 1.72, 0, 0.015));
  g.add(lever);
  // flour sacks
  const sackMat = toon('#efe3c4');
  for (const [x, z, s] of [[-6.6, -2.4, 1.1], [-5.7, -2.7, 0.9], [-6.2, -1.7, 0.8], [5.9, -2.6, 1.0], [6.7, -2.2, 0.85]] as const) {
    const sk = mesh(new THREE.SphereGeometry(0.42 * s, 10, 8), sackMat, x, 0.4 * s, z, 0.02); sk.scale.y = 1.15; g.add(sk);
    g.add(mesh(new THREE.CylinderGeometry(0.08 * s, 0.14 * s, 0.16 * s, 8), toon('#c79a62'), x, 0.86 * s, z, 0.012));
  }
  // ladder up to the cap
  const lad = new THREE.Group(); lad.position.set(5.0, 0, -3.0); lad.rotation.x = -0.12;
  for (const sx of [-1, 1]) lad.add(mesh(new THREE.BoxGeometry(0.1, 5.0, 0.1), wood(0.2, 2), sx * 0.4, 2.5, 0, 0.015));
  for (let i = 0; i < 9; i++) lad.add(mesh(new THREE.BoxGeometry(0.8, 0.07, 0.07), wood(), 0, 0.4 + i * 0.52, 0, 0.01));
  g.add(lad);
  const shelf = cupboard(1.4, 2.2, 'potes'); shelf.position.set(-7.4, 0, -2.75); g.add(shelf);
  const w = houseWindow(1.2, 1.2, '#bfe0f2', '#e2483a'); w.position.set(-1.6, 3.0, -3.05); g.add(w);
  const w2 = houseWindow(1.0, 1.0, '#bfe0f2', '#e2483a'); w2.position.set(2.6, 3.4, -3.05); g.add(w2);
  const lamp = hangingLamp(true); lamp.position.set(0, 3.9, -0.6); g.add(lamp);
  return g;
}

export const BUILDERS: Record<string, () => THREE.Group> = {
  x0_moinho_fora: moinhoFora,
  x0_moinho_dentro: moinhoDentro,
  x0_feno: feno,
  x0_barraca: barraca,
};
