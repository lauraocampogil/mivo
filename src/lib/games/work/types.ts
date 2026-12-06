import type { Locale } from '#lib/data/professions.ts';

export interface Option {
	label: string;
	ok: boolean;
	/** what Mivo says after this choice */
	why: string;
}

interface Base {
	station: string;
	/** what you do, short: "Pétrir la pâte" */
	act: string;
	/** a step you must never skip (hygiene, safety, tests…) */
	safety?: boolean;
	/** what the mentor says if you skip it */
	why?: string;
}

export type Step =
	| (Base & { kind: 'do' })
	| (Base & { kind: 'wait'; secs: number; window: number; late?: string })
	| (Base & { kind: 'choose'; q: string; options: Option[] });

export interface Recipe {
	title: string;
	story: string;
	steps: Step[];
	patience?: number;
	par?: number;
}

export interface Station {
	id: string;
	label: string;
	x: number;
	y: number;
	z: number;
}

export interface Builder {
	box(w: number, h: number, d: number, color: number, x: number, y: number, z: number, cast?: boolean): void;
	cyl(rt: number, rb: number, h: number, color: number, x: number, y: number, z: number, seg?: number): void;
	ball(r: number, color: number, x: number, y: number, z: number): void;
	cone(r: number, h: number, color: number, x: number, y: number, z: number): void;
	glow(w: number, h: number, d: number, color: number, x: number, y: number, z: number): void;
	/** someone who's always there (a student, a colleague) */
	person(x: number, z: number, i: number, y?: number): void;
}

export interface JobDef {
	id: string;
	/** profession id in professions.ts */
	job: string;
	href: string;
	bg: number;
	floor: { w: number; d: number; color: number; wall: number };
	build: (b: Builder) => void;
	stations: Station[];
	/** where the people you serve stand */
	spots: { x: number; z: number }[];
	people: 'customer' | 'patient' | 'student' | 'none';
	recipes: Recipe[];
	maxOrders: number;
	/** seconds between two new orders */
	every: number;
	patience: number;
	/** done faster than this = bonus */
	par: number;
	/** overrides of the common lines */
	lines: Record<string, string>;
	intro: {
		kicker: string;
		title: string;
		text: string;
		rule: string;
		steps: [string, string][];
		start: string;
		real: string;
		order: string;
	};
}

export type JobFactory = (locale: Locale) => JobDef;

/** picks the right language inline: L('Pain', 'Brood', 'Bread') */
export const pick =
	(locale: Locale) =>
	(fr: string, nl: string, en: string): string =>
		locale === 'nl' ? nl : locale === 'en' ? en : fr;
