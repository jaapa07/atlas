/** Paper pieces: loads the rasterized manifest and builds cut-out sprites and extruded cardboard grounds. */
import { localFile } from '../core/files';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

export const PPU = 160; // svg units per world unit

interface PartEntry { file: string; x: number; y: number; w: number; h: number }
interface AssetEntry { w: number; h: number; parts: Record<string, PartEntry> }
interface Manifest { assets: Record<string, AssetEntry> }

let manifest: Manifest = { assets: {} };
const textures = new Map<string, THREE.Texture>();
const loader = new THREE.TextureLoader();

const rawGrounds = import.meta.glob('/assets/art/**/chao_*.svg', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

export async function loadManifest(onProgress?: (k: number) => void): Promise<void> {
  THREE.DefaultLoadingManager.setURLModifier(localFile);
  const r = await fetch(localFile('./gen/manifest.json'), { cache: 'no-cache' });
  manifest = await r.json();
  const files=new Set<string>();
  for(const [id,a] of Object.entries(manifest.assets)){
    // Preload cloned maps, title, HUD and first room. Other rigs hydrate on first use.
    if(/^(textures|batalha|vfx|scenery\/vila|characters\/(tomo|rosinha))|\/chao_/.test(id))
      for(const p of Object.values(a.parts))files.add(p.file);
  }
  let done=0;
  const queue=files.values();
  await Promise.all(Array.from({length:10},async()=>{
    for(const f of queue){
      const t=await loader.loadAsync(`./gen/${f}`);
      configure(f,t);
      onProgress?.(++done/files.size);
    }
  }));
}

function configure(file:string,t:THREE.Texture):THREE.Texture {
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  t.generateMipmaps=true;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  textures.set(file,t);
  return t;
}

export function hasAsset(id: string, part = 'main'): boolean { return !!manifest.assets[id]?.parts[part]; }
export function asset(id: string): AssetEntry {
  const a = manifest.assets[id];
  if (!a) throw new Error(`asset ausente: ${id}`);
  return a;
}
export function part(id: string, name = 'main'): PartEntry & { tex: THREE.Texture } {
  const a = asset(id);
  const p = a.parts[name];
  if (!p) throw new Error(`parte ausente: ${id}:${name}`);
  return { ...p, tex: textures.get(p.file) ?? configure(p.file,loader.load(`./gen/${p.file}`)) };
}
export function texUrl(id: string, name = 'main'): string { return localFile(`./gen/${asset(id).parts[name].file}`); }

// ------------------------------------------------------------------ materials

const frontCache = new Map<string, THREE.MeshStandardMaterial>();
const backCache = new Map<string, THREE.MeshStandardMaterial>();
const depthCache = new Map<string, THREE.MeshDepthMaterial>();

export const PAPER_BACK = new THREE.Color('#d6c4a0');

function frontMat(tex: THREE.Texture, key: string): THREE.MeshStandardMaterial {
  let m = frontCache.get(key);
  if (!m) { m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.45, roughness: 0.92, metalness: 0, side: THREE.FrontSide }); frontCache.set(key, m); }
  return m;
}
function backMat(tex: THREE.Texture, key: string): THREE.MeshStandardMaterial {
  let m = backCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ map: tex, color: 0x000000, emissive: PAPER_BACK, emissiveIntensity: 0.85, alphaTest: 0.45, roughness: 1, side: THREE.FrontSide });
    backCache.set(key, m);
  }
  return m;
}
function depthMat(tex: THREE.Texture, key: string): THREE.MeshDepthMaterial {
  let m = depthCache.get(key);
  if (!m) { m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.45 }); depthCache.set(key, m); }
  return m;
}

export interface SpriteOpts {
  /** anchor in svg units within the asset viewBox; default bottom-centre */
  anchor?: [number, number];
  back?: boolean; // show a paper back with thickness
  shadow?: boolean;
  receive?: boolean;
  unique?: boolean; // own material (for fading)
}

/**
 * A cut-out piece. Returned group's origin is at the anchor, the art faces +Z.
 * A slightly recessed, flipped copy acts as the paper's back so turning shows thickness.
 */
export function paperSprite(id: string, partName = 'main', o: SpriteOpts = {}): THREE.Group {
  const a = asset(id);
  const p = part(id, partName);
  const [ax, ay] = o.anchor ?? [a.w / 2, a.h];
  const g = new THREE.Group();
  g.name = `${id}:${partName}`;
  const geo = new THREE.PlaneGeometry(p.w / PPU, p.h / PPU);
  const cx = (p.x + p.w / 2 - ax) / PPU, cy = -(p.y + p.h / 2 - ay) / PPU;
  const key = p.file;
  const fm = o.unique ? frontMat(p.tex, key).clone() : frontMat(p.tex, key);
  const front = new THREE.Mesh(geo, fm);
  front.position.set(cx, cy, 0);
  front.castShadow = o.shadow ?? true;
  front.receiveShadow = o.receive ?? false;
  front.customDepthMaterial = depthMat(p.tex, key);
  g.add(front);
  if (o.back ?? true) {
    const back = new THREE.Mesh(geo, o.unique ? backMat(p.tex, key).clone() : backMat(p.tex, key));
    // same plane, drawn only from behind: physically the mirrored silhouette of the cut paper
    back.position.set(cx, cy, -0.018);
    (back.material as THREE.Material).side = THREE.BackSide;
    back.castShadow = false;
    g.add(back);
  }
  return g;
}

/** Flat piece lying on the ground (tears, plates, bridges). Anchor at centre. */
export function paperDecal(id: string, partName = 'main', width?: number): THREE.Mesh {
  const a = asset(id);
  const p = part(id, partName);
  const k = width ? width / (a.w / PPU) : 1;
  const geo = new THREE.PlaneGeometry((p.w / PPU) * k, (p.h / PPU) * k);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: p.tex, alphaTest: 0.3, roughness: 0.95, transparent: true, depthWrite: true }));
  m.position.set(((p.x + p.w / 2 - a.w / 2) / PPU) * k, 0, ((p.y + p.h / 2 - a.h / 2) / PPU) * k);
  m.receiveShadow = true;
  const holder = new THREE.Mesh();
  holder.add(m);
  return holder;
}

// ------------------------------------------------------------------ grounds

const edgeMat = new THREE.MeshStandardMaterial({ color: '#8d6b47', roughness: 1 });

/** Extruded cardboard slab from the SVG's #outline path, textured with its own raster. */
export function paperGround(id: string, thickness = 0.28): THREE.Mesh {
  const key = Object.keys(rawGrounds).find((k) => k.endsWith(`${id}.svg`));
  if (!key) throw new Error(`chão sem svg: ${id}`);
  const raw = rawGrounds[key];
  const d = raw.match(/id="outline"\s+d="([^"]+)"/)?.[1] ?? raw.match(/d="([^"]+)"\s+id="outline"/)?.[1];
  if (!d) throw new Error(`chão sem #outline: ${id}`);
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const shapes = data.paths.flatMap((p) => p.toShapes());
  const scaled = shapes.map((s) => {
    const pts = s.getPoints(4).map((v) => new THREE.Vector2(v.x / PPU, v.y / PPU));
    return new THREE.Shape(pts);
  });
  const geo = new THREE.ExtrudeGeometry(scaled, { depth: thickness, bevelEnabled: false, curveSegments: 4 });
  const a = asset(id);
  const p = part(id);
  // UV caps from svg space into the cropped raster
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const xs = pos.getX(i) * PPU, ys = pos.getY(i) * PPU;
    uv.setXY(i, (xs - p.x) / p.w, 1 - (ys - p.y) / p.h);
  }
  geo.rotateX(Math.PI / 2);
  geo.translate(-a.w / PPU / 2, 0, -a.h / PPU / 2);
  const top = new THREE.MeshStandardMaterial({ map: p.tex, roughness: 0.95 });
  const mesh = new THREE.Mesh(geo, [top, edgeMat]);
  mesh.receiveShadow = true;
  return mesh;
}

/** Large upright backdrop (sky, walls) without border/back. */
export function paperBackdrop(id: string, width: number): THREE.Mesh {
  const a = asset(id);
  const p = part(id);
  const k = width / (a.w / PPU);
  const geo = new THREE.PlaneGeometry((p.w / PPU) * k, (p.h / PPU) * k);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: p.tex, color: '#ffffff' }));
  m.userData.height = (a.h / PPU) * k;
  return m;
}
