// Électricien·ne : dépannage chez un client, sans affichage.
// Comme en vrai (RGIE) : un interrupteur général, un différentiel 300 mA pour toute la maison,
// un différentiel 30 mA pour la salle de bain, et un disjoncteur par circuit.
// Avant de toucher une prise ou une lampe : couper le circuit, puis vérifier l'absence de tension (VAT).
// Personne ne se fait électrocuter : si tu oublies, ton tuteur t'arrête.

export type Tool = 'hand' | 'tester' | 'screwdriver';
export type Fault = 'short' | 'humidity' | 'bulb' | 'loose';

export interface Circuit {
	id: string;
	amps: number;
	/** sits behind the 30 mA differential */
	wet?: boolean;
	on: boolean;
	tripped: boolean;
}

export interface Device {
	id: string;
	kind: 'socket' | 'lamp';
	room: string;
	circuit: string;
	x: number;
	y: number;
	z: number;
	/** wall the socket sits on: 'z' = back wall, 'x' = left wall */
	wall?: 'z' | 'x';
	fault: Fault | null;
	found: boolean;
	verified: boolean;
	open: boolean;
}

export interface Job {
	fault: Fault;
	device: string;
	story: string;
	client: string;
	start: number;
	/** the player re-armed and saw it trip again */
	retried?: boolean;
}

export interface Part {
	id: string;
	ok: boolean;
}

export const PARTS: Record<Fault, Part[]> = {
	short: [
		{ id: 'socket_earth', ok: true },
		{ id: 'socket_noearth', ok: false },
		{ id: 'tape', ok: false }
	],
	humidity: [
		{ id: 'socket_ip44', ok: true },
		{ id: 'socket_earth', ok: false },
		{ id: 'tape', ok: false }
	],
	bulb: [
		{ id: 'bulb_e27', ok: true },
		{ id: 'bulb_gu10', ok: false }
	],
	loose: [
		{ id: 'tighten', ok: true },
		{ id: 'socket_noearth', ok: false }
	]
};

export const SCORE = { done: 150, fast: 50, live: -100, novat: -50, wrongPart: -30 };

export type Say = (key: string, vars?: Record<string, string | number>, kind?: 'boss' | 'good' | 'info') => void;

const JOBS: Omit<Job, 'start' | 'client'>[] = [
	{ fault: 'short', device: 'k2', story: 'story_short' },
	{ fault: 'humidity', device: 'b1', story: 'story_humidity' },
	{ fault: 'bulb', device: 'lr', story: 'story_bulb' },
	{ fault: 'loose', device: 'l1', story: 'story_loose' }
];
const CLIENTS = ['Mme Dubois', 'M. Janssens', 'Mme Peeters', 'M. Diallo', 'Mme Lambert'];

export class House {
	time = 0;
	duration = 120;
	over = false;
	score = 0;
	done = 0;
	mistakes = 0;
	main = true;
	diff300 = true;
	diff30 = true;
	circuits: Circuit[] = [
		{ id: 'kitchen', amps: 20, on: true, tripped: false },
		{ id: 'lights', amps: 10, on: true, tripped: false },
		{ id: 'bath', amps: 20, wet: true, on: true, tripped: false },
		{ id: 'sockets', amps: 16, on: true, tripped: false }
	];
	devices: Device[] = [
		{ id: 'k1', kind: 'socket', room: 'kitchen', circuit: 'kitchen', x: -9, y: 1.1, z: -7.85, wall: 'z', fault: null, found: false, verified: false, open: false },
		{ id: 'k2', kind: 'socket', room: 'kitchen', circuit: 'kitchen', x: -4, y: 1.1, z: -7.85, wall: 'z', fault: null, found: false, verified: false, open: false },
		{ id: 'b1', kind: 'socket', room: 'bath', circuit: 'bath', x: 3, y: 1.1, z: -7.85, wall: 'z', fault: null, found: false, verified: false, open: false },
		{ id: 'l1', kind: 'socket', room: 'living', circuit: 'sockets', x: -11.85, y: 0.5, z: 5, wall: 'x', fault: null, found: false, verified: false, open: false },
		{ id: 'r1', kind: 'socket', room: 'bedroom', circuit: 'sockets', x: 2.2, y: 0.5, z: 5, wall: 'x', fault: null, found: false, verified: false, open: false },
		{ id: 'lk', kind: 'lamp', room: 'kitchen', circuit: 'lights', x: -6, y: 3.2, z: -4, fault: null, found: false, verified: false, open: false },
		{ id: 'lb', kind: 'lamp', room: 'bath', circuit: 'lights', x: 3, y: 3.2, z: -4, fault: null, found: false, verified: false, open: false },
		{ id: 'll', kind: 'lamp', room: 'living', circuit: 'lights', x: -5, y: 3.2, z: 4, fault: null, found: false, verified: false, open: false },
		{ id: 'lr', kind: 'lamp', room: 'bedroom', circuit: 'lights', x: 7, y: 3.2, z: 4, fault: null, found: false, verified: false, open: false }
	];
	job: Job | null = null;
	private order: number[];
	private gap = 0;
	/** something just went bang (for the sparks) */
	sparks: { device: string; t: number } | null = null;

	constructor(private say: Say) {
		this.order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
		this.nextJob();
	}

	circuit(id: string) {
		return this.circuits.find((c) => c.id === id)!;
	}
	device(id: string) {
		return this.devices.find((d) => d.id === id)!;
	}

	/** is there 230 V on this circuit right now? */
	live(circuitId: string) {
		const c = this.circuit(circuitId);
		return this.main && this.diff300 && c.on && (!c.wet || this.diff30);
	}

	/** does it actually work (light on, socket gives power)? */
	works(d: Device) {
		if (!this.live(d.circuit) || d.open) return false;
		return !(d.fault === 'bulb' || d.fault === 'loose');
	}

	private nextJob() {
		const tpl = JOBS[this.order[this.done % this.order.length]];
		for (const d of this.devices) Object.assign(d, { fault: null, found: false, verified: false, open: false });
		this.device(tpl.device).fault = tpl.fault;
		this.job = { ...tpl, client: CLIENTS[Math.floor(Math.random() * CLIENTS.length)], start: this.time };
		// the fault shows itself: a short trips its breaker, damp trips the 30 mA
		if (tpl.fault === 'short') {
			const c = this.circuit(this.device(tpl.device).circuit);
			c.on = false;
			c.tripped = true;
		}
		if (tpl.fault === 'humidity') this.diff30 = false;
		this.say('s_job', { client: this.job.client });
	}

	private gain(pts: number, key: string, vars: Record<string, string | number> = {}) {
		if (pts < 0) this.mistakes++;
		this.score = Math.max(0, this.score + pts);
		this.say(key, vars, pts > 0 ? 'good' : 'boss');
	}

	/** checks what tripping a switch on would cause */
	private trips() {
		for (const d of this.devices) {
			if (!this.live(d.circuit)) continue;
			if (this.job && d.id === this.job.device) this.job.retried = true;
			if (d.fault === 'short') {
				const c = this.circuit(d.circuit);
				c.on = false;
				c.tripped = true;
				this.sparks = { device: d.id, t: this.time };
				this.say('b_trip', { circuit: d.circuit });
				return true;
			}
			if (d.fault === 'humidity' && this.circuit(d.circuit).wet) {
				this.diff30 = false;
				this.sparks = { device: d.id, t: this.time };
				this.say('b_trip30');
				return true;
			}
		}
		return false;
	}

	// ---------- the panel ----------
	toggleCircuit(id: string) {
		const c = this.circuit(id);
		c.on = !c.on;
		if (c.on) c.tripped = false;
		this.afterSwitch();
	}
	toggleMain() {
		this.main = !this.main;
		this.afterSwitch();
	}
	toggle300() {
		this.diff300 = !this.diff300;
		this.afterSwitch();
	}
	toggle30() {
		this.diff30 = !this.diff30;
		this.afterSwitch();
	}

	private afterSwitch() {
		// power back on? the VAT has to be done again next time
		for (const d of this.devices) if (this.live(d.circuit)) d.verified = false;
		this.trips();
		this.checkDone();
	}

	// ---------- tools on a device ----------
	use(tool: Tool, id: string): string {
		const d = this.device(id);
		if (tool === 'hand') {
			if (d.fault) {
				d.found = true;
				this.say(`f_${d.fault}`, {}, 'info');
				return 'found';
			}
			this.say(d.kind === 'lamp' ? 'n_lamp_ok' : 'n_socket_ok');
			return 'ok';
		}
		if (tool === 'tester') {
			if (this.live(d.circuit)) {
				d.verified = false;
				this.say('t_live');
				return 'live';
			}
			d.verified = true;
			this.say('t_dead');
			return 'dead';
		}
		// screwdriver
		if (this.live(d.circuit)) {
			this.gain(SCORE.live, 'b_live', { circuit: d.circuit });
			return 'live';
		}
		if (!d.verified) {
			this.gain(SCORE.novat, 'b_novat');
			return 'novat';
		}
		if (!d.fault) {
			this.say(d.kind === 'lamp' ? 'n_lamp_ok' : 'n_socket_ok');
			return 'ok';
		}
		d.found = true;
		d.open = true;
		return 'parts';
	}

	fit(id: string, partId: string): boolean {
		const d = this.device(id);
		if (!d.fault) return false;
		const part = PARTS[d.fault].find((p) => p.id === partId);
		if (!part?.ok) {
			this.gain(SCORE.wrongPart, 'b_part');
			return false;
		}
		d.fault = null;
		d.open = false;
		this.say('g_fixed', { circuit: d.circuit }, 'info');
		this.checkDone();
		return true;
	}

	closeParts(id: string) {
		this.device(id).open = false;
	}

	private checkDone() {
		if (!this.job) return;
		const d = this.device(this.job.device);
		if (d.fault || !this.works(d)) return;
		const fast = this.time - this.job.start < 40;
		this.done++;
		this.gain(SCORE.done + (fast ? SCORE.fast : 0), fast ? 'g_done_fast' : 'g_done', { client: this.job.client });
		this.job = null;
		this.gap = 2.5;
	}

	step(dt: number) {
		if (this.over) return;
		this.time += dt;
		if (!this.job && this.gap > 0) {
			this.gap -= dt;
			if (this.gap <= 0 && this.time < this.duration - 10) this.nextJob();
		}
		if (this.time >= this.duration) this.over = true;
	}

	/** what to do next, for Mivo */
	hint(): { key: string; vars: Record<string, string | number>; focus?: string } {
		const j = this.job;
		if (!j) return { key: 'n_wait', vars: {} };
		const d = this.device(j.device);
		const c = this.circuit(d.circuit);
		const v = { circuit: d.circuit, room: d.room };
		if (!d.fault) {
			return { key: 'n_rearm', vars: v, focus: 'panel' };
		}
		if (!d.found) {
			if (!j.retried && j.fault === 'short' && c.tripped) return { key: 'n_tripped', vars: v, focus: 'panel' };
			if (!j.retried && j.fault === 'humidity' && !this.diff30) return { key: 'n_tripped30', vars: v, focus: 'panel' };
			if (j.retried) return { key: 'n_again', vars: v, focus: d.id };
			return { key: j.fault === 'bulb' ? 'n_look_lamp' : 'n_look', vars: v, focus: d.id };
		}
		if (this.live(d.circuit)) return { key: 'n_cut', vars: v, focus: 'panel' };
		if (!d.verified) return { key: 'n_vat', vars: v, focus: d.id };
		return { key: 'n_fix', vars: v, focus: d.id };
	}
}
