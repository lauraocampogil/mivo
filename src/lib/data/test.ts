// Le test de personnalité : 24 phrases, une échelle de 5, 4 traits.
import { m } from '#lib/paraglide/messages.js';
import type { Trait } from './professions.ts';

export const SCALE = [-2, -1, 0, 1, 2] as const;
export const PER_PAGE = 4;

export const statements: { trait: Trait; text: () => string }[] = [
	{ trait: 'people', text: m.stmt_1 },
	{ trait: 'hands', text: m.stmt_2 },
	{ trait: 'ideas', text: m.stmt_3 },
	{ trait: 'create', text: m.stmt_4 },
	{ trait: 'people', text: m.stmt_5 },
	{ trait: 'hands', text: m.stmt_6 },
	{ trait: 'ideas', text: m.stmt_7 },
	{ trait: 'create', text: m.stmt_8 },
	{ trait: 'people', text: m.stmt_9 },
	{ trait: 'hands', text: m.stmt_10 },
	{ trait: 'ideas', text: m.stmt_11 },
	{ trait: 'create', text: m.stmt_12 },
	{ trait: 'people', text: m.stmt_13 },
	{ trait: 'hands', text: m.stmt_14 },
	{ trait: 'ideas', text: m.stmt_15 },
	{ trait: 'create', text: m.stmt_16 },
	{ trait: 'people', text: m.stmt_17 },
	{ trait: 'hands', text: m.stmt_18 },
	{ trait: 'ideas', text: m.stmt_19 },
	{ trait: 'create', text: m.stmt_20 },
	{ trait: 'people', text: m.stmt_21 },
	{ trait: 'hands', text: m.stmt_22 },
	{ trait: 'ideas', text: m.stmt_23 },
	{ trait: 'create', text: m.stmt_24 },
];

export const PAGES = Math.ceil(statements.length / PER_PAGE);

/** answers (index -> -2..2) to trait scores 0-100 */
export function scoreTest(answers: Record<number, number>): Record<Trait, number> {
	const out = { people: 0, hands: 0, ideas: 0, create: 0 } as Record<Trait, number>;
	const max = { people: 0, hands: 0, ideas: 0, create: 0 } as Record<Trait, number>;
	statements.forEach((s, i) => {
		out[s.trait] += (answers[i] ?? 0) + 2;
		max[s.trait] += 4;
	});
	for (const t of Object.keys(out) as Trait[]) out[t] = Math.round((out[t] / max[t]) * 100);
	return out;
}
