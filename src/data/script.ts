/** Script steps: cutscenes and dialogue are data interpreted by world/script.ts. */

export type Vec2 = [number, number];

export type Step =
  | { say: string; text: string; expr?: string; anim?: string }
  | { card: string; sub?: string }                         // full-screen narration card
  | { choice: string[]; branches: Step[][] }               // Tomo answers (silent protagonist)
  | { move: string; to: Vec2; speed?: number; run?: boolean; wait?: boolean }
  | { face: string; dir: number | string }
  | { anim: string; clip: string; once?: boolean }
  | { expr: string; e: string }
  | { wait: number }
  | { set: string; v?: number }
  | { give: string; n?: number; quiet?: boolean }
  | { gain: 'nanquim' | 'folhas' | 'marcos' | 'nanquimMax' | 'vigorMax' | 'tintaMax'; n: number }
  | { technique: string }
  | { music: string | null }
  | { sfx: string }
  | { vfx: string; at: string | [number, number, number]; scale?: number }
  | { cam: string | Vec2 | null; time?: number }
  | { spawn: string; rig: string; at: Vec2; clip?: string; face?: number }
  | { remove: string }
  | { if: string; then: Step[]; else?: Step[] }
  | { battle: string[]; boss?: boolean; music?: string; tutorial?: boolean; noFlee?: boolean }
  | { tutorial: string }
  | { join: string }
  | { heal: true }
  | { savePrompt: true }
  | { goto: string; spawn: Vec2; face?: number }
  | { shake: number }
  | { fade: 'out' | 'in'; time?: number }
  | { prop: string; part: string; show: boolean }          // toggle a part on a room prop (monument pages)
  | { chapterEnd: number }
  | { hideRosinha: boolean }
  | { toast: string }
  | { partner: string }                                    // a partner joins and becomes active
  | { guest: string }                                    // a guest partner joins for this mission (replaces the active one)
  | { guestLeave: true }                                 // the guest says goodbye; the previous partner comes back
  | { partnerUp: true }                                    // spend a Retalho Raro on the active partner
  | { badge: string }                                      // receive a badge
  | { shop: string }
  | { board: true }                                        // open the Quadro de Pedidos
  | { quest: string; op: 'start' | 'done' }
  | { atelie: true }                                      // Ateliê de Encadernação (recipes)
  | { arena: true }                                      // Arena dos Desafios (Mural da Praça)
  | { torre: true }                                       // Torre das 50 Páginas (post-game run)
  | { minigame: 'coleta'; spots: ([number, number] | [number, number, number])[]; time: number; win?: string; sprite?: string; title?: string }   // grab every token in time
  | { minigame: 'ritmo'; notes: number; bpm: number; need: number; win?: string; title?: string; seed?: number }                                // press Ⓐ on the beat
  | { minigame: 'alvo'; spots: ([number, number] | [number, number, number])[]; time: number; need: number; win?: string; sprite?: string; title?: string } // stamp pop-up targets
  | { take: string; n?: number }                           // remove an item
  | { selo: number; atlas?: string };                      // chapter seal obtained (+ unlocks a Técnica de Atlas)

/** Tiny condition language: "a && !b && c>=2". Names are flags; `item:x` checks inventory. */
export type Cond = string;
