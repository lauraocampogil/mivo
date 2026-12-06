import { professions, type Trait, type Profession } from '#lib/data/professions.ts';
import { typeFromScores, getMivoType } from '#lib/data/types.ts';
import { scoreTest } from '#lib/data/test.ts';
import { ITEMS, getItem } from '#lib/accessories.ts';

// Progression du joueur, gardée sur l'appareil (pas besoin de compte).
// Plus tard : synchronisée avec Supabase quand l'utilisateur sauvegarde sa carte (optionnel).

export type Rating = 'love' | 'meh' | 'no';

interface ProgressData {
	/** test answers: statement index -> -2..2 */
	test: Record<number, number>;
	/** the result is frozen when the test ends; it only changes if the test is retaken */
	result: { type: string; scores: Record<Trait, number>; at: string } | null;
	liked: string[];
	skipped: string[];
	/** simulation id -> part id -> rating */
	sims: Record<string, Record<string, Rating>>;
	/** le métier du jour: day number -> guesses (job ids, '' = skipped clue) and outcome */
	daily: Record<number, { guesses: string[]; won: boolean; done: boolean }>;
	/** accessories the Mivo is wearing (one per slot) */
	wear: string[];
	/** job games played: profession id -> best score and number of plays */
	played: Record<string, { best: number; plays: number }>;
}

const KEY = 'mivo-progress-v3';
const browser = typeof window !== 'undefined';

function load(): ProgressData {
	const fallback: ProgressData = { test: {}, result: null, liked: [], skipped: [], sims: {}, daily: {}, wear: [], played: {} };
	if (!browser) return fallback;
	try {
		const raw = localStorage.getItem(KEY);
		return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
	} catch {
		return fallback;
	}
}

class Progress {
	data = $state<ProgressData>(load());

	constructor() {
		if (browser) {
			$effect.root(() => {
				$effect(() => {
					try {
						localStorage.setItem(KEY, JSON.stringify(this.data));
					} catch {
						/* storage unavailable: progress stays in memory */
					}
				});
			});
		}
	}

	answer(index: number, value: number) {
		this.data.test = { ...this.data.test, [index]: value };
	}

	/** compute and freeze the result */
	finishTest() {
		const scores = scoreTest(this.data.test);
		this.data.result = { type: typeFromScores(scores).id, scores, at: new Date().toISOString() };
	}

	restart() {
		this.data.test = {};
		this.data.result = null;
	}

	get mivoType() {
		return this.data.result ? (getMivoType(this.data.result.type) ?? null) : null;
	}

	get traitScores(): Record<Trait, number> {
		return this.data.result?.scores ?? { people: 0, hands: 0, ideas: 0, create: 0 };
	}

	/** 0-100: how well a job fits the frozen result */
	match(p: Profession): number {
		const s = this.traitScores;
		return Math.round(p.traits.reduce((n, t) => n + s[t], 0) / p.traits.length);
	}

	/** jobs not seen yet, best match first */
	get remaining(): Profession[] {
		const seen = new Set([...this.data.liked, ...this.data.skipped]);
		return professions.filter((p) => !seen.has(p.id)).sort((a, b) => this.match(b) - this.match(a));
	}

	like(id: string) {
		if (!this.data.liked.includes(id)) this.data.liked.push(id);
	}

	skip(id: string) {
		if (!this.data.skipped.includes(id)) this.data.skipped.push(id);
	}

	resetDeck() {
		this.data.liked = [];
		this.data.skipped = [];
	}

	/** consecutive days played up to today (or yesterday, if today isn't played yet) */
	streak(today: number): number {
		let d = this.data.daily[today]?.done ? today : today - 1;
		let n = 0;
		while (this.data.daily[d]?.done) {
			n += 1;
			d -= 1;
		}
		return n;
	}

	/** longest run of consecutive days ever played: unlocks stay unlocked even if a streak breaks */
	get bestStreak(): number {
		const days = Object.keys(this.data.daily)
			.map(Number)
			.filter((d) => this.data.daily[d]?.done)
			.sort((a, b) => a - b);
		let best = 0;
		let run = 0;
		days.forEach((d, i) => {
			run = i > 0 && d === days[i - 1] + 1 ? run + 1 : 1;
			best = Math.max(best, run);
		});
		return best;
	}

	unlocked(id: string): boolean {
		const item = getItem(id);
		return !!item && this.bestStreak >= item.days;
	}

	/** worn items that are still unlocked */
	get wearing(): string[] {
		return (this.data.wear ?? []).filter((id) => this.unlocked(id));
	}

	/** put an item on (replacing whatever is in the same slot) or take it off */
	toggleWear(id: string) {
		const item = getItem(id);
		if (!item || !this.unlocked(id)) return;
		const now = this.data.wear ?? [];
		this.data.wear = now.includes(id)
			? now.filter((w) => w !== id)
			: [...now.filter((w) => getItem(w)?.slot !== item.slot), id];
	}

	/** items that a best streak of `n` unlocks exactly (to celebrate them) */
	newAt(n: number) {
		return ITEMS.filter((i) => i.days === n);
	}

	/** a job game ended: your Mivo comes from what you played and how well */
	recordPlay(jobId: string, score: number, max: number) {
		const prev = this.data.played?.[jobId] ?? { best: 0, plays: 0 };
		this.data.played = { ...(this.data.played ?? {}), [jobId]: { best: Math.max(prev.best, score), plays: prev.plays + 1 } };
		const raw: Record<Trait, number> = { people: 0, hands: 0, ideas: 0, create: 0 };
		for (const [id, r] of Object.entries(this.data.played)) {
			const p = professions.find((x) => x.id === id);
			if (!p) continue;
			// a job you're good at counts more; replaying counts a bit
			const w = 0.4 + Math.min(1, r.best / max) + Math.min(0.3, r.plays * 0.1);
			for (const t of p.traits) raw[t] += w;
		}
		const top = Math.max(...Object.values(raw), 0.0001);
		const scores = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Math.round((v / top) * 100)])) as Record<Trait, number>;
		this.data.result = { type: typeFromScores(scores).id, scores, at: new Date().toISOString() };
		return this.mivoType;
	}

	get playedIds(): string[] {
		return Object.keys(this.data.played ?? {});
	}

	saveSim(simId: string, ratings: Record<string, Rating>) {
		this.data.sims[simId] = ratings;
	}
}

export const progress = new Progress();
