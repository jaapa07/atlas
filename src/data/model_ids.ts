/** Ids of the 3D set pieces built in src/render/models.ts (kept here so data tools can check them without three.js). */
import { EXTRA_MODEL_IDS } from './extras';
export const MODEL_IDS = ['arvore', 'arvore_b', 'pinheiro', 'arvore_musgo', 'palmeira', 'pinheiro_gelo', 'castelo_fachada', 'castelo_colina', 'arco_castelo', 'trono', 'salao_castelo', 'torre_castelo', 'casa_biscoita', 'casa_gaspar', 'atelie_rabiola', 'prefeitura_fole', 'casa_bri', 'pedregulho', 'observatorio', 'montanha'] as const;
export const hasModelId = (id: string): boolean => (MODEL_IDS as readonly string[]).includes(id) || EXTRA_MODEL_IDS.includes(id);
