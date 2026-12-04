/** 3D set pieces from the chapter extra packs. */
import type * as THREE from 'three';
import { BUILDERS as B0 } from './cap0';
import { BUILDERS as B1 } from './cap1';
import { BUILDERS as B2 } from './cap2';
import { BUILDERS as B3 } from './cap3';
import { BUILDERS as B4 } from './cap4';
import { BUILDERS as B5 } from './cap5';
import { BUILDERS as B6 } from './cap6';
import { BUILDERS as B7 } from './cap7';
import { BUILDERS as B8 } from './cap8';

export const EXTRA_BUILDERS: Record<string, () => THREE.Group> = { ...B0, ...B1, ...B2, ...B3, ...B4, ...B5, ...B6, ...B7, ...B8 };
