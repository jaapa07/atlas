import {it,expect} from 'vitest';
import {costume,wearing} from '../../src/core/costume';
import {RIGS} from '../../src/data/rigs';
it('conserva o traje nas evoluções e não ativa a pena fora de hora',()=>{
  for(let level=1;level<=10;level++){
    expect(costume.filter(name=>wearing(name,level))).toEqual(costume.slice(0,level-1));
    expect(wearing('prop_pena',level)).toBe(false);
  }
  for(const name of costume)expect(RIGS.tomo.parts.some(p=>p.name===name)).toBe(true);
});
it('cada rosto alternativo acompanha o pivô original',()=>{
  for(const r of Object.values(RIGS)){
    const base=r.parts.find(p=>p.name==='face_neutral');
    if(!base||!r.asset.startsWith('characters/'))continue;
    for(const name of ['blink','shock','hurt','tired','focus','proud','angry','sad','confused']){
      expect(r.parts.find(p=>p.name==='face_'+name)?.pivot).toEqual(base.pivot);
    }
  }
});
it('a asa dianteira da Andorinha não cobre seu rosto',()=>{
  const z=(name:string)=>RIGS.andorinha.parts.find(p=>p.name===name)!.z;
  expect(z('wing_front')).toBeLessThan(z('head'));
  expect(z('wing_front')).toBeGreaterThan(z('body'));
});
