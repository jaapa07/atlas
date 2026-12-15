/** Effect definitions: which authored sprites spawn, how many, and how they move. */
export interface VfxDef {
  sprites: string[];          // 'asset:part'
  count: number;
  life: number;               // seconds
  size: number;               // world units (largest side)
  sizeEnd?: number;           // multiplier at end of life
  speed?: [number, number];
  spread?: number;            // radians around `dir`
  dir?: number;               // radians, 0 = right, PI/2 = up
  gravity?: number;
  spin?: number;              // rad/s max
  pop?: boolean;              // overshoot scale-in
  fadeAt?: number;            // fraction of life where fading starts
  rise?: number;              // constant upward drift
  sound?: string;
}

const scraps = ['vfx/efeitos:recorte_a', 'vfx/efeitos:recorte_b', 'vfx/efeitos:recorte_c', 'vfx/efeitos:recorte_d'];

export const VFX: Record<string, VfxDef> = {
  selo: {sprites:['vfx/gravura:selo'],count:1,size:1.6,sizeEnd:2.3,life:.8,spin:2,fadeAt:.3},
  aviso: {sprites:['vfx/gravura:alerta'],count:1,size:.85,life:.54,rise:.9,pop:true,fadeAt:.65},
  estilha: {sprites:['vfx/gravura:lasca','vfx/gravura:pagina','vfx/gravura:gota'],count:18,size:.31,life:1.05,speed:[2,6],gravity:-9,spread:4,spin:8,fadeAt:.55},
  acerto: { sprites: ['vfx/efeitos:estrela'], count: 1, life: 0.45, size: 0.9, sizeEnd: 1.3, pop: true, spin: 3, fadeAt: 0.5 },
  pof: { sprites: ['vfx/efeitos:pof'], count: 1, life: 0.7, size: 1.3, pop: true, rise: 0.8, fadeAt: 0.6 },
  exato: { sprites: ['vfx/efeitos:exato'], count: 1, life: 0.9, size: 1.5, pop: true, spin: 1.5, fadeAt: 0.7, rise: 0.4 },
  recortes: { sprites: scraps, count: 14, life: 1.1, size: 0.22, speed: [2.5, 5], spread: 1.4, dir: Math.PI / 2, gravity: -9, spin: 9, fadeAt: 0.7 },
  dourados: { sprites: ['vfx/efeitos:recorte_a', 'vfx/efeitos:brilho'], count: 18, life: 1.2, size: 0.24, speed: [3, 6], spread: 1.2, dir: Math.PI / 2, gravity: -8, spin: 8, fadeAt: 0.7 },
  dano: { sprites: ['vfx/efeitos:recorte_d', 'vfx/efeitos:recorte_a'], count: 8, life: 0.7, size: 0.16, speed: [2, 4], spread: 2.5, dir: Math.PI / 2, gravity: -7, spin: 10, fadeAt: 0.5 },
  escudo: { sprites: ['vfx/efeitos:escudo'], count: 1, life: 0.45, size: 1.2, pop: true, fadeAt: 0.6 },
  trinca: { sprites: ['vfx/efeitos:escudo_trinca'], count: 1, life: 0.5, size: 1.1, pop: true, fadeAt: 0.5 },
  traco: { sprites: ['vfx/efeitos:traco'], count: 1, life: 0.55, size: 2.2, pop: true, fadeAt: 0.5 },
  respingo: { sprites: ['vfx/efeitos:respingo', 'vfx/efeitos:gota'], count: 6, life: 0.8, size: 0.35, speed: [2, 4], spread: 1.6, dir: Math.PI / 2, gravity: -9, spin: 4, fadeAt: 0.6 },
  brilho: { sprites: ['vfx/efeitos:brilho'], count: 5, life: 0.8, size: 0.3, speed: [0.6, 1.4], spread: 3.1, dir: Math.PI / 2, rise: 0.6, spin: 3, pop: true, fadeAt: 0.5 },
  poeira: { sprites: ['vfx/efeitos:poeira'], count: 4, life: 0.5, size: 0.45, sizeEnd: 1.4, speed: [0.8, 1.6], spread: 3.1, dir: Math.PI / 2, fadeAt: 0.3 },
  folha: { sprites: ['scenery/objetos/folha:main'], count: 1, life: 0.7, size: 0.5, rise: 2.2, spin: 12, fadeAt: 0.6 },
  marco: { sprites: ['vfx/efeitos:marco'], count: 1, life: 1.6, size: 1.6, pop: true, fadeAt: 0.8, rise: 0.3 },
  coracao: { sprites: ['vfx/efeitos:coracao'], count: 3, life: 0.9, size: 0.35, speed: [0.8, 1.5], spread: 1, dir: Math.PI / 2, rise: 0.6, fadeAt: 0.6, pop: true },
  fumaca: { sprites: ['vfx/efeitos:fumaca'], count: 6, life: 0.9, size: 0.6, sizeEnd: 1.6, speed: [0.5, 1.5], spread: 3.1, dir: Math.PI / 2, rise: 0.5, fadeAt: 0.4 },
  notas: { sprites: ['vfx/efeitos:nota'], count: 3, life: 1.2, size: 0.3, speed: [0.4, 0.8], spread: 0.8, dir: Math.PI / 2, rise: 0.5, fadeAt: 0.7, pop: true },
  grampo: { sprites: ['vfx/efeitos:grampo'], count: 1, life: 0.4, size: 0.45, pop: true, fadeAt: 0.6 },
};
