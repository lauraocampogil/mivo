// Moteur commun des jeux « lieu de travail » : des demandes arrivent (clients, patients, élèves, tickets…),
// chacune a ses étapes dans le bon ordre, comme dans le vrai métier. Plusieurs demandes en même temps,
// des étapes qui prennent du temps (cuisson, tests…), des décisions, et des règles de sécurité à ne jamais sauter.
import type { JobDef, Recipe, Step } from './types.ts';

export interface Order {
	id: number;
	recipe: Recipe;
	/** index of the current step */
	at: number;
	/** a timed step has started at this time */
	started: number | null;
	patience: number;
	patienceMax: number;
	born: number;
	who: number;
}

export type Say = (key: string, vars?: Record<string, string | number>, kind?: 'boss' | 'good' | 'info') => void;

export const SCORE = { step: 10, done: 100, fast: 40, safety: -60, wrong: -30, late: -40, gone: -50 };

export class Shift {
	time = 0;
	duration = 120;
	over = false;
	score = 0;
	done = 0;
	mistakes = 0;
	orders: Order[] = [];
	private nextId = 1;
	private spawnIn = 0;
	private bag: number[] = [];
	/** something to show in the scene (flash at a station) */
	pulse: { station: string; good: boolean; t: number } | null = null;

	constructor(
		public job: JobDef,
		private say: Say
	) {
		this.spawn();
		this.spawnIn = job.every;
	}

	step_(o: Order): Step {
		return o.recipe.steps[o.at];
	}

	private pick() {
		if (!this.bag.length) this.bag = this.job.recipes.map((_, i) => i).sort(() => Math.random() - 0.5);
		return this.job.recipes[this.bag.pop()!];
	}

	private spawn() {
		if (this.orders.length >= this.job.maxOrders) return;
		const recipe = this.pick();
		const p = recipe.patience ?? this.job.patience;
		const used = new Set(this.orders.map((o) => o.who));
		let who = 0;
		while (used.has(who)) who++;
		this.orders.push({ id: this.nextId++, recipe, at: 0, started: null, patience: p, patienceMax: p, born: this.time, who });
		this.say('s_new', { what: recipe.title });
	}

	private gain(pts: number, key: string, vars: Record<string, string | number> = {}, station?: string) {
		if (pts < 0) this.mistakes++;
		this.score = Math.max(0, this.score + pts);
		if (station) this.pulse = { station, good: pts > 0, t: this.time };
		this.say(key, vars, pts > 0 ? 'good' : 'boss');
	}

	/** a timed step: 0..1 while running, 1+ when ready, beyond 1 + window it's too late */
	progress(o: Order) {
		const s = this.step_(o);
		if (s.kind !== 'wait' || o.started === null) return 0;
		return (this.time - o.started) / s.secs;
	}

	private advance(o: Order) {
		o.at++;
		o.started = null;
		this.score += SCORE.step;
		if (o.at >= o.recipe.steps.length) {
			const fast = this.time - o.born < (o.recipe.par ?? this.job.par);
			this.done++;
			this.orders = this.orders.filter((x) => x !== o);
			this.gain(SCORE.done + (fast ? SCORE.fast : 0), fast ? 'g_done_fast' : 'g_done', { what: o.recipe.title });
			if (this.orders.length === 0) this.spawnIn = Math.min(this.spawnIn, 1.5);
		}
	}

	/** the player clicked a station. Returns what happened (for the UI). */
	use(station: string): { kind: 'did' | 'start' | 'early' | 'choose' | 'safety' | 'order' | 'nothing'; order?: Order } {
		// 1. an order whose current step is here (oldest first; a ready timed step wins)
		const here = this.orders
			.filter((o) => this.step_(o).station === station)
			.sort((a, b) => Number(this.progress(b) >= 1) - Number(this.progress(a) >= 1) || a.born - b.born);
		for (const o of here) {
			const s = this.step_(o);
			if (s.kind === 'do') {
				this.advance(o);
				this.pulse = { station, good: true, t: this.time };
				return { kind: 'did', order: o };
			}
			if (s.kind === 'choose') return { kind: 'choose', order: o };
			if (s.kind === 'wait') {
				if (o.started === null) {
					o.started = this.time;
					this.say('s_started', { act: s.act });
					return { kind: 'start', order: o };
				}
				const p = this.progress(o);
				if (p < 1) {
					if (here.length === 1) this.say('n_early');
					continue;
				}
				if (p > 1 + s.window / s.secs) this.gain(SCORE.late, s.late ?? 'b_late', {}, station);
				this.advance(o);
				return { kind: 'did', order: o };
			}
		}
		if (here.length) return { kind: 'early' };
		// 2. skipping ahead: is a safety step being skipped?
		for (const o of [...this.orders].sort((a, b) => a.born - b.born)) {
			const later = o.recipe.steps.findIndex((s, i) => i > o.at && s.station === station);
			if (later < 0) continue;
			// something is already running for this one (oven, tests): just wait for it
			if (this.step_(o).kind === 'wait' && o.started !== null) {
				this.say('n_early');
				return { kind: 'early', order: o };
			}
			const skipped = o.recipe.steps.slice(o.at, later).find((s) => s.safety);
			if (skipped) {
				this.gain(SCORE.safety, skipped.why ?? 'b_safety', {}, station);
				return { kind: 'safety', order: o };
			}
			this.say('n_order', { act: this.step_(o).act });
			return { kind: 'order', order: o };
		}
		this.say('n_nothing');
		return { kind: 'nothing' };
	}

	choose(o: Order, option: number): boolean {
		const s = this.step_(o);
		if (s.kind !== 'choose') return false;
		const opt = s.options[option];
		if (!opt.ok) {
			this.gain(SCORE.wrong, opt.why, {}, s.station);
			return false;
		}
		this.say(opt.why, {}, 'info');
		this.advance(o);
		return true;
	}

	step(dt: number) {
		if (this.over) return;
		this.time += dt;
		for (const o of [...this.orders]) {
			// people wait less patiently when nothing is happening for them
			if (this.step_(o).kind === 'wait' && o.started !== null) continue;
			o.patience -= dt;
			if (o.patience <= 0) {
				this.orders = this.orders.filter((x) => x !== o);
				this.gain(SCORE.gone, 'b_gone', { what: o.recipe.title });
			}
		}
		this.spawnIn -= dt;
		if (this.spawnIn <= 0 && this.time < this.duration - 12) {
			this.spawn();
			this.spawnIn = this.job.every;
		}
		if (this.time >= this.duration) this.over = true;
	}

	/** what Mivo suggests */
	hint(): { key: string; vars: Record<string, string | number>; focus?: string; order?: number } {
		if (!this.orders.length) return { key: 'n_wait', vars: {} };
		// something ready in the oven beats everything
		const ready = this.orders.find((o) => this.step_(o).kind === 'wait' && o.started !== null && this.progress(o) >= 1);
		if (ready) return { key: 'n_ready', vars: { act: this.step_(ready).act }, focus: this.step_(ready).station, order: ready.id };
		const todo = [...this.orders].filter((o) => !(this.step_(o).kind === 'wait' && o.started !== null)).sort((a, b) => a.born - b.born)[0];
		if (todo) return { key: 'n_next', vars: { act: this.step_(todo).act }, focus: this.step_(todo).station, order: todo.id };
		return { key: 'n_running', vars: {} };
	}
}
