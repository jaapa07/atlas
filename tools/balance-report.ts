/**
 * Balance report: walks the story in order (map enemies of each region, then the scripted fights of that
 * chapter) and simulates Marcos/levels with the real anti-grind rule, printing the level Tomo reaches at
 * every boss. Run: npx tsx tools/balance-report.ts
 */
import { ENEMIES } from '../src/data/enemies';
import { ROOMS } from '../src/data/rooms';
import { marcosFor } from '../src/battle/rules';
import * as fs from 'node:fs';
import * as path from 'node:path';

const REGION_CH: Record<string, number> = { vila: 0, porao: 0, bosque: 1, deserto: 2, cidade: 3, teatro: 4, arquipelago: 5, ferrovia: 6, espelhos: 7, arquivo: 8 };
const SCRIPT_FILE = ['prologo', 'cap1', 'cap2', 'cap3', 'cap4', 'cap5', 'cap6', 'cap7', 'cap8'];

export function simulate(log = true, bonus: (ch: number) => number = () => 0): { ch: number; boss: string; lvl: number }[] {
  const st = { nivel: 1, marcos: 0 };
  const out: { ch: number; boss: string; lvl: number }[] = [];
  const gain = (n: number): void => { st.marcos += n; while (st.marcos >= 100) { st.marcos -= 100; st.nivel++; } };
  for (let ch = 0; ch <= 8; ch++) {
    const map: string[][] = [];
    for (const r of Object.values(ROOMS)) if (REGION_CH[r.region] === ch) for (const e of r.enemies) map.push(e.party);
    const src = fs.readFileSync(path.join('src/data/dialogue', `${SCRIPT_FILE[ch]}.ts`), 'utf8');
    const fights = [...src.matchAll(/\{ battle: \[([^\]]*)\]([^}]*)\}/g)].map((m) => ({ party: m[1].split(',').map((s) => s.trim().replace(/'/g, '')).filter(Boolean), boss: /boss: true/.test(m[2]) }));
    let mapM = 0;
    for (const p of map) for (const id of p) { const d = ENEMIES[id]; if (d) { const g = marcosFor(d.marcos, st.nivel, d.tier ?? 1); mapM += g; gain(g); } }
    gain(bonus(ch));
    if (log) console.log(`\n== Capítulo ${ch}: ${map.length} grupos no mapa (+${mapM} Marcos), bônus missões +${bonus(ch)} → nível ${st.nivel} (${st.marcos}/100)`);
    const ordered = [...fights.filter((f) => !f.boss), ...fights.filter((f) => f.boss).sort((a, b) => (ENEMIES[a.party[0]]?.marcos ?? 0) - (ENEMIES[b.party[0]]?.marcos ?? 0))];
    for (const f of ordered) {
      const lead = ENEMIES[f.party[0]];
      if (!lead) continue;
      if (f.boss && log) console.log(`  chefe ${lead.name.padEnd(26)} HP ${String(lead.hp).padStart(3)} ATK ${lead.atk} DEF ${lead.def} tier ${lead.tier ?? 1} | Tomo nível ${st.nivel}`);
      if (f.boss) out.push({ ch, boss: lead.id, lvl: st.nivel });
      for (const id of f.party) { const d = ENEMIES[id]; if (d) gain(marcosFor(d.marcos, st.nivel, d.tier ?? 1)); }
    }
  }
  if (log) console.log(`\nFim: nível ${st.nivel}`);
  return out;
}
if (process.argv[1]?.endsWith('balance-report.ts')) {
  console.log('### SEM caçadas'); simulate();
  const { HUNTS } = await import('../src/data/hunts');
  console.log('\n### COM caçadas'); simulate(true, (ch) => HUNTS.filter((x) => x.chapter === ch).reduce((a, x) => a + x.marcos, 0));
}
