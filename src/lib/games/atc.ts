// Contrôleur·euse aérien·ne : le moteur du jeu (sans affichage).
// Un radar autour de Brussels Airport. Les arrivées doivent se poser sur la 25R,
// les départs doivent quitter le secteur par leur point de sortie, assez haut.
// Deux avions trop proches à la même altitude = perte de séparation.
// Personne ne s'écrase : l'instructeur reprend la fréquence et sépare les avions.

export const W = 960;
export const H = 600;

export type Kind = 'arr' | 'dep';
export interface Plane {
	id: number;
	call: string;
	kind: Kind;
	x: number;
	y: number;
	/** degrees, 0 = north, 90 = east */
	hdg: number;
	targetHdg: number;
	/** thousands of feet */
	alt: number;
	targetAlt: number;
	/** px per second */
	speed: number;
	/** departures: exit fix name */
	exit?: string;
	/** arrivals locked on the runway approach */
	onIls: boolean;
	/** follow the exit fix automatically */
	direct: boolean;
	trail: { x: number; y: number }[];
	conflict: 0 | 1 | 2;
}

export const RUNWAY = { x: 430, y: 330, hdg: 250, len: 70, name: '25R' };
/** the approach: arrivals coming from the east, aligned, low enough, get captured */
export const ILS = { len: 230, halfAngle: 12, maxAlt: 3, alignTol: 45 };

export const FIXES: Record<string, { x: number; y: number }> = {
	NIK: { x: 640, y: 18 },
	HELEN: { x: 300, y: H - 18 },
	DENUT: { x: 18, y: 250 },
	SOPOK: { x: W - 18, y: 470 }
};
export const EXIT_ALT = 7;
const SEP = 46; // px ~ 3 NM
const BREACH = 24;

const AIRLINES = ['SN', 'TB', 'FR', 'KL', 'LH', 'AF', 'EZY', 'BA', 'VY', 'IB'];

const rad = (d: number) => (d * Math.PI) / 180;
export const norm = (d: number) => ((d % 360) + 360) % 360;
export const bearing = (x1: number, y1: number, x2: number, y2: number) =>
	norm((Math.atan2(x2 - x1, -(y2 - y1)) * 180) / Math.PI);
const diff = (a: number, b: number) => ((b - a + 540) % 360) - 180;

export function threshold() {
	// landing heading 250: the plane rolls west-south-west, so the threshold is the east end
	const back = rad(RUNWAY.hdg + 180);
	return { x: RUNWAY.x + (Math.sin(back) * RUNWAY.len) / 2, y: RUNWAY.y - (Math.cos(back) * RUNWAY.len) / 2 };
}

/** the mouth of the funnel: where arrivals should be sent first */
export function entry() {
	const th = threshold();
	const back = rad(RUNWAY.hdg + 180);
	return { x: th.x + Math.sin(back) * (ILS.len - 40), y: th.y - Math.cos(back) * (ILS.len - 40) };
}

export interface Pop {
	x: number;
	y: number;
	text: string;
	good: boolean;
	t: number;
}

export interface Events {
	landed: number;
	exited: number;
	wrongExit: number;
	goArounds: number;
	incidents: number;
}

export type Say = (kind: 'pilot' | 'boss' | 'info', key: string, vars?: Record<string, string | number>) => void;

export class Game {
	planes: Plane[] = [];
	time = 0;
	duration = 150;
	next = 2;
	seq = 0;
	ev: Events = { landed: 0, exited: 0, wrongExit: 0, goArounds: 0, incidents: 0 };
	freeze = 0;
	over = false;
	/** off during the tutorial: planes are added by hand */
	autoSpawn = true;
	/** heading orders given so far (the tutorial waits for one) */
	orders = 0;
	pops: Pop[] = [];
	maxIncidents = 3;
	constructor(private say: Say) {}

	get score() {
		const e = this.ev;
		return Math.max(0, e.landed * 100 + e.exited * 100 - e.wrongExit * 40 - e.goArounds * 30 - e.incidents * 150);
	}

	private pop(x: number, y: number, text: string, good: boolean) {
		this.pops.push({ x: Math.min(W - 50, Math.max(30, x)), y: Math.min(H - 20, Math.max(30, y)), text, good, t: this.time });
	}

	add(p: Omit<Plane, 'id' | 'trail' | 'conflict' | 'onIls' | 'direct' | 'targetHdg' | 'targetAlt' | 'call'> & { call?: string }) {
		const plane: Plane = { ...p, id: ++this.seq, call: p.call ?? this.callsign(), targetHdg: p.hdg, targetAlt: p.alt, onIls: false, direct: false, trail: [], conflict: 0 };
		this.planes.push(plane);
		return plane;
	}

	private callsign() {
		const a = AIRLINES[Math.floor(Math.random() * AIRLINES.length)];
		return `${a}${100 + Math.floor(Math.random() * 8900)}`;
	}

	spawn() {
		const arrivals = this.planes.filter((p) => p.kind === 'arr').length;
		const kind: Kind = Math.random() < 0.55 || arrivals < 1 ? 'arr' : 'dep';
		const id = ++this.seq;
		if (kind === 'arr') {
			// enter from an edge, away from the airport, pointing roughly at it
			const side = Math.floor(Math.random() * 4);
			const x = side === 0 ? 40 + Math.random() * (W - 80) : side === 1 ? W - 8 : side === 2 ? 40 + Math.random() * (W - 80) : 8;
			const y = side === 0 ? 8 : side === 1 ? 40 + Math.random() * (H - 80) : side === 2 ? H - 8 : 40 + Math.random() * (H - 80);
			const hdg = norm(bearing(x, y, RUNWAY.x + 120, RUNWAY.y - 40) + (Math.random() * 30 - 15));
			const alt = 8 + Math.floor(Math.random() * 4);
			this.planes.push({ id, call: this.callsign(), kind, x, y, hdg, targetHdg: hdg, alt, targetAlt: alt, speed: 17 + Math.random() * 5, onIls: false, direct: false, trail: [], conflict: 0 });
		} else {
			const exits = Object.keys(FIXES);
			const exit = exits[Math.floor(Math.random() * exits.length)];
			const end = { x: RUNWAY.x + (Math.sin(rad(RUNWAY.hdg)) * RUNWAY.len) / 2, y: RUNWAY.y - (Math.cos(rad(RUNWAY.hdg)) * RUNWAY.len) / 2 };
			this.planes.push({ id, call: this.callsign(), kind, x: end.x, y: end.y, hdg: RUNWAY.hdg, targetHdg: RUNWAY.hdg, alt: 1, targetAlt: 4, speed: 19 + Math.random() * 4, exit, onIls: false, direct: false, trail: [], conflict: 0 });
		}
		const p = this.planes[this.planes.length - 1];
		this.say('pilot', kind === 'arr' ? 'p_hello_arr' : 'p_hello_dep', { call: p.call, alt: p.alt * 1000, exit: p.exit ?? '' });
	}

	heading(p: Plane, x: number, y: number) {
		if (p.onIls) return;
		p.direct = false;
		this.orders++;
		p.targetHdg = Math.round(bearing(p.x, p.y, x, y) / 5) * 5;
		this.say('pilot', 'p_hdg', { call: p.call, hdg: String(p.targetHdg || 360).padStart(3, '0') });
	}

	altitude(p: Plane, delta: number) {
		if (p.onIls) return;
		const t = Math.min(12, Math.max(2, p.targetAlt + delta));
		if (t === p.targetAlt) return;
		p.targetAlt = t;
		this.say('pilot', delta > 0 ? 'p_climb' : 'p_descend', { call: p.call, alt: t * 1000 });
	}

	directTo(p: Plane) {
		if (p.kind !== 'dep' || !p.exit) return;
		p.direct = true;
		this.say('pilot', 'p_direct', { call: p.call, exit: p.exit });
	}

	step(dt: number) {
		if (this.over) return;
		if (this.freeze > 0) {
			this.freeze -= dt;
			return;
		}
		this.time += dt;
		this.pops = this.pops.filter((q) => this.time - q.t < 1.6);
		// more traffic as the shift goes on
		this.next -= dt;
		const busy = Math.min(6, 2 + Math.floor(this.time / 30));
		if (this.autoSpawn && this.next <= 0 && this.planes.length < busy) {
			this.spawn();
			this.next = Math.max(6, 13 - this.time / 18) + Math.random() * 3;
		}

		const th = threshold();
		for (const p of this.planes) {
			if (p.direct && p.exit) {
				const f = FIXES[p.exit];
				// keep the last heading once over the fix, so it flies out instead of circling it
				if (Math.hypot(p.x - f.x, p.y - f.y) > 30) p.targetHdg = bearing(p.x, p.y, f.x, f.y);
			}
			if (p.onIls) {
				p.targetHdg = bearing(p.x, p.y, th.x, th.y);
				p.targetAlt = Math.max(0, (Math.hypot(p.x - th.x, p.y - th.y) / ILS.len) * ILS.maxAlt);
			}
			const d = diff(p.hdg, p.targetHdg);
			p.hdg = norm(p.hdg + Math.sign(d) * Math.min(Math.abs(d), 28 * dt));
			const a = p.targetAlt - p.alt;
			p.alt += Math.sign(a) * Math.min(Math.abs(a), (p.onIls ? 1.2 : 0.55) * dt);
			const v = p.onIls ? p.speed * 0.8 : p.speed;
			p.x += Math.sin(rad(p.hdg)) * v * dt;
			p.y -= Math.cos(rad(p.hdg)) * v * dt;
			if (Math.floor(this.time * 2) !== Math.floor((this.time - dt) * 2)) {
				p.trail.push({ x: p.x, y: p.y });
				if (p.trail.length > 6) p.trail.shift();
			}

			// approach capture
			if (p.kind === 'arr' && !p.onIls) {
				const dist = Math.hypot(p.x - th.x, p.y - th.y);
				const fromTh = bearing(th.x, th.y, p.x, p.y); // where the plane is, seen from the threshold
				const onAxis = Math.abs(diff(fromTh, norm(RUNWAY.hdg + 180))) < ILS.halfAngle;
				const aligned = Math.abs(diff(p.hdg, RUNWAY.hdg)) < ILS.alignTol;
				if (dist < ILS.len && onAxis && aligned) {
					if (p.alt <= ILS.maxAlt + 0.5) {
						p.onIls = true;
						this.say('pilot', 'p_ils', { call: p.call });
					}
				}
			}
		}

		// landings, exits, go-arounds
		for (const p of [...this.planes]) {
			if (p.onIls && Math.hypot(p.x - th.x, p.y - th.y) < 6) {
				this.ev.landed++;
				this.pop(p.x, p.y - 20, '+100', true);
				this.remove(p);
				this.say('info', 'i_landed', { call: p.call });
				continue;
			}
			if (p.kind === 'arr' && !p.onIls && p.alt > ILS.maxAlt + 0.2 && Math.hypot(p.x - th.x, p.y - th.y) < 26) {
				// over the runway, too high: go around and come back
				this.ev.goArounds++;
				this.pop(p.x, p.y - 20, '−30', false);
				p.targetAlt = 5;
				p.targetHdg = norm(RUNWAY.hdg - 90);
				p.direct = false;
				this.say('pilot', 'p_goaround', { call: p.call });
			}
			const out = p.x < -4 || p.x > W + 4 || p.y < -4 || p.y > H + 4;
			if (out) {
				if (p.kind === 'dep' && p.exit) {
					const f = FIXES[p.exit];
					const good = Math.hypot(p.x - f.x, p.y - f.y) < 90 && p.alt >= EXIT_ALT - 0.2;
					if (good) {
						this.ev.exited++;
						this.pop(p.x, p.y, '+100', true);
						this.say('info', 'i_exit', { call: p.call, exit: p.exit });
					} else {
						this.ev.wrongExit++;
						this.pop(p.x, p.y, '−40', false);
						this.say('boss', 'b_wrong_exit', { call: p.call, exit: p.exit, alt: EXIT_ALT * 1000 });
					}
				} else {
					this.ev.wrongExit++;
					this.pop(p.x, p.y, '−40', false);
					this.say('boss', 'b_left', { call: p.call });
				}
				this.remove(p);
			}
		}

		// separation
		for (const p of this.planes) p.conflict = 0;
		for (let i = 0; i < this.planes.length; i++) {
			for (let j = i + 1; j < this.planes.length; j++) {
				const a = this.planes[i];
				const b = this.planes[j];
				if (a.onIls && b.onIls) continue;
				if (Math.abs(a.alt - b.alt) >= 0.95) continue;
				const d = Math.hypot(a.x - b.x, a.y - b.y);
				if (d < SEP) a.conflict = b.conflict = Math.max(a.conflict, 1) as 1;
				if (d < BREACH) {
					a.conflict = b.conflict = 2;
					this.breach(a, b);
					return;
				}
			}
		}

		if (this.autoSpawn && this.time >= this.duration && !this.planes.some((p) => p.onIls)) this.over = true;
	}

	private breach(a: Plane, b: Plane) {
		this.ev.incidents++;
		this.freeze = 2.2;
		this.pop((a.x + b.x) / 2, (a.y + b.y) / 2 - 24, '−150', false);
		// the instructor separates them: one climbs, one turns away
		const up = a.onIls ? b : a;
		up.onIls = false;
		up.direct = false;
		up.targetAlt = Math.min(12, Math.round(Math.max(a.alt, b.alt)) + 2);
		up.alt = Math.max(a.alt, b.alt) + 1;
		up.targetHdg = norm(up.hdg + 70);
		this.say('boss', 'b_breach', { a: a.call, b: b.call, call: up.call, alt: up.targetAlt * 1000 });
		if (this.ev.incidents >= this.maxIncidents) this.over = true;
	}

	private remove(p: Plane) {
		this.planes = this.planes.filter((q) => q !== p);
	}
}
