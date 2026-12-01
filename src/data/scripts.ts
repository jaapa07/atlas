/** All scripts by id, merged from each chapter's dialogue file. */
import type { Step } from './script';
import { PROLOGO } from './dialogue/prologo';

export const SCRIPTS: Record<string, Step[]> = { ...PROLOGO };
