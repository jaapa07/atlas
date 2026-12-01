/** All scripts by id, merged from each chapter's dialogue file. */
import type { Step } from './script';
import { PROLOGO } from './dialogue/prologo';
import { CAP1 } from './dialogue/cap1';
import { CAP2 } from './dialogue/cap2';

export const SCRIPTS: Record<string, Step[]> = { ...PROLOGO, ...CAP1, ...CAP2 };
