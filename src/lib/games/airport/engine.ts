// Le jeu de l'aéroport (contrôleur·euse aérien·ne), sans affichage.
// Une seule piste, trois portes. Tu fais atterrir les avions qui attendent dans le ciel,
// tu les envoies à une porte, puis tu les fais décoller.
// La règle d'or : un seul avion sur la piste à la fois.
// Personne ne s'écrase : si tu te trompes, ton instructeur reprend la main.

export type State = 'holding' | 'landing' | 'waitGate' | 'taxiIn' | 'boarding' | 'ready' | 'taxiOut' | 'holdShort' | 'takeoff' | 'gone';

export interface Pt {
	x: number;
	y: number;
	z: number;
	/** speed to reach this point */
	v: number;
	lock?: boolean;
	unlock?: boolean;
	/** fly/roll backwards (pushback): keep the current heading */
	back?: boolean;
	/** stop here and wait for the runway */
	hold?: boolean;
}

export interface Plane {
	id: number;
	call: string;
	color: number;
	state: State;
	x: number;
	y: number;
	z: number;
	yaw: number;
	bank: number;
	path: Pt[];
	seg: number;
	/** seconds left before a problem (fuel in the sky, delay at the gate) */
	patience: number;
	patienceMax: number;
	late: boolean;
	slot: number;
	gate: number;
	wait: number;
	/** boarding time left */
	board: number;
	orbit: number;
}

export interface Pop {
	x: number;
	y: number;
	z: number;
	text: string;
	good: boolean;
	t: number;
}

export interface Ev {
	landed: number;
	parked: number;
	departed: number;
	mistakes: number;
	streak: number;
	best: number;
}

export type Say = (key: string, vars?: Record<string, string | number>, kind?: 'boss' | 'good') => void;

// ---------- the airport ----------
export const RUNWAY = { x1: -30, x2: 26, z: 6, w: 5 };
export const GATES = [-12, -2, 8];
export const GATE_Z = -9;
export const LANE_Z = -3;
export const EXIT_X = -18; // where landing planes leave the runway
export const ENTRY_X = 14; // where departures enter the runway
// where landed planes wait for a gate (off the runway)
export const WAIT = [
	{ x: EXIT_X, z: -0.6 },
	{ x: EXIT_X - 7, z: LANE_Z }
];
// waiting in the sky: placed so that on screen they never sit on top of the runway
export const HOLDS = [
	{ x: -22, y: 9, z: -6 },
	{ x: 2, y: 11, z: -20 },
	{ x: 32, y: 10, z: -2 }
];
const HOLD_R = 4;

const COLORS = [0x1b4e9b, 0xd7263d, 0x2c8c99, 0xf29e1f, 0x6a3fb5, 0x2e9e5b];
const AIRLINES = ['SN', 'TB', 'FR', 'KL', 'LH', 'AF', 'EZY', 'VY'];

export const SCORE = { land: 100, park: 50, depart: 100, divert: -100, late: -50, busy: -150 };

export class Airport {
	planes: Plane[] = [];
	pops: Pop[] = [];
	time = 0;
	duration = 120;
	runwayBy: number | null = null;
	ev: Ev = { landed: 0, parked: 0, departed: 0, mistakes: 0, streak: 0, best: 0 };
	score = 0;
	over = false;
	private seq = 0;
	private nextArrival = 4;

	constructor(private say: Say) {
		// a quiet start: one plane in the sky, one boarding at a gate
		this.arrive();
		const p = this.make('boarding');
		p.gate = 1;
		Object.assign(p, { x: GATES[1], y: 0, z: GATE_Z, yaw: Math.PI / 2, board: 14 });
		this.planes.push(p);
	}

	// ---------- helpers ----------
	private make(state: State): Plane {
		return {
			id: ++this.seq,
			call: `${AIRLINES[Math.floor(Math.random() * AIRLINES.length)]}${100 + Math.floor(Math.random() * 8900)}`,
			color: COLORS[this.seq % COLORS.length],
			state,
			x: 0,
			y: 0,
			z: 0,
			yaw: 0,
			bank: 0,
			path: [],
			seg: 0,
			patience: 0,
			patienceMax: 0,
			late: false,
			slot: -1,
			gate: -1,
			wait: -1,
			board: 0,
			orbit: Math.random() * Math.PI * 2
		};
	}

	private gain(p: { x: number; y: number; z: number }, pts: number, key?: string, vars?: Record<string, string | number>) {
		const good = pts > 0;
		let total = pts;
		if (good) {
			this.ev.streak++;
			this.ev.best = Math.max(this.ev.best, this.ev.streak);
			if (this.ev.streak >= 3) total = Math.round(pts * 1.5);
		} else {
			this.ev.streak = 0;
			this.ev.mistakes++;
		}
		this.score = Math.max(0, this.score + total);
		this.pops.push({ x: p.x, y: p.y + 3, z: p.z, text: `${total > 0 ? '+' : '−'}${Math.abs(total)}`, good, t: this.time });
		if (key) this.say(key, vars, good ? 'good' : 'boss');
	}

	freeSlot() {
		return [0, 1, 2].find((s) => !this.planes.some((p) => p.state === 'holding' && p.slot === s));
	}
	freeWait() {
		return [0, 1].find((w) => !this.planes.some((p) => p.wait === w && (p.state === 'landing' || p.state === 'waitGate')));
	}
	freeGate() {
		return GATES.findIndex((_, g) => this.gateFree(g));
	}
	gateFree(g: number) {
		return !this.planes.some((p) => p.gate === g && p.state !== 'gone');
	}
	get runwayFree() {
		return this.runwayBy === null;
	}

	private arrive() {
		const slot = this.freeSlot();
		if (slot === undefined) return;
		const p = this.make('holding');
		p.slot = slot;
		p.patienceMax = p.patience = 45;
		const h = HOLDS[slot];
		Object.assign(p, { x: h.x + HOLD_R, y: h.y, z: h.z });
		this.planes.push(p);
		this.say('s_arrive', { call: p.call });
	}

	// ---------- orders ----------
	/** what clicking the runway does for this plane */
	toRunway(p: Plane): 'ok' | 'busy' | 'full' | 'no' {
		if (p.state === 'holding') {
			if (!this.runwayFree) {
				this.gain(p, SCORE.busy, 'b_busy', { call: p.call });
				return 'busy';
			}
			const wait = this.freeWait();
			if (wait === undefined) {
				this.say('b_full', { call: p.call }, 'boss');
				return 'full';
			}
			p.state = 'landing';
			p.wait = wait;
			p.slot = -1;
			this.runwayBy = p.id;
			const w = WAIT[wait];
			p.path = [
				{ x: 36, y: 6, z: RUNWAY.z, v: 19, lock: true },
				{ x: 24, y: 0, z: RUNWAY.z, v: 15 },
				{ x: EXIT_X + 4, y: 0, z: RUNWAY.z, v: 13 },
				{ x: EXIT_X, y: 0, z: RUNWAY.z - 3, v: 4, unlock: true },
				{ x: EXIT_X, y: 0, z: WAIT[0].z, v: 4 },
				...(wait === 1 ? [{ x: EXIT_X, y: 0, z: LANE_Z, v: 4 }, { x: w.x, y: 0, z: w.z, v: 4 }] : [])
			];
			p.seg = 0;
			this.say('s_land', { call: p.call });
			return 'ok';
		}
		if (p.state === 'ready') {
			// ground control: push back and taxi to the holding point, then wait for the tower
			p.state = 'taxiOut';
			const gx = GATES[p.gate];
			p.path = [
				{ x: gx, y: 0, z: LANE_Z - 1.5, v: 1.8, back: true },
				{ x: gx, y: 0, z: LANE_Z, v: 2.2 },
				{ x: ENTRY_X, y: 0, z: LANE_Z, v: 5 },
				{ x: ENTRY_X, y: 0, z: RUNWAY.z - 3.4, v: 3.5 }
			];
			p.seg = 0;
			p.gate = -1;
			this.say('s_taxi', { call: p.call });
			return 'ok';
		}
		if (p.state === 'holdShort') {
			// tower: cleared for take-off, only if the runway is free
			if (!this.runwayFree) {
				this.gain(p, SCORE.busy, 'b_busy_dep', { call: p.call });
				return 'busy';
			}
			p.state = 'takeoff';
			this.runwayBy = p.id;
			p.path = [
				{ x: ENTRY_X - 1, y: 0, z: RUNWAY.z, v: 3 },
				{ x: -12, y: 0, z: RUNWAY.z, v: 13 },
				{ x: -30, y: 7, z: RUNWAY.z, v: 15 },
				{ x: -52, y: 15, z: RUNWAY.z, v: 17 }
			];
			p.seg = 0;
			p.patience = p.patienceMax = 0;
			this.say('s_takeoff', { call: p.call });
			return 'ok';
		}
		return 'no';
	}

	toGate(p: Plane, g: number): 'ok' | 'taken' | 'wrong' | 'no' {
		if (p.state !== 'waitGate') return 'no';
		if (p.gate < 0) {
			this.say('b_nogate', { call: p.call }, 'boss');
			return 'taken';
		}
		if (g !== p.gate) {
			this.say('b_wrong_gate', { call: p.call, gate: p.gate + 1 }, 'boss');
			return 'wrong';
		}
		p.state = 'taxiIn';
		const gx = GATES[g];
		p.path = [
			...(p.wait === 0 ? [{ x: EXIT_X, y: 0, z: LANE_Z, v: 4 }] : []),
			{ x: gx, y: 0, z: LANE_Z, v: 5 },
			{ x: gx, y: 0, z: GATE_Z, v: 3 }
		];
		p.seg = 0;
		p.wait = -1;
		this.say('s_gate', { call: p.call, gate: g + 1 });
		return 'ok';
	}

	// ---------- simulation ----------
	step(dt: number) {
		if (this.over) return;
		this.time += dt;
		this.pops = this.pops.filter((q) => this.time - q.t < 1.5);

		// traffic grows during the shift
		this.nextArrival -= dt;
		if (this.nextArrival <= 0 && this.time < this.duration - 20) {
			this.arrive();
			this.nextArrival = Math.max(8, 16 - this.time / 10) + Math.random() * 3;
		}

		for (const p of this.planes) {
			if (p.state === 'holding') {
				const h = HOLDS[p.slot];
				p.orbit += dt * 0.45;
				p.x = h.x + Math.cos(p.orbit) * HOLD_R;
				p.z = h.z - Math.sin(p.orbit) * HOLD_R;
				p.y = h.y;
				p.yaw = p.orbit + Math.PI / 2;
				p.bank = 0.3;
				p.patience -= dt;
				if (p.patience <= 0) {
					// low on fuel: it diverts to another airport
					p.state = 'gone';
					this.gain(p, SCORE.divert, 'b_divert', { call: p.call });
				}
				continue;
			}
			p.bank *= 0.9;
			if (p.state === 'boarding') {
				p.board -= dt;
				if (p.board <= 0) {
					p.state = 'ready';
					p.patienceMax = p.patience = 30;
					this.say('s_ready', { call: p.call });
				}
				continue;
			}
			if (p.state === 'ready') {
				p.patience -= dt;
				if (p.patience <= 0 && !p.late) {
					p.late = true;
					this.gain(p, SCORE.late, 'b_late', { call: p.call });
				}
				continue;
			}
			if (p.state === 'waitGate') {
				if (p.gate < 0) {
					const g = this.freeGate();
					if (g >= 0) p.gate = g;
				}
				continue;
			}
			if (p.state === 'holdShort') {
				p.patience -= dt;
				if (p.patience <= 0 && !p.late) {
					p.late = true;
					this.gain(p, SCORE.late, 'b_late', { call: p.call });
				}
				continue;
			}
			if (p.state === 'gone') continue;
			this.follow(p, dt);
		}
		this.planes = this.planes.filter((p) => p.state !== 'gone');

		if (this.time >= this.duration && !this.planes.some((p) => p.state === 'landing' || p.state === 'takeoff')) this.over = true;
	}

	private follow(p: Plane, dt: number) {
		const target = p.path[p.seg];
		if (!target) return this.arrived(p);
		const dx = target.x - p.x;
		const dy = target.y - p.y;
		const dz = target.z - p.z;
		const dist = Math.hypot(dx, dy, dz);
		const stepLen = target.v * dt;
		if (!target.back && Math.hypot(dx, dz) > 0.05) {
			const want = Math.atan2(-dz, dx);
			let d = want - p.yaw;
			d = Math.atan2(Math.sin(d), Math.cos(d));
			p.yaw += Math.sign(d) * Math.min(Math.abs(d), dt * 3.2);
			p.bank = Math.max(-0.4, Math.min(0.4, -d * 0.8)) * (p.y > 0.5 ? 1 : 0);
		}
		if (dist <= stepLen) {
			p.x = target.x;
			p.y = target.y;
			p.z = target.z;
			if (target.unlock && this.runwayBy === p.id) this.runwayBy = null;
			p.seg++;
			if (p.seg >= p.path.length) this.arrived(p);
		} else {
			p.x += (dx / dist) * stepLen;
			p.y += (dy / dist) * stepLen;
			p.z += (dz / dist) * stepLen;
		}
		// a departure leaves the runway once it's in the air
		if (p.state === 'takeoff' && p.y > 3 && this.runwayBy === p.id) this.runwayBy = null;
	}

	private arrived(p: Plane) {
		if (p.state === 'landing') {
			p.state = 'waitGate';
			if (this.runwayBy === p.id) this.runwayBy = null;
			// the airport gives it a stand as soon as one is free
			const g = this.freeGate();
			p.gate = g;
			this.ev.landed++;
			this.gain(p, SCORE.land, 'g_landed', { call: p.call });
		} else if (p.state === 'taxiIn') {
			p.state = 'boarding';
			p.board = 10 + Math.random() * 6;
			p.yaw = Math.PI / 2;
			this.ev.parked++;
			this.gain(p, SCORE.park, 'g_parked', { call: p.call, gate: p.gate + 1 });
		} else if (p.state === 'taxiOut') {
			p.state = 'holdShort';
			p.patienceMax = p.patience = 25;
			p.late = false;
			this.say('s_holdshort', { call: p.call });
		} else if (p.state === 'takeoff') {
			p.state = 'gone';
			if (this.runwayBy === p.id) this.runwayBy = null;
			this.ev.departed++;
			this.gain(p, SCORE.depart, 'g_departed', { call: p.call });
		}
	}

	/** the single most useful thing to do now (for Mivo's tip) */
	next(): { key: string; vars: Record<string, string | number>; id?: number } {
		const hold = this.planes.find((p) => p.state === 'holdShort');
		if (hold && this.runwayFree) return { key: 'n_cleared', vars: { call: hold.call }, id: hold.id };
		const wait = this.planes.find((p) => p.state === 'waitGate' && p.gate >= 0);
		if (wait) return { key: 'n_gate', vars: { call: wait.call, gate: wait.gate + 1 }, id: wait.id };
		const ready = this.planes.find((p) => p.state === 'ready');
		if (ready) return { key: 'n_depart', vars: { call: ready.call }, id: ready.id };
		const sky = this.planes.filter((p) => p.state === 'holding').sort((a, b) => a.patience - b.patience)[0];
		if (sky && this.runwayFree && this.freeWait() !== undefined) return { key: 'n_land', vars: { call: sky.call }, id: sky.id };
		if (!this.runwayFree) return { key: 'n_busy', vars: {} };
		return { key: 'n_calm', vars: {} };
	}
}
