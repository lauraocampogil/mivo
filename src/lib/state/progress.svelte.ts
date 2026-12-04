import { professions, type Trait } from '#lib/data/professions.ts';
import { typeFromScores } from '#lib/data/types.ts';

export const LIKES_FOR_TYPE = 3;

// Progression du joueur, gardée sur l'appareil (pas besoin de compte).
// Plus tard : synchronisée avec Supabase quand l'utilisateur crée un compte (optionnel).

export type Rating = 'love' | 'meh' | 'no';

interface ProgressData {
	liked: string[];
	skipped: string[];
	/** simulation id -> part id -> rating */
	sims: Record<string, Record<string, Rating>>;
}

const KEY = 'mivo-progress-v2';
const browser = typeof window !== 'undefined';

function load(): ProgressData {
	const fallback: ProgressData = { liked: [], skipped: [], sims: {} };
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

	get remaining() {
		const seen = new Set([...this.data.liked, ...this.data.skipped]);
		return professions.filter((p) => !seen.has(p.id));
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

	saveSim(simId: string, ratings: Record<string, Rating>) {
		this.data.sims[simId] = ratings;
	}

	/** the player's Mivo, once they liked enough jobs */
	get mivoType() {
		return this.data.liked.length >= LIKES_FOR_TYPE ? typeFromScores(this.traitScores) : null;
	}

	/** share of liked professions that carry each trait, 0-100 */
	get traitScores(): Record<Trait, number> {
		const liked = professions.filter((p) => this.data.liked.includes(p.id));
		const total = liked.reduce((n, p) => n + p.traits.length, 0) || 1;
		const score = (t: Trait) =>
			Math.round((liked.filter((p) => p.traits.includes(t)).length / total) * 100);
		return { people: score('people'), hands: score('hands'), ideas: score('ideas'), create: score('create') };
	}
}

export const progress = new Progress();
