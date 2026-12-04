/** 3D set pieces — extras of Capítulo 8 (Arquivo do Mundo). Helpers come from ../models (house shells, furniture…). */
import * as THREE from 'three';
import { houseShell, houseWindow, table, chair, cupboard, hangingLamp, corkBoard, stoneBox, mesh, toon, glow, tiled } from '../models';

const LEATHER = '#6b3a2a';
const GOLD = '#d9a93a';
const BOOKS = ['#3f63a8', '#c9584a', '#6f8f55', '#c9a043', '#7a4a8c', '#2f7f86'];

/** A row of book spines standing on a shelf board, starting at x and growing to the right. */
function books(g: THREE.Group, x: number, y: number, z: number, w: number, seed = 0): void {
  let cx = x;
  let i = seed;
  while (cx < x + w - 0.12) {
    const bw = 0.12 + ((i * 37) % 5) * 0.025;
    const bh = 0.42 + ((i * 53) % 4) * 0.06;
    const b = mesh(new THREE.BoxGeometry(bw, bh, 0.32), toon(BOOKS[i % BOOKS.length]), cx + bw / 2, y + bh / 2, z, 0.012);
    if (i % 7 === 3) { b.rotation.z = -0.18; b.position.x += 0.04; }
    g.add(b);
    cx += bw + 0.02; i++;
  }
}

/** The Mapoteca card catalogue: a wide cabinet of small drawers with brass pulls, a stamp and a tray of cards. */
function fichario(): THREE.Group {
  const g = new THREE.Group();
  const wood = toon('#ffffff', tiled('madeira', 1.4, 1));
  g.add(mesh(new THREE.BoxGeometry(2.8, 1.5, 0.8), wood, 0, 0.75, 0));
  const front = toon('#9a6a3e');
  const brass = toon(GOLD);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const x = -1.1 + c * 0.55, y = 0.32 + r * 0.42;
    g.add(mesh(new THREE.BoxGeometry(0.48, 0.34, 0.06), front, x, y, 0.42, 0.012));
    g.add(mesh(new THREE.BoxGeometry(0.16, 0.05, 0.05), brass, x, y - 0.06, 0.47, 0));
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.1), toon('#f3e3b0')); lab.position.set(x, y + 0.07, 0.452); g.add(lab);
  }
  // one drawer pulled out, overflowing with cards
  const dr = mesh(new THREE.BoxGeometry(0.48, 0.3, 0.6), front, 1.1, 1.16, 0.62, 0.012); g.add(dr);
  for (let k = 0; k < 5; k++) { const card = mesh(new THREE.BoxGeometry(0.4, 0.3, 0.02), toon('#f3e3b0'), 1.1, 1.36, 0.42 + k * 0.1, 0.008); card.rotation.x = -0.25; g.add(card); }
  // top: big rubber stamp, ink pad and a tilted pile of cards
  g.add(mesh(new THREE.BoxGeometry(0.5, 0.05, 0.34), toon('#2a2230'), -0.7, 1.53, 0.05, 0.01));
  g.add(mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.12, 12), toon('#c23b2e'), -0.2, 1.56, 0.1, 0.012));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8), toon('#8a5a34'), -0.2, 1.75, 0.1, 0.01));
  g.add(mesh(new THREE.SphereGeometry(0.1, 10, 8), toon('#8a5a34'), -0.2, 1.93, 0.1, 0.01));
  for (let k = 0; k < 4; k++) { const c = mesh(new THREE.BoxGeometry(0.46, 0.02, 0.32), toon(k % 2 ? '#f3e3b0' : '#e8b85a'), 0.6, 1.52 + k * 0.025, 0.05, 0.006); c.rotation.y = k * 0.18; g.add(c); }
  // a faded map pinned above, half its lines gone
  const map = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), toon('#efe3c4')); map.position.set(0, 2.5, -0.38); g.add(map);
  const coast = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.36, 18, 1, 0, Math.PI * 1.2), toon('#a9bccb')); coast.position.set(-0.3, 2.5, -0.37); g.add(coast);
  const route = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.04), toon('#d8b8b0')); route.position.set(0.4, 2.3, -0.37); route.rotation.z = 0.4; g.add(route);
  g.add(mesh(new THREE.BoxGeometry(1.95, 0.08, 0.06), toon('#8a5a34'), 0, 3.08, -0.36, 0.01));
  return g;
}

/** A doorway set into a wall of books (front at z≈0.3): the way into the Oficina de Restauro. */
function porta(): THREE.Group {
  const g = new THREE.Group();
  const wood = toon('#ffffff', tiled('madeira', 1, 1.6));
  // book walls each side of the door
  for (const sx of [-1, 1]) {
    g.add(mesh(new THREE.BoxGeometry(0.9, 3.6, 0.6), wood, sx * 1.25, 1.8, 0));
    for (let r = 0; r < 4; r++) {
      g.add(mesh(new THREE.BoxGeometry(0.84, 0.05, 0.55), toon('#7a5030'), sx * 1.25, 0.25 + r * 0.85, 0.05, 0.01));
      books(g, sx * 1.25 - 0.4, 0.28 + r * 0.85, 0.12, 0.8, r * 3 + (sx > 0 ? 11 : 0));
    }
  }
  // lintel with a painted sign and the door itself, ajar
  g.add(mesh(new THREE.BoxGeometry(3.4, 0.5, 0.7), wood, 0, 3.85, 0));
  const sign = mesh(new THREE.BoxGeometry(1.7, 0.36, 0.05), toon('#f4ecd6'), 0, 3.85, 0.38, 0.015); g.add(sign);
  const cross = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.07), toon('#c23b2e')); cross.position.set(-0.6, 3.85, 0.415); g.add(cross);
  const cross2 = cross.clone(); cross2.rotation.z = Math.PI / 2; g.add(cross2);
  const bandage = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.08), toon('#8d7a58')); bandage.position.set(0.25, 3.85, 0.415); g.add(bandage);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2), toon('#1d1824')); dark.position.set(0, 1.6, -0.2); g.add(dark);
  const glowIn = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 3.0), glow('#f6d48a')); glowIn.position.set(0.5, 1.55, -0.18); g.add(glowIn);
  const door = mesh(new THREE.BoxGeometry(1.1, 3.1, 0.1), toon('#ffffff', tiled('madeira', 0.6, 1.4)), -0.45, 1.55, 0.25, 0.02);
  door.rotation.y = -0.6; g.add(door);
  g.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), toon(GOLD), -0.05, 1.5, 0.6, 0.008));
  return g;
}

/** The moth nest in the attic: a lumpy cocoon of shredded pages, nibbled drawers and a cracked catalogue cabinet. */
function ninho(): THREE.Group {
  const g = new THREE.Group();
  const paper = ['#f4ecd6', '#e8dcc0', '#efe3c4', '#d9c9a4'];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39, r = 0.4 + (i % 5) * 0.28;
    const s = mesh(new THREE.BoxGeometry(0.5 + (i % 3) * 0.2, 0.04, 0.3), toon(paper[i % 4]), Math.cos(a) * r * 1.4, 0.2 + (i % 6) * 0.32, Math.sin(a) * r * 0.5, 0.01);
    s.rotation.set(i * 0.7, i * 1.3, i * 0.4); g.add(s);
  }
  const cocoon = mesh(new THREE.SphereGeometry(1.1, 12, 10), toon('#efe3c4', tiled('papel_parede', 1, 1)), 0, 1.3, -0.2, 0.03);
  cocoon.scale.set(1.3, 1.1, 0.8); g.add(cocoon);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.42, 14), toon('#2a2230')); hole.position.set(0.2, 1.3, 0.68); hole.scale.y = 1.3; g.add(hole);
  // half-eaten drawers lying around
  for (const [x, rz] of [[-1.9, 0.3], [1.9, -0.2]] as const) {
    const d = mesh(new THREE.BoxGeometry(0.6, 0.36, 0.7), toon('#9a6a3e'), x, 0.18, 0.2, 0.015); d.rotation.y = rz; g.add(d);
    const bite = new THREE.Mesh(new THREE.CircleGeometry(0.14, 10), toon('#2a2230')); bite.position.set(x + 0.15, 0.3, 0.56); g.add(bite);
  }
  // threads of gnawed string hanging from the rafters
  for (const x of [-1.4, -0.4, 0.8, 1.6]) g.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.6, 4), toon('#c9a043'), x, 3.6, -0.3, 0));
  g.add(mesh(new THREE.BoxGeometry(5.2, 0.24, 0.3), toon('#ffffff', tiled('madeira', 4, 0.3)), 0, 4.4, -0.3));
  return g;
}

/** Restoration workshop: a big screw press, sewing frame with a half-sewn spine, glue pots, a drying line of pages and patient books. */
function restauro(): THREE.Group {
  const g = houseShell('papel_parede', 'madeira', '#f2e6cc');
  const iron = toon('#3a3f47');
  const wood = toon('#ffffff', tiled('madeira', 0.8, 0.8));
  // screw press (left)
  const press = new THREE.Group(); press.position.set(-5.0, 0, -2.3);
  for (const sx of [-1, 1]) press.add(mesh(new THREE.BoxGeometry(0.2, 2.2, 0.5), iron, sx * 0.75, 1.1, 0, 0.02));
  press.add(mesh(new THREE.BoxGeometry(1.8, 0.25, 0.6), iron, 0, 2.2, 0, 0.02));
  press.add(mesh(new THREE.BoxGeometry(1.3, 0.3, 0.8), wood, 0, 0.55, 0, 0.02));
  press.add(mesh(new THREE.BoxGeometry(1.3, 0.2, 0.8), wood, 0, 1.0, 0, 0.02));
  press.add(mesh(new THREE.BoxGeometry(1.1, 0.14, 0.62), toon('#c9584a'), 0, 0.78, 0, 0.01));
  press.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 8), toon('#c9a043'), 0, 1.65, 0, 0.01));
  const wheel = mesh(new THREE.TorusGeometry(0.42, 0.05, 6, 16), iron, 0, 2.55, 0, 0.01); wheel.rotation.x = Math.PI / 2; press.add(wheel);
  const env = mesh(new THREE.BoxGeometry(0.5, 0.02, 0.34), toon('#f3e3b0'), 0.5, 0.91, 0.36, 0.006); env.rotation.y = 0.3; press.add(env);
  g.add(press);
  // drying line with pages and pegs (centre, back)
  g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 4.4, 4), toon('#8d7a58'), -0.4, 3.6, -2.9, 0).rotateZ(Math.PI / 2));
  for (let i = 0; i < 6; i++) {
    const x = -2.2 + i * 0.72;
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.66), toon(i % 2 ? '#f4ecd6' : '#efe3c4', undefined, { side: THREE.DoubleSide }));
    pg.position.set(x, 3.22, -2.88); pg.rotation.z = (i % 3 - 1) * 0.06; g.add(pg);
    g.add(mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), toon(BOOKS[i]), x, 3.58, -2.86, 0.006));
  }
  // workbench with glue pots and brushes
  const bench = table(2.2, 0.9); bench.position.set(-0.4, 0, -2.3); g.add(bench);
  for (const [x, c] of [[-1.1, '#f4f4ee'], [-0.6, '#e8b85a'], [-0.1, '#f4f4ee']] as const) {
    g.add(mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.26, 10), toon(c), x, 1.09, -2.3, 0.012));
    g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 5), toon('#8a5a34'), x + 0.05, 1.3, -2.3, 0.006).rotateZ(0.3));
  }
  // a bandaged book "patient" on the bench
  const pat = mesh(new THREE.BoxGeometry(0.6, 0.16, 0.44), toon('#3f63a8'), 0.5, 1.04, -2.2, 0.012); g.add(pat);
  g.add(mesh(new THREE.BoxGeometry(0.14, 0.18, 0.46), toon('#f4f4ee'), 0.5, 1.05, -2.2, 0.006));
  const c = chair(); c.position.set(0.8, 0, -1.4); c.rotation.y = 0.4; g.add(c);
  // sewing frame (right): two posts, a bar, threads down to a half-sewn spine
  const frame = new THREE.Group(); frame.position.set(4.2, 0, -2.3);
  frame.add(mesh(new THREE.BoxGeometry(1.8, 0.16, 0.7), wood, 0, 0.9, 0, 0.02));
  for (const sx of [-1, 1]) frame.add(mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), wood, sx * 0.75, 1.6, 0, 0.015));
  frame.add(mesh(new THREE.BoxGeometry(1.7, 0.1, 0.12), wood, 0, 2.25, 0, 0.015));
  for (let i = 0; i < 5; i++) frame.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.25, 4), toon(GOLD), -0.5 + i * 0.25, 1.6, 0, 0));
  for (let i = 0; i < 6; i++) frame.add(mesh(new THREE.BoxGeometry(1.2, 0.05, 0.5), toon(i < 3 ? '#f4ecd6' : '#e8dcc0'), 0, 1.0 + i * 0.05, 0, 0.006));
  frame.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.25), toon('#9aa3ad'), 0.62, 1.32, 0.2, 0.004));
  for (const sx of [-1, 1]) frame.add(mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), wood, sx * 0.8, 0.45, 0, 0.012));
  g.add(frame);
  // shelves of patient books along the side walls, a cork board and a lamp
  const sh = cupboard(1.4, 2.6, 'livros'); sh.position.set(-6.9, 0, -2.75); g.add(sh);
  const sh2 = cupboard(1.4, 2.6, 'livros'); sh2.position.set(6.9, 0, -2.75); g.add(sh2);
  const board = corkBoard(1.6, 1.0); board.position.set(2.0, 2.6, -3.05); g.add(board);
  const w = houseWindow(1.1, 1.1, '#2a3048', '#7a4a8c'); w.position.set(-2.6, 3.0, -3.05); g.add(w);
  for (const [x, z] of [[-3.4, -1.0], [2.6, -1.0]] as const) { const l = hangingLamp(true); l.position.set(x, 3.9, z); g.add(l); }
  // rug with a thread spool pattern
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), toon('#a8463a')); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.015, 1.4); g.add(rug);
  const spool = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.8, 24), toon(GOLD)); spool.rotation.x = -Math.PI / 2; spool.position.set(0, 0.02, 1.4); g.add(spool);
  return g;
}

/** The Ateliê: an iron stand holding the Encadernador's empty leather cover, gold thread everywhere, a cutting board and spools. */
function atelie(): THREE.Group {
  const g = new THREE.Group();
  const iron = toon('#33393f');
  // stand
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8), iron, 0, 1.8, 0, 0.02));
  g.add(mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.14, 16), iron, 0, 0.07, 0, 0.02));
  g.add(mesh(new THREE.BoxGeometry(2.6, 0.1, 0.1), iron, 0, 3.5, 0, 0.015));
  // the cover: two leather boards hanging open like wings, spine in the middle
  const leather = toon(LEATHER, tiled('casca', 0.6, 0.8));
  for (const sx of [-1, 1]) {
    const board = mesh(new THREE.BoxGeometry(1.2, 2.4, 0.1), leather, sx * 0.68, 2.2, 0.08, 0.03);
    board.rotation.y = sx * 0.35; board.rotation.z = sx * 0.05; g.add(board);
    const corner = mesh(new THREE.BoxGeometry(0.3, 0.3, 0.12), toon(GOLD), sx * 1.15, 1.15, 0.24, 0.01); corner.rotation.z = Math.PI / 4; g.add(corner);
  }
  g.add(mesh(new THREE.BoxGeometry(0.26, 2.5, 0.2), toon('#4a2a1e'), 0, 2.2, 0, 0.02));
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.BoxGeometry(0.3, 0.05, 0.22), toon(GOLD), 0, 1.3 + i * 0.6, 0.02, 0.006));
  // golden threads streaming from the cover to the floor and shelves
  const thread = toon(GOLD, undefined, { emissive: '#5a4010' });
  for (let i = 0; i < 9; i++) {
    const a = -1.2 + i * 0.3;
    const len = 1.8 + (i % 3) * 0.5;
    const t = mesh(new THREE.CylinderGeometry(0.012, 0.012, len, 4), thread, Math.sin(a) * 1.4, 1.2, 0.3 + (i % 2) * 0.2, 0);
    t.rotation.z = a * 0.8; g.add(t);
  }
  // spools and a big needle
  for (const [x, c] of [[-2.0, '#c23b2e'], [-1.6, GOLD], [1.8, '#3f63a8']] as const) {
    g.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.36, 12), toon(c), x, 0.18, 0.5, 0.012));
    g.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 12), toon('#8a5a34'), x, 0.38, 0.5, 0.008));
  }
  const needle = mesh(new THREE.ConeGeometry(0.06, 2.2, 6), toon('#c8ccd4'), 2.2, 1.1, 0.1, 0.012); needle.rotation.z = -0.5; g.add(needle);
  // stone base under it all
  g.add(stoneBox(4.2, 0.14, 1.4, 0, 0.07, 0.1, 'pedra', 2.2, '#c8c0b0'));
  return g;
}

export const BUILDERS: Record<string, () => THREE.Group> = {
  x8_fichario: fichario,
  x8_porta: porta,
  x8_ninho: ninho,
  x8_restauro: restauro,
  x8_atelie: atelie,
};
