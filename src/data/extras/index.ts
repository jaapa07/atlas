/** All chapter extra packs, in chapter order. */
import type { ExtraPack } from './types';
import { PACK as P0 } from './cap0';
import { PACK as P1 } from './cap1';
import { PACK as P2 } from './cap2';
import { PACK as P3 } from './cap3';
import { PACK as P4 } from './cap4';
import { PACK as P5 } from './cap5';
import { PACK as P6 } from './cap6';
import { PACK as P7 } from './cap7';
import { PACK as P8 } from './cap8';
import { PACK as CONV } from './convidados';

export const EXTRAS: ExtraPack[] = [P0, P1, P2, P3, P4, P5, P6, P7, P8, CONV];
export const EXTRA_MODEL_IDS: string[] = EXTRAS.flatMap((p) => p.models ?? []);
