/** 3D set pieces — extras of Capítulo 1 (Bosque das Lanternas): mushrooms of the Vale dos Cogumelos, Seu Morel's mushroom house inside and out. */
import * as THREE from 'three';
import { houseShell, table, cupboard, stove, mesh, toon, glow, inked, tiled } from '../models';

const wood = (rx = 1, ry = 0.4): THREE.MeshToonMaterial => toon('#ffffff', tiled('madeira', rx, ry));

/** Dome cap (half sphere flattened) with paper dots. */
function cap(r: number, color: string, dots: string | null, flat = 0.55, mat?: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat ?? toon(color));
  c.scale.y = flat; g.add(inked(c, 0.03));
  const under = new THREE.Mesh(new THREE.CircleGeometry(r * 0.98, 20), toon('#efe3c4', undefined, { side: THREE.DoubleSide })); under.rotation.x = Math.PI / 2; under.position.y = 0.01; g.add(under);
  if (dots) {
    const n = Math.max(4, Math.round(r * 6));
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, k = 0.35 + ((i * 37) % 10) / 18;
      const x = Math.cos(a) * r * k * 0.85, z = Math.sin(a) * r * k * 0.85;
      const y = Math.sqrt(Math.max(0, r * r - x * x - z * z)) * flat;
      const d = new THREE.Mesh(new THREE.SphereGeometry(r * 0.1, 8, 6), toon(dots)); d.position.set(x, y, z); d.scale.y = 0.45; g.add(d);
    }
  }
  return g;
}

/** A single mushroom: stem plus dotted cap. */
function mushroom(stemH: number, capR: number, color: string, dots: string | null = '#f4ecd6'): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(capR * 0.28, capR * 0.36, stemH, 12), toon('#f4ecd6'), 0, stemH / 2, 0, 0.03));
  const c = cap(capR, color, dots); c.position.y = stemH; g.add(c);
  return g;
}

/** Plate-puzzle marker mushrooms: one colour each. */
const marker = (color: string, dots: string | null): (() => THREE.Group) => () => mushroom(1.0, 0.75, color, dots);

/** Cluster of three small mushrooms (decoration). */
function moita(): THREE.Group {
  const g = new THREE.Group();
  for (const [x, z, h, r, c] of [[0, 0, 0.8, 0.55, '#e2483a'], [0.55, 0.25, 0.5, 0.38, '#f0c33c'], [-0.45, 0.3, 0.4, 0.3, '#c79a62']] as const) { const m = mushroom(h, r, c, c === '#c79a62' ? null : '#f4ecd6'); m.position.set(x, 0, z); g.add(m); }
  return g;
}

/** The giant mushroom of the Vale, with a bark latch ring on its stem (Ferrolho knocks the hidden sprout loose). */
function gigante(): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.55, 0.75, 3.0, 16), toon('#f4ecd6'), 0, 1.5, 0, 0.035));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.1, 8, 20), toon('#ffffff', tiled('casca', 2, 0.3))); ring.rotation.x = Math.PI / 2; ring.position.y = 1.1; g.add(inked(ring, 0.02));
  g.add(mesh(new THREE.BoxGeometry(0.36, 0.3, 0.16), toon('#c9a043'), 0, 1.1, 0.7, 0.02));
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.9, 0.4, 16, 1, true), toon('#efe3c4', undefined, { side: THREE.DoubleSide })); skirt.position.y = 2.4; g.add(inked(skirt, 0.02));
  const c = cap(2.0, '#7a4fa0', '#fbe27a', 0.5); c.position.y = 3.0; g.add(c);
  return g;
}

/** Glowing teal mushrooms for the dark burrow: their caps are lit and carry one small light. */
function luz(): THREE.Group {
  const g = new THREE.Group();
  for (const [x, z, h, r] of [[0, 0, 0.9, 0.5], [0.5, 0.3, 0.6, 0.35], [-0.42, 0.22, 0.45, 0.28]] as const) {
    g.add(mesh(new THREE.CylinderGeometry(r * 0.25, r * 0.32, h, 10), toon('#e8f4ee'), x, h / 2, z, 0.02));
    const c = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), glow('#7ff0dc')); c.scale.y = 0.6; c.position.set(x, h, z); c.name = 'flame'; g.add(c);
  }
  const l = new THREE.PointLight('#7ff0dc', 6, 7, 1.6); l.position.set(0, 1.4, 0.6); g.add(l);
  return g;
}

/** Seu Morel's mushroom house: a fat cream stem with a door and round windows under a great red dotted cap. */
function casaFora(): THREE.Group {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.8, 2.9, 22), toon('#f4ecd6', tiled('papel_parede', 3, 1)));
  stem.position.y = 1.45; g.add(inked(stem));
  const door = new THREE.Mesh(new THREE.CircleGeometry(0.6, 18, 0, Math.PI), toon('#6a4226')); door.position.set(0, 1.5, 1.79); g.add(door);
  const doorLow = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.5), toon('#6a4226')); doorLow.position.set(0, 0.75, 1.79); g.add(doorLow);
  g.add(mesh(new THREE.SphereGeometry(0.07, 6, 4), toon('#c9a043'), 0.36, 0.85, 1.84, 0));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(1.5 - i * 0.2, 0.12, 0.35), toon('#9a9080'), 0, 0.06 + i * 0.0, 2.0 + i * 0.3, 0.015));
  for (const [x, y, ry] of [[-1.05, 2.0, -0.6], [1.1, 1.9, 0.6]] as const) {
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.32, 16), glow('#fbe27a')); w.position.set(x, y, 1.42); w.rotation.y = ry; g.add(w);
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 6, 16), toon('#8a5a34')); r.position.set(x * 1.02, y, 1.45); r.rotation.y = ry; g.add(r);
  }
  const c = cap(3.0, '#d8443a', '#f4ecd6', 0.58); c.position.y = 2.85; g.add(c);
  // chimney poking through the cap, and a little mailbox mushroom
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.0, 10), toon('#ffffff', tiled('tijolo', 0.5, 0.6)), 1.2, 4.3, -0.6, 0.02));
  const mail = mushroom(0.9, 0.35, '#3f63a8'); mail.position.set(2.2, 0, 1.4); g.add(mail);
  return g;
}

/** Inside Seu Morel's house: round-feeling walls, a spore-jar cupboard, a stove, a table with mushroom stools, a music box and a bed. */
function casaDentro(): THREE.Group {
  const g = houseShell('papel_parede', 'madeira', '#e9dcc4');
  // beams painted as a cap seen from below: radial gills on the back wall
  for (let i = 0; i < 9; i++) { const b = mesh(new THREE.BoxGeometry(0.08, 2.2, 0.06), toon('#d9c3a0'), -6 + i * 1.5, 4.2, -3.05, 0); b.rotation.z = (i - 4) * 0.12; g.add(b); }
  const st = stove(); st.position.set(-4.4, 0, -2.6); g.add(st);
  const jars = cupboard(1.6, 2.6, 'potes'); jars.position.set(-6.7, 0, -2.75); g.add(jars);
  // glowing spore jars on the cupboard top
  for (const x of [-7.2, -6.7, -6.2]) { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 10), glow('#7ff0dc')); j.position.set(x, 2.78, -2.7); j.name = 'flame'; g.add(j); }
  const t = table(2.0, 1.1, '#e2483a'); t.position.set(-1.6, 0, -2.0); g.add(t);
  for (const x of [-2.6, -0.6]) { const s = mushroom(0.5, 0.36, '#c79a62', null); s.position.set(x, 0, -1.5); g.add(s); }
  g.add(mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.2, 10), toon('#f4ecd6'), -1.9, 1.06, -2.0, 0.012));
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 16), toon('#3f63a8'), -1.3, 1.0, -2.0, 0.012));
  // music box on a stand (the Ciranda dos Esporos)
  const box = new THREE.Group(); box.position.set(1.8, 0, -2.5);
  box.add(mesh(new THREE.CylinderGeometry(0.25, 0.35, 0.9, 10), wood(0.5, 0.5), 0, 0.45, 0, 0.02));
  box.add(mesh(new THREE.BoxGeometry(0.9, 0.45, 0.6), toon('#7a4fa0'), 0, 1.12, 0, 0.02));
  const lid = mesh(new THREE.BoxGeometry(0.9, 0.06, 0.6), toon('#c9a043'), 0, 1.5, -0.2, 0.015); lid.rotation.x = -0.9; g.add(box); box.add(lid);
  const tiny = mushroom(0.25, 0.14, '#e2483a'); tiny.position.set(0, 1.35, 0.05); box.add(tiny);
  box.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), toon('#c9a043'), 0.5, 1.12, 0, 0.01).rotateZ(Math.PI / 2));
  // bed with a quilt of patches
  const bed = new THREE.Group(); bed.position.set(5.6, 0, -2.3);
  bed.add(mesh(new THREE.BoxGeometry(2.4, 0.5, 1.3), wood(), 0, 0.25, 0));
  for (let i = 0; i < 4; i++) bed.add(mesh(new THREE.BoxGeometry(0.55, 0.22, 1.2), toon(['#6fb3a6', '#f0c33c', '#e2483a', '#3f63a8'][i]), -0.82 + i * 0.55, 0.6, 0.02, 0.012));
  bed.add(mesh(new THREE.BoxGeometry(0.55, 0.2, 0.8), toon('#f4ecd6'), 0.85, 0.82, 0));
  const head = cap(0.75, '#d8443a', '#f4ecd6', 0.5); head.position.set(1.25, 0.6, 0); head.rotation.z = -Math.PI / 2; bed.add(head);
  g.add(bed);
  // round window full of evening sky
  const win = new THREE.Group(); win.position.set(4.0, 3.0, -3.05);
  win.add(new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), glow('#f6c27a')));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.1, 8, 24), toon('#8a5a34')); ring.position.z = 0.04; win.add(inked(ring, 0.02));
  g.add(win);
  // hanging mushroom lamps
  for (const x of [-3.2, 2.6]) {
    const l = new THREE.Group(); l.position.set(x, 4.2, -1.4);
    l.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.0, 4), toon('#2a2230'), 0, 0.5, 0, 0));
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon('#e2483a', undefined, { side: THREE.DoubleSide })); c.scale.y = 0.6; l.add(inked(c, 0.02));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), glow('#fff1b8')); bulb.position.y = -0.1; bulb.name = 'flame'; l.add(bulb);
    const pl = new THREE.PointLight('#ffe0a0', 6, 9, 1.5); pl.position.y = -0.4; l.add(pl);
    g.add(l);
  }
  // a trapdoor to the cellar in the right half of the floor
  const trap = mesh(new THREE.BoxGeometry(1.4, 0.04, 1.0), wood(1, 0.6), 5.4, 0.02, 2.6, 0.015); g.add(trap);
  g.add(mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 12), toon('#3a3f47'), 5.4, 0.05, 2.25, 0).rotateX(Math.PI / 2));
  return g;
}

export const BUILDERS: Record<string, () => THREE.Group> = {
  x1_cog_vermelho: marker('#e2483a', '#f4ecd6'),
  x1_cog_amarelo: marker('#f0c33c', '#fffaf0'),
  x1_cog_azul: marker('#3f63a8', '#bfe0f2'),
  x1_cog_branco: marker('#f8f4ea', null),
  x1_cog_moita: moita,
  x1_cog_gigante: gigante,
  x1_cog_luz: luz,
  x1_casa_fora: casaFora,
  x1_casa_dentro: casaDentro,
};
