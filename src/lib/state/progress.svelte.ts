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
	/** after each game: did you like it, and what exactly */
	ratings: Record<string, { r: Rating; why: Trait[] }>;
}

const KEY = 'mivo-progress-v3';
const browser = typeof window !== 'undefined';

function load(): ProgressData {
	const fallback: ProgressData = { test: {}, result: null, liked: [], skipped: [], sims: {}, daily: {}, wear: [], played: {}, ratings: {} };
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

	/** a job game ended: remember it (the score says what you're good at, not what you like) */
	recordPlay(jobId: string, score: number) {
		const prev = this.data.played?.[jobId] ?? { best: 0, plays: 0 };
		this.data.played = { ...(this.data.played ?? {}), [jobId]: { best: Math.max(prev.best, score), plays: prev.plays + 1 } };
	}

	/** what you said after a game. Your Mivo comes from this, once you've rated 3 jobs. */
	rate(jobId: string, r: Rating, why: Trait[] = []) {
		this.data.ratings = { ...(this.data.ratings ?? {}), [jobId]: { r, why } };
		this.computeMivo();
	}

	static NEEDED = 3;

	get ratedCount() {
		return Object.keys(this.data.ratings ?? {}).length;
	}

	/** interests only: what you liked, why you liked it, what you came back to */
	interests(): Record<Trait, number> {
		const raw: Record<Trait, number> = { people: 0, hands: 0, ideas: 0, create: 0 };
		for (const [id, { r, why }] of Object.entries(this.data.ratings ?? {})) {
			const p = professions.find((x) => x.id === id);
			if (!p) continue;
			const w = r === 'love' ? 2 : r === 'meh' ? 0.4 : -1.5;
			for (const t of p.traits) raw[t] += w;
			if (r !== 'no') for (const t of why) raw[t] += 1.5;
			// playing a job again on your own is a sign too
			const plays = this.data.played?.[id]?.plays ?? 1;
			if (r !== 'no') for (const t of p.traits) raw[t] += Math.min(0.9, (plays - 1) * 0.3);
		}
		for (const k of Object.keys(raw) as Trait[]) raw[k] = Math.max(0, raw[k]);
		return raw;
	}

	computeMivo() {
		if (this.ratedCount < Progress.NEEDED) return null;
		const raw = this.interests();
		const top = Math.max(...Object.values(raw));
		if (top <= 0) return null;
		const scores = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Math.round((v / top) * 100)])) as Record<Trait, number>;
		this.data.result = { type: typeFromScores(scores).id, scores, at: new Date().toISOString() };
		return this.mivoType;
	}

	/** the jobs you loved, to explain your Mivo */
	get loved(): string[] {
		return Object.entries(this.data.ratings ?? {})
			.filter(([, v]) => v.r === 'love')
			.map(([id]) => id);
	}

	get playedIds(): string[] {
		return Object.keys(this.data.played ?? {});
	}

	saveSim(simId: string, ratings: Record<string, Rating>) {
		this.data.sims[simId] = ratings;
	}
}

export const progress = new Progress();
