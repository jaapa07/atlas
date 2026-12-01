/** All scripts by id, merged from each chapter's dialogue file. */
import type { Step } from './script';
import { PROLOGO } from './dialogue/prologo';
import { CAP1 } from './dialogue/cap1';
import { CAP2 } from './dialogue/cap2';
import { CAP3 } from './dialogue/cap3';
import { CAP4 } from './dialogue/cap4';
import { CAP5 } from './dialogue/cap5';
import { CAP6 } from './dialogue/cap6';
import { CAP7 } from './dialogue/cap7';
import { CAP8 } from './dialogue/cap8';
import { DRESS_SCRIPTS } from './dressing';
import { CASTELO } from './dialogue/castelo';
import { CASAS } from './dialogue/casas';

export const SCRIPTS: Record<string, Step[]> = { ...PROLOGO, ...CAP1, ...CAP2, ...CAP3, ...CAP4, ...CAP5, ...CAP6, ...CAP7, ...CAP8, ...CASTELO, ...CASAS, ...DRESS_SCRIPTS };
