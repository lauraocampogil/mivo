import type { JobFactory } from '../types.ts';
import { boulanger } from './boulanger.ts';
import { infirmier } from './infirmier.ts';
import { technicienSon } from './technicien-son.ts';
import { menuisier } from './menuisier.ts';
import { enseignant } from './enseignant.ts';
import { developpeur } from './developpeur.ts';

/** profession id -> game */
export const workGames: Record<string, JobFactory> = {
	boulanger,
	infirmier,
	'technicien-son': technicienSon,
	menuisier,
	enseignant,
	developpeur
};
