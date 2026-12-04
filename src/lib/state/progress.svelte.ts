const browser = typeof window !== 'undefined';
import { professions, type Trait } from '#lib/data/professions.ts';
import type { Aura } from '#lib/components/Mivo.svelte';

// Progression du joueur, gardée sur l'appareil (pas besoin de compte).
// Plus tard : synchronisée avec Supabase quand l'utilisateur crée un compte (optionnel).

interface ProgressData {
	liked: string[];
	skipped: string[];
	aura: Aura;
}

const KEY = 'mivo-progress-v1';
const auras: Aura[] = ['electric', 'sunset', 'ocean'];

function load(): ProgressData {
	const fallback: ProgressData = {
		liked: [],
		skipped: [],
		aura: browser ? auras[Math.floor(Math.random() * auras.length)] : 'electric'
	};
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

	get seen() {
		return new Set([...this.data.liked, ...this.data.skipped]);
	}

	get remaining() {
		const seen = this.seen;
		return professions.filter((p) => !seen.has(p.id));
	}

	like(id: string) {
		if (!this.data.liked.includes(id)) this.data.liked.push(id);
	}

	skip(id: string) {
		if (!this.data.skipped.includes(id)) this.data.skipped.push(id);
	}

	reset() {
		this.data.liked = [];
		this.data.skipped = [];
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
