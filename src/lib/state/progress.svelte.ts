import { professions, type Trait, type Profession } from '#lib/data/professions.ts';
import { typeFromScores } from '#lib/data/types.ts';

export const LIKES_FOR_TYPE = 3;

// Progression du joueur, gardée sur l'appareil (pas besoin de compte).
// Plus tard : synchronisée avec Supabase quand l'utilisateur crée un compte (optionnel).

export type Rating = 'love' | 'meh' | 'no';

interface ProgressData {
	/** mini-test answers, one per question (null = « je sais pas ») */
	quiz: (Trait | null)[];
	liked: string[];
	skipped: string[];
	/** simulation id -> part id -> rating */
	sims: Record<string, Record<string, Rating>>;
}

const KEY = 'mivo-progress-v2';
const browser = typeof window !== 'undefined';

function load(): ProgressData {
	const fallback: ProgressData = { quiz: [], liked: [], skipped: [], sims: {} };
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

	/** jobs not seen yet, best match with the mini-test first */
	get remaining(): Profession[] {
		const seen = new Set([...this.data.liked, ...this.data.skipped]);
		const picks = this.data.quiz.filter((t): t is Trait => !!t);
		const match = (p: Profession) => p.traits.reduce((n, t) => n + picks.filter((q) => q === t).length, 0);
		return professions.filter((p) => !seen.has(p.id)).sort((a, b) => match(b) - match(a));
	}

	answer(step: number, trait: Trait | null) {
		this.data.quiz = [...this.data.quiz.slice(0, step), trait];
	}

	get quizDone() {
		return this.data.quiz.length >= 4;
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

	restart() {
		this.data.quiz = [];
		this.resetDeck();
	}

	saveSim(simId: string, ratings: Record<string, Rating>) {
		this.data.sims[simId] = ratings;
	}

	/** the player's Mivo, once they liked enough jobs */
	get mivoType() {
		return this.data.liked.length >= LIKES_FOR_TYPE ? typeFromScores(this.traitScores) : null;
	}

	/** share of each trait across mini-test answers and liked jobs, 0-100 */
	get traitScores(): Record<Trait, number> {
		const liked = professions.filter((p) => this.data.liked.includes(p.id));
		const points: Trait[] = [...this.data.quiz.filter((t): t is Trait => !!t), ...liked.flatMap((p) => p.traits)];
		const total = points.length || 1;
		const score = (t: Trait) => Math.round((points.filter((x) => x === t).length / total) * 100);
		return { people: score('people'), hands: score('hands'), ideas: score('ideas'), create: score('create') };
	}
}

export const progress = new Progress();
