// L'aéroport en 3D isométrique (Three.js), style « simulateur » : couleurs naturelles, low-poly.
import * as THREE from 'three';
import { RUNWAY, GATES, GATE_Z, LANE_Z, EXIT_X, ENTRY_X, type Airport, type Plane } from './engine.ts';

export type Pick = { kind: 'plane'; id: number } | { kind: 'runway' } | { kind: 'gate'; g: number } | null;

const C = {
	sky: 0x9fd3f0,
	grass: 0x8dbf5a,
	grass2: 0x7fb14d,
	dirt: 0x6f9e45,
	tarmac: 0x4a4e57,
	line: 0xf4f4f4,
	apron: 0xbfc3c9,
	terminal: 0xe9e5dc,
	glass: 0x5fa8d3,
	tower: 0xededed,
	cab: 0x3e7cb1,
	roof: 0x8a8f99,
	free: 0x34d17a,
	busy: 0xff3d4f,
	sun: 0xffe14d
};

export class World {
	renderer: THREE.WebGLRenderer;
	scene = new THREE.Scene();
	cam: THREE.OrthographicCamera;
	private ray = new THREE.Raycaster();
	private planeObjs = new Map<number, THREE.Group>();
	private runwayGlow: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
	private runwayHit: THREE.Mesh;
	private gatePads: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>[] = [];
	private ring: THREE.Mesh;
	private beacon: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
	private size = 28;

	constructor(private canvas: HTMLCanvasElement) {
		this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
		this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
		this.scene.background = new THREE.Color(C.sky);
		this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 500);
		this.cam.position.set(40, 38, 40);
		this.cam.position.set(44, 38, 36);
		this.cam.lookAt(4, 0, -4);

		this.scene.add(new THREE.HemisphereLight(0xffffff, 0x88aa77, 1.25));
		const sun = new THREE.DirectionalLight(0xffffff, 2.2);
		sun.position.set(25, 40, 12);
		sun.castShadow = true;
		sun.shadow.mapSize.set(2048, 2048);
		Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48 });
		this.scene.add(sun);

		this.build();
		this.runwayGlow = new THREE.Mesh(new THREE.BoxGeometry(RUNWAY.x2 - RUNWAY.x1 + 0.6, 0.05, RUNWAY.w + 0.8), new THREE.MeshBasicMaterial({ color: C.free, transparent: true, opacity: 0.35 }));
		this.runwayGlow.position.set((RUNWAY.x1 + RUNWAY.x2) / 2, 0.17, RUNWAY.z);
		this.scene.add(this.runwayGlow);
		this.runwayHit = new THREE.Mesh(new THREE.BoxGeometry(RUNWAY.x2 - RUNWAY.x1 + 4, 1, RUNWAY.w + 4), new THREE.MeshBasicMaterial({ visible: false }));
		this.runwayHit.position.set((RUNWAY.x1 + RUNWAY.x2) / 2, 0.2, RUNWAY.z);
		this.scene.add(this.runwayHit);
		GATES.forEach((gx) => {
			const pad = new THREE.Mesh(new THREE.BoxGeometry(7, 0.06, 7), new THREE.MeshBasicMaterial({ color: C.free, transparent: true, opacity: 0 }));
			pad.position.set(gx, 0.14, GATE_Z);
			this.scene.add(pad);
			this.gatePads.push(pad);
		});
		this.ring = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.24, 8, 40), new THREE.MeshBasicMaterial({ color: C.sun }));
		this.ring.rotation.x = -Math.PI / 2;
		this.ring.visible = false;
		this.scene.add(this.ring);
		this.beacon = this.scene.getObjectByName('beacon') as THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
		this.resize();
	}

	private box(w: number, h: number, d: number, color: number, x: number, y: number, z: number, cast = true) {
		const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
		m.position.set(x, y, z);
		m.castShadow = cast;
		m.receiveShadow = true;
		this.scene.add(m);
		return m;
	}

	private build() {
		const b = this.box.bind(this);
		b(78, 2, 52, C.grass, 0, -1, 2, false);
		b(78.4, 1.6, 52.4, C.dirt, 0, -1.4, 2, false);
		// runway with centre line and numbers' bars
		b(RUNWAY.x2 - RUNWAY.x1, 0.12, RUNWAY.w, C.tarmac, (RUNWAY.x1 + RUNWAY.x2) / 2, 0.06, RUNWAY.z, false);
		for (let x = RUNWAY.x1 + 4; x < RUNWAY.x2 - 2; x += 4) b(2, 0.14, 0.32, C.line, x, 0.08, RUNWAY.z, false);
		for (const x of [RUNWAY.x1 + 0.8, RUNWAY.x2 - 0.8]) for (let k = -1.6; k <= 1.6; k += 0.8) b(1.4, 0.14, 0.3, C.line, x, 0.08, RUNWAY.z + k, false);
		// taxiways
		b(2.6, 0.1, RUNWAY.z - LANE_Z + 1, C.tarmac, EXIT_X, 0.05, (RUNWAY.z + LANE_Z) / 2, false);
		b(2.6, 0.1, RUNWAY.z - LANE_Z + 1, C.tarmac, ENTRY_X, 0.05, (RUNWAY.z + LANE_Z) / 2, false);
		b(ENTRY_X - EXIT_X + 11, 0.1, 2.6, C.tarmac, (ENTRY_X + EXIT_X) / 2 - 4.2, 0.05, LANE_Z, false);
		b(ENTRY_X - EXIT_X - 4, 0.11, 0.15, 0xf2c94c, (ENTRY_X + EXIT_X) / 2, 0.06, LANE_Z, false);
		// hold-short bars
		b(2.6, 0.13, 0.3, 0xf2c94c, ENTRY_X, 0.07, RUNWAY.z - 3, false);
		// apron and stands
		b(34, 0.1, 10, C.apron, -2, 0.04, GATE_Z, false);
		for (const gx of GATES) {
			b(0.18, 0.12, 6, 0xf2c94c, gx, 0.06, GATE_Z, false);
			b(1.2, 1.3, 3.6, C.terminal, gx, 1.5, GATE_Z - 5.6); // jet bridge
		}
		// terminal
		b(32, 4, 5, C.terminal, -2, 2, -17.5);
		b(32.2, 1.6, 5.2, C.glass, -2, 2.6, -17.5, false);
		b(33, 0.6, 6, C.roof, -2, 4.3, -17.5);
		// control tower
		const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 11, 16), new THREE.MeshStandardMaterial({ color: C.tower }));
		tower.position.set(22, 5.5, -11);
		const cab = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2, 2.4, 8), new THREE.MeshStandardMaterial({ color: C.cab, roughness: 0.3 }));
		cab.position.set(22, 12.2, -11);
		const top = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.5, 8), new THREE.MeshStandardMaterial({ color: C.roof }));
		top.position.set(22, 13.6, -11);
		const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshStandardMaterial({ color: 0xff3d6e, emissive: 0xff3d6e, emissiveIntensity: 0.6 }));
		beacon.position.set(22, 14.4, -11);
		beacon.name = 'beacon';
		for (const m of [tower, cab, top, beacon]) {
			m.castShadow = true;
			this.scene.add(m);
		}
		// hangars
		for (const z of [-15, -6]) {
			b(6, 3, 6, 0xd0d4da, -31, 1.5, z);
			const roof = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 6, 16, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0xa9aeb6 }));
			roof.rotation.set(0, Math.PI / 2, Math.PI / 2);
			roof.position.set(-31, 3, z);
			roof.castShadow = true;
			this.scene.add(roof);
		}
		// trees
		let s = 7;
		const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
		for (let i = 0; i < 60; i++) {
			const x = -37 + r() * 74;
			const z = r() > 0.45 ? 13 + r() * 13 : -22 - r() * 3;
			if (z > 9 && z < 12) continue;
			const h = 1.2 + r() * 1.4;
			const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.8, 6), new THREE.MeshStandardMaterial({ color: 0x7a5a3a }));
			trunk.position.set(x, 0.4, z);
			const cone = new THREE.Mesh(new THREE.ConeGeometry(h * 0.55, h * 1.6, 7), new THREE.MeshStandardMaterial({ color: r() > 0.5 ? C.grass2 : 0x5e8f3a }));
			cone.position.set(x, 0.8 + h * 0.8, z);
			cone.castShadow = true;
			this.scene.add(trunk, cone);
		}
	}

	private makePlane(color: number) {
		const g = new THREE.Group();
		const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 6, 6, 14), new THREE.MeshStandardMaterial({ color: 0xf7f7f7, roughness: 0.6 }));
		body.rotation.z = Math.PI / 2;
		const paint = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
		const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.77, 0.77, 4.4, 14, 1, true), paint);
		stripe.rotation.z = Math.PI / 2;
		stripe.position.x = -0.4;
		const wing = new THREE.Mesh(new THREE.BoxGeometry(2, 0.18, 9.4), paint);
		wing.position.set(0.3, -0.2, 0);
		const tail = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 3.4), paint);
		tail.position.set(-3.3, 0.15, 0);
		const fin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2, 0.2), paint);
		fin.position.set(-3.4, 1.05, 0);
		const engines = [-2.1, 2.1].map((z) => {
			const e = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.4, 12), new THREE.MeshStandardMaterial({ color: 0x8a8f99 }));
			e.rotation.z = Math.PI / 2;
			e.position.set(0.7, -0.62, z);
			return e;
		});
		const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 1), new THREE.MeshStandardMaterial({ color: 0x2b3440, roughness: 0.2 }));
		cockpit.position.set(3.45, 0.38, 0);
		for (const m of [body, stripe, wing, tail, fin, cockpit, ...engines]) {
			m.castShadow = true;
			g.add(m);
		}
		const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.6, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false }));
		shadow.rotation.x = -Math.PI / 2;
		shadow.name = 'shadow';
		this.scene.add(shadow);
		g.userData.shadow = shadow;
		g.scale.setScalar(0.85);
		this.scene.add(g);
		return g;
	}

	resize() {
		const w = this.canvas.clientWidth || 1;
		const h = this.canvas.clientHeight || 1;
		this.renderer.setSize(w, h, false);
		const aspect = w / h;
		// keep the whole airport in view whatever the window shape
		const s = aspect > 1.5 ? this.size : (this.size * 1.5) / aspect;
		Object.assign(this.cam, { left: -s * aspect, right: s * aspect, top: s, bottom: -s });
		this.cam.updateProjectionMatrix();
	}

	sync(game: Airport, selectedId: number | null, t: number) {
		const alive = new Set<number>();
		for (const p of game.planes) {
			alive.add(p.id);
			let g = this.planeObjs.get(p.id);
			if (!g) {
				g = this.makePlane(p.color);
				g.userData.id = p.id;
				this.planeObjs.set(p.id, g);
			}
			g.position.set(p.x, p.y + 0.95 * (p.y < 0.5 ? 1 : 0.8), p.z);
			g.rotation.set(p.bank, p.yaw, 0, 'YXZ');
			const sh = g.userData.shadow as THREE.Mesh;
			sh.position.set(p.x - p.y * 0.3, 0.12, p.z - p.y * 0.08);
			(sh.material as THREE.MeshBasicMaterial).opacity = p.y > 0.5 ? Math.max(0.06, 0.2 - p.y * 0.008) : 0;
		}
		for (const [id, g] of this.planeObjs) {
			if (!alive.has(id)) {
				this.scene.remove(g, g.userData.shadow);
				this.planeObjs.delete(id);
			}
		}
		const sel = game.planes.find((p) => p.id === selectedId);
		// the runway says if it's free; it pulses when it's the thing to click
		const wantRunway = sel && (sel.state === 'holding' || sel.state === 'ready' || sel.state === 'holdShort');
		this.runwayGlow.material.color.setHex(game.runwayFree ? C.free : C.busy);
		this.runwayGlow.material.opacity = wantRunway ? 0.45 + Math.sin(t * 6) * 0.15 : 0.28;
		const wantGate = sel?.state === 'waitGate';
		// only the stand the airport gave this plane lights up
		this.gatePads.forEach((pad, g) => {
			pad.material.color.setHex(C.free);
			pad.material.opacity = wantGate && sel.gate === g ? 0.5 + Math.sin(t * 6) * 0.15 : 0;
		});
		this.ring.visible = !!sel;
		if (sel) this.ring.position.set(sel.x, Math.max(0.2, sel.y + 0.2), sel.z);
		if (this.beacon) this.beacon.material.emissiveIntensity = 0.3 + (Math.sin(t * 4) > 0 ? 0.7 : 0);
		this.renderer.render(this.scene, this.cam);
	}

	pick(clientX: number, clientY: number): Pick {
		const r = this.canvas.getBoundingClientRect();
		const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
		this.ray.setFromCamera(ndc, this.cam);
		// planes first, in screen space: the closest plane drawn near the click
		let best: { id: number; d: number } | null = null;
		for (const [id, g] of this.planeObjs) {
			const sp = this.project(g.position.x, g.position.y, g.position.z);
			const d = Math.hypot(sp.x - (clientX - r.left), sp.y - (clientY - r.top));
			if (d < 34 && (!best || d < best.d)) best = { id, d };
		}
		if (best) return { kind: 'plane', id: best.id };
		const gate = this.ray.intersectObjects(this.gatePads, false)[0];
		if (gate) return { kind: 'gate', g: this.gatePads.indexOf(gate.object as (typeof this.gatePads)[number]) };
		if (this.ray.intersectObject(this.runwayHit, false).length) return { kind: 'runway' };
		return null;
	}

	project(x: number, y: number, z: number) {
		const v = new THREE.Vector3(x, y, z).project(this.cam);
		const r = this.canvas.getBoundingClientRect();
		return { x: ((v.x + 1) / 2) * r.width, y: ((1 - v.y) / 2) * r.height };
	}

	planeScreen(p: Plane) {
		return this.project(p.x, p.y + 2.6, p.z);
	}

	dispose() {
		this.renderer.dispose();
	}
}
