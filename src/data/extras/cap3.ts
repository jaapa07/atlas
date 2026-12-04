/** Extras — Capítulo 3: Cidade Suspensa. Minigames: Bri's windsock race (praça) and the Mayor's bell rhythm (Prefeitura). */
import type { ExtraPack } from './types';

export const PACK: ExtraPack = {
  patch(rooms) {
    rooms.praca_ceu.props.push({ sprite: 'scenery/vila/placa', x: 4.6, z: 4.1, s: 0.9, pop: 0.3 });
    rooms.praca_ceu.objects.push({ kind: 'inspect', id: 'biruta_corrida', x: 4.6, z: 3.6, r: 1.2, script: 'corrida_biruta', cond: 'andorinha' });
    rooms.prefeitura_fole.objects.push({ kind: 'inspect', id: 'fole_orgao', x: -2.6, z: -1.0, r: 1.1, script: 'sopro_prefeito' });
  },
  scripts: {
    corrida_biruta: [
      { say: 'rosinha', text: 'Uma placa da Bri: “*Corrida da Biruta!* Pegue as 8 fichas douradas antes do vento mudar. Recorde da Bri: 14 segundos.”', expr: 'happy' },
      {
        choice: ['“Correr!”', '“Agora não.”'],
        branches: [
          [
            { minigame: 'coleta', title: 'Corrida da Biruta', time: 15, spots: [[-10.6, 0], [-7.6, 3.8], [-3.6, -0.6], [-0.4, 2.6], [2.8, 0.2], [6.4, 3.8], [9.4, 0.8], [11.6, 3.6]] },
            {
              if: 'mg_ok',
              then: [{
                if: '!biruta_recorde',
                then: [
                  { set: 'biruta_recorde' },
                  { say: 'rosinha', text: 'Bateu o recorde da Bri! Ela deixou um prêmio embaixo da placa: um *Retalho Raro*!', expr: 'happy' },
                  { give: 'retalho_raro' },
                ],
                else: [{ say: 'rosinha', text: 'De novo! Você corre mais que o vento. Toma umas Folhas de lembrança.', expr: 'happy' }, { gain: 'folhas', n: 10 }],
              }],
              else: [{ say: 'rosinha', text: 'O vento mudou antes! Corra *segurando o botão de correr* e pegue as fichas em linha reta.', expr: 'worried' }],
            },
          ],
          [{ say: 'rosinha', text: 'A placa vai continuar aqui.', expr: 'neutral' }],
        ],
      },
    ],
    sopro_prefeito: [
      { say: 'rosinha', text: 'Um órgão de foles! Tem uma partitura em cima: “Hino dos Ventos, para quem tiver fôlego”.', expr: 'neutral' },
      {
        choice: ['“Tocar o hino.”', '“Deixar quieto.”'],
        branches: [
          [
            { minigame: 'ritmo', title: 'Hino dos Ventos', notes: 14, bpm: 96, need: 11, seed: 3 },
            {
              if: 'mg_ok',
              then: [{
                if: '!hino_ventos',
                then: [
                  { set: 'hino_ventos' },
                  { say: 'rosinha', text: 'Que lindo! O órgão soltou um suspiro quentinho… e uma gaveta se abriu com dois *Tinteiros Duplos*.', expr: 'happy' },
                  { give: 'tinta_dupla', n: 2 },
                ],
                else: [{ say: 'rosinha', text: 'Bis! Bis! A gaveta deu mais umas Folhas.', expr: 'happy' }, { gain: 'folhas', n: 8 }],
              }],
              else: [{ say: 'rosinha', text: 'Desafinou um pouquinho. Aperte *no instante* em que a bolinha passa pelo círculo, nem antes nem depois.', expr: 'worried' }],
            },
          ],
          [{ say: 'rosinha', text: 'Melhor não acordar a cidade inteira.', expr: 'neutral' }],
        ],
      },
    ],
  },
};
