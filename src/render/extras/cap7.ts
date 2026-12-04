/** 3D set pieces — extras of Capítulo 7 (Montanha dos Espelhos). Helpers come from ../models (house shells, furniture…). */
import * as THREE from 'three';
import { houseShell, houseWindow, table, chair, cupboard, stove, hangingLamp, stoneBox, mesh, toon, glow, inked, tiled } from '../models';

const ICE = '#cfe8f6';

/** Wall mirror with a golden frame; front face at z=0. */
function mirror(w: number, h: number): THREE.Group {
  const g = new THREE.Group();
  const gold = toon('#c9a043');
  g.add(mesh(new THREE.BoxGeometry(w + 0.36, h + 0.36, 0.12), gold, 0, 0, -0.04, 0.025));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow('#dcefff')); glass.position.z = 0.03; g.add(glass);
  const sheen = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.18, h * 0.9), glow('#ffffff')); sheen.position.set(-w * 0.18, 0.05, 0.04); sheen.rotation.z = -0.35; g.add(sheen);
  const sheen2 = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.07, h * 0.6), glow('#ffffff')); sheen2.position.set(w * 0.05, 0.2, 0.04); sheen2.rotation.z = -0.35; g.add(sheen2);
  const crest = mesh(new THREE.ConeGeometry(0.3, 0.4, 4), gold, 0, h / 2 + 0.38, -0.02, 0.02); crest.rotation.y = Math.PI / 4; crest.scale.z = 0.3; g.add(crest);
  // rainbow edge: the mirror is a prism mirror
  const cols = ['#f2b8c6', '#f8e8a8', '#c8f2c8', '#b8e0f2'];
  cols.forEach((c, i) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.06), glow(c)); s.position.set(0, -h / 2 + 0.06 + i * 0.07, 0.035); g.add(s); });
  return g;
}

/** A faceted crystal (glowing octahedron stretched upwards). */
function crystal(r: number, color: string, x: number, y: number, z: number, tilt = 0): THREE.Mesh {
  const m = mesh(new THREE.OctahedronGeometry(r, 0), toon(color, undefined, { emissive: color }), x, y, z, 0.02);
  m.scale.y = 1.7; m.rotation.z = tilt;
  return m;
}

function frames(g: THREE.Group, x: number, y: number, z: number): void {
  for (const [dx, c, dy] of [[-0.9, '#3f63a8', 0.1], [0, '#c9584a', -0.15], [0.9, '#6f8f55', 0.1]] as const) {
    g.add(mesh(new THREE.BoxGeometry(0.75, 0.95, 0.08), toon('#8a5a34'), x + dx, y + dy, z, 0.02));
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.76), toon(c)); pic.position.set(x + dx, y + dy, z + 0.05); g.add(pic);
    const bear = new THREE.Mesh(new THREE.CircleGeometry(0.17, 14), toon('#f4f8fb')); bear.position.set(x + dx, y + dy + 0.08, z + 0.06); g.add(bear);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), toon('#5a6478')); shadow.scale.y = 0.35; shadow.position.set(x + dx + 0.08, y + dy - 0.26, z + 0.06); g.add(shadow);
  }
}

/** Vovô Iglu's home: ice-brick walls, the family's prism mirror, a stove that never goes out, portraits and a sled. */
function igluCasa(): THREE.Group {
  const g = houseShell('x7_gelo', 'madeira', '#ffffff');
  const m = mirror(1.7, 2.4); m.position.set(0, 2.45, -3.02); g.add(m);
  frames(g, -4.6, 2.8, -3.02);
  const st = stove(); st.position.set(2.8, 0, -2.6); g.add(st);
  const pots = cupboard(1.4, 2.6, 'potes'); pots.position.set(-6.9, 0, -2.75); g.add(pots);
  const t = table(1.8, 1.0, '#c9584a'); t.position.set(-2.4, 0, -2.2); g.add(t);
  const c = chair(); c.position.set(-1.2, 0, -2.4); c.rotation.y = -0.5; g.add(c);
  // a fish-shaped teapot on the table
  const fish = mesh(new THREE.SphereGeometry(0.22, 12, 8), toon('#6fb3a6'), -2.5, 1.18, -2.2, 0.015); fish.scale.set(1.5, 0.9, 0.8); g.add(fish);
  const tail = mesh(new THREE.ConeGeometry(0.16, 0.3, 4), toon('#6fb3a6'), -2.0, 1.18, -2.2, 0.015); tail.rotation.z = Math.PI / 2; g.add(tail);
  // the sled "Relâmpago"
  const sled = new THREE.Group(); sled.position.set(5.4, 0, -2.3);
  const wood = toon('#ffffff', tiled('madeira', 1, 0.3));
  for (const z of [-0.35, 0.35]) {
    sled.add(mesh(new THREE.BoxGeometry(2.0, 0.08, 0.08), toon('#3a3f47'), 0, 0.06, z, 0.015));
    const tip = mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 10, Math.PI), toon('#3a3f47'), 1.0, 0.28, z, 0.01); tip.rotation.z = -Math.PI / 2; sled.add(tip);
    for (const x of [-0.6, 0.5]) sled.add(mesh(new THREE.BoxGeometry(0.06, 0.32, 0.06), wood, x, 0.24, z, 0.01));
  }
  sled.add(mesh(new THREE.BoxGeometry(1.7, 0.1, 0.9), toon('#c23b2e'), -0.05, 0.45, 0, 0.02));
  sled.add(mesh(new THREE.BoxGeometry(0.1, 0.6, 0.9), toon('#c23b2e'), -0.9, 0.75, 0, 0.02));
  sled.add(mesh(new THREE.BoxGeometry(0.9, 0.08, 0.02), toon('#f0c33c'), 0, 0.46, 0.46, 0));
  sled.rotation.y = -0.15;
  g.add(sled);
  // round fur rug and a window full of snow
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), toon('#f4ecd6')); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.015, 1.4); g.add(rug);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.4, 24), toon('#c9584a')); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.02, 1.4); g.add(ring);
  const w = houseWindow(1.2, 1.1, '#eaf4fa', '#3f63a8'); w.position.set(5.6, 3.0, -3.05); g.add(w);
  const lamp = hangingLamp(true); lamp.position.set(-1.6, 3.9, -1.4); g.add(lamp);
  return g;
}

/** Dona Quartzo's cutting workshop: a bench with loupe and gems, a polishing wheel, crystal shelves and the vault corner. */
function lapidacao(): THREE.Group {
  const g = houseShell('x7_gelo', 'madeira', '#eef2ff');
  const bench = table(2.6, 1.0); bench.position.set(-4.6, 0, -2.3); g.add(bench);
  const gems: [number, string][] = [[-5.5, '#f2b8c6'], [-4.9, '#9fe8c0'], [-4.2, '#b8e0f2'], [-3.7, '#f8e8a8']];
  for (const [x, c] of gems) g.add(crystal(0.12, c, x, 1.12, -2.2));
  // big loupe on an arm
  const arm = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), toon('#3a3f47'), -4.6, 1.4, -2.55, 0.01); arm.rotation.z = 0.5; g.add(arm);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), glow('#e8f6ff')); lens.position.set(-4.3, 1.8, -2.4); g.add(lens);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 20), toon('#c9a043')); rim.position.set(-4.3, 1.8, -2.4); g.add(inked(rim, 0.015));
  // polishing wheel
  const wheel = new THREE.Group(); wheel.position.set(-1.2, 0, -2.4);
  wheel.add(stoneBox(0.9, 0.9, 0.7, 0, 0.45, 0, 'madeira', 1));
  const disc = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 24), toon('#9aa6b2'), 0, 1.5, 0, 0.02); disc.rotation.x = Math.PI / 2; wheel.add(disc);
  wheel.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), toon('#3a3f47'), 0, 1.5, 0, 0.01).rotateX(Math.PI / 2));
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), toon('#fff3c0', undefined, { side: THREE.DoubleSide })); note.position.set(0.35, 0.65, 0.36); note.rotation.z = 0.15; wheel.add(note);
  g.add(wheel);
  const w = houseWindow(1.4, 1.3, '#cfe8f6', '#d6c4f0'); w.position.set(1.0, 2.7, -3.05); g.add(w);
  // crystal shelf and a cluster in the vault corner
  const shelf = cupboard(1.4, 2.4, 'potes'); shelf.position.set(-6.9, 0, -2.75); g.add(shelf);
  const cluster = new THREE.Group(); cluster.position.set(6.6, 0, -2.6);
  cluster.add(crystal(0.35, '#b8e0f2', 0, 0.55, 0, 0.1), crystal(0.25, '#f2b8c6', 0.45, 0.4, 0.1, -0.4), crystal(0.22, '#9fe8c0', -0.45, 0.35, 0.15, 0.45), crystal(0.18, '#f8e8a8', 0.2, 0.28, 0.4, -0.2));
  g.add(cluster);
  const vault = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.12, 28), glow('#d6c4f0')); vault.rotation.x = -Math.PI / 2; vault.position.set(6.4, 0.02, 2.0); g.add(vault);
  const lamp = hangingLamp(true); lamp.position.set(-4.6, 3.9, -1.6); g.add(lamp);
  const lamp2 = hangingLamp(false); lamp2.position.set(4.4, 3.9, -1.2); g.add(lamp2);
  return g;
}

/** Mago Jabuti's brass telescope on a tripod. */
function luneta(): THREE.Group {
  const g = new THREE.Group();
  const leg = toon('#8a5a34');
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const l = mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.5, 6), leg, Math.cos(a) * 0.3, 0.7, Math.sin(a) * 0.3, 0.015);
    l.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); g.add(l);
  }
  g.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), toon('#3a3f47'), 0, 1.42, 0, 0.012));
  const tube = mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.4, 14), toon('#c9a043'), 0.2, 1.7, 0, 0.025); tube.rotation.z = -1.0; g.add(tube);
  const cap = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 14), toon('#3a3f47'), 0.78, 2.05, 0, 0.015); cap.rotation.z = -1.0; g.add(cap);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), glow('#cfe8ff')); lens.position.set(0.84, 2.09, 0); lens.rotation.y = Math.PI / 2; lens.rotation.x = -1.0; g.add(lens);
  return g;
}

/** The Penguin Emperor's ice throne: a faceted block seat with a jagged back and a foil crown. */
function tronoGelo(): THREE.Group {
  const g = new THREE.Group();
  const ice = toon(ICE, undefined, { emissive: '#22323e' });
  g.add(mesh(new THREE.BoxGeometry(3.0, 0.5, 1.4), ice, 0, 0.25, 0, 0.03));
  g.add(mesh(new THREE.BoxGeometry(2.0, 0.6, 1.0), ice, 0, 0.8, 0.05, 0.03));
  g.add(mesh(new THREE.BoxGeometry(2.4, 2.4, 0.4), ice, 0, 1.7, -0.5, 0.03));
  for (const [x, h] of [[-1.0, 0.9], [-0.5, 1.3], [0, 1.6], [0.5, 1.2], [1.0, 0.8]] as const) {
    const sp = mesh(new THREE.ConeGeometry(0.28, h, 4), ice, x, 2.9 + h / 2, -0.5, 0.02); sp.rotation.y = Math.PI / 4; g.add(sp);
  }
  for (const sx of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.35, 0.9, 1.0), ice, sx * 1.15, 1.15, 0.05, 0.025));
  const sheen = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 1.8), glow('#ffffff')); sheen.position.set(-0.6, 1.8, -0.29); sheen.rotation.z = -0.3; g.add(sheen);
  // a little foil crown left on the seat
  const crown = mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.2, 6, 1, true), toon('#e0bf62', undefined, { side: THREE.DoubleSide }), 0.4, 1.22, 0.2, 0.015); g.add(crown);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const p = mesh(new THREE.ConeGeometry(0.05, 0.14, 4), toon('#e0bf62'), 0.4 + Math.cos(a) * 0.23, 1.39, 0.2 + Math.sin(a) * 0.23, 0.01); g.add(p); }
  // rainbow carpet in front
  const cols = ['#f2b8c6', '#f8e8a8', '#c8f2c8', '#b8e0f2'];
  cols.forEach((c, i) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 3.4), toon(c)); s.rotation.x = -Math.PI / 2; s.position.set(-0.52 + i * 0.35, 0.02, 2.4); g.add(s); });
  return g;
}

export const BUILDERS: Record<string, () => THREE.Group> = {
  x7_luneta: luneta,
  x7_trono: tronoGelo,
  x7_iglu_casa: igluCasa,
  x7_lapidacao: lapidacao,
};
