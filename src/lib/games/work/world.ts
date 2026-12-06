// Le lieu de travail en coupe isométrique (Three.js), le même style pour tous les métiers.
import * as THREE from 'three';
import type { JobDef, Builder } from './types.ts';
import type { Shift } from './engine.ts';

const SKIN = [0xf1c27d, 0x8d5524, 0xe0ac69, 0xc68642, 0xffdbac, 0x5c3a21];
const SHIRT = [0xe2725b, 0x3e7cb1, 0x34a36b, 0xb565d9, 0xf2c94c, 0x19c7b4];

export class WorkWorld {
	renderer: THREE.WebGLRenderer;
	scene = new THREE.Scene();
	cam: THREE.OrthographicCamera;
	private rings = new Map<string, THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>>();
	private people: THREE.Group[] = [];
	private flash: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>;
	private lastPulse = -1;
	private flashT = 99;
	private size: number;
	private center: THREE.Vector3;

	constructor(
		private canvas: HTMLCanvasElement,
		private job: JobDef
	) {
		this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
		this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
		this.scene.background = new THREE.Color(job.bg);
		const { w, d } = job.floor;
		this.size = Math.max(w, d) * 0.62;
		this.center = new THREE.Vector3(0, 0.6, 0);
		this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
		this.cam.position.set(34, 32, 34);
		this.cam.lookAt(this.center);
		this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a66, 1.25));
		const sun = new THREE.DirectionalLight(0xfff0dc, 1.9);
		sun.position.set(18, 30, 10);
		sun.castShadow = true;
		sun.shadow.mapSize.set(2048, 2048);
		Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 });
		this.scene.add(sun);

		this.room();
		job.build(this.builder());
		for (const s of job.stations) {
			const ring = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.35, 32), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: 0, depthWrite: false }));
			ring.rotation.x = -Math.PI / 2;
			ring.position.set(s.x, 0.14, s.z);
			this.scene.add(ring);
			this.rings.set(s.id, ring);
		}
		if (job.people !== 'none') job.spots.forEach((sp, i) => this.people.push(this.person(sp.x, sp.z, i)));
		this.flash = new THREE.Mesh(new THREE.CircleGeometry(1.6, 28), new THREE.MeshBasicMaterial({ color: 0x34d17a, transparent: true, opacity: 0, depthWrite: false }));
		this.flash.rotation.x = -Math.PI / 2;
		this.scene.add(this.flash);
		this.resize();
	}

	private mesh(geo: THREE.BufferGeometry, color: number, x: number, y: number, z: number, cast = true) {
		const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.82 }));
		m.position.set(x, y, z);
		m.castShadow = cast;
		m.receiveShadow = true;
		this.scene.add(m);
		return m;
	}

	private builder(): Builder {
		return {
			box: (w, h, d, c, x, y, z, cast = true) => void this.mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, cast),
			cyl: (rt, rb, h, c, x, y, z, seg = 14) => void this.mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z),
			ball: (r, c, x, y, z) => void this.mesh(new THREE.SphereGeometry(r, 14, 10), c, x, y, z),
			cone: (r, h, c, x, y, z) => void this.mesh(new THREE.ConeGeometry(r, h, 10), c, x, y, z),
			glow: (w, h, d, c, x, y, z) => {
				const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.8 }));
				m.position.set(x, y, z);
				this.scene.add(m);
			},
			person: (x, z, i, y = 0) => {
				const g = this.person(x, z, i + 2);
				g.position.y = y;
				g.visible = true;
			}
		};
	}

	private room() {
		const { w, d, color, wall } = this.job.floor;
		const b = this.builder();
		b.box(w + 16, 1, d + 14, 0x93c26a, 0, -0.6, 0, false);
		b.box(w + 0.8, 0.3, d + 0.8, 0xd8cfc2, 0, -0.1, 0, false);
		b.box(w, 0.12, d, color, 0, 0.06, 0, false);
		const H = 3.8;
		b.box(w + 0.4, H, 0.3, wall, 0, H / 2, -d / 2 - 0.15);
		b.box(0.3, H, d + 0.4, wall, -w / 2 - 0.15, H / 2, 0);
		b.box(w + 0.44, 0.12, 0.34, 0xd8cfc2, 0, H, -d / 2 - 0.15, false);
		b.box(0.34, 0.12, d + 0.44, 0xd8cfc2, -w / 2 - 0.15, H, 0, false);
		b.box(0.2, 0.5, d, 0xd8cfc2, w / 2 + 0.1, 0.25, 0, false);
		b.box(w, 0.5, 0.2, 0xd8cfc2, 0, 0.25, d / 2 + 0.1, false);
	}

	private person(x: number, z: number, i: number) {
		const g = new THREE.Group();
		const mat = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
		const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.9, 4, 10), mat(SHIRT[i % SHIRT.length]));
		body.position.y = 0.95;
		const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), mat(SKIN[(i * 3 + 1) % SKIN.length]));
		head.position.y = 2.05;
		const hair = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat([0x2b1d14, 0x6b4423, 0x111111, 0xd9a441][i % 4]));
		hair.position.y = 2.12;
		for (const m of [body, head, hair]) {
			m.castShadow = true;
			g.add(m);
		}
		g.position.set(x, 0, z);
		g.visible = false;
		this.scene.add(g);
		return g;
	}

	resize() {
		const w = this.canvas.clientWidth || 1;
		const h = this.canvas.clientHeight || 1;
		this.renderer.setSize(w, h, false);
		const aspect = w / h;
		const s = aspect > 1.4 ? this.size : Math.max(aspect < 0.8 ? this.size * 0.75 : this.size, (aspect < 0.8 ? this.size * 0.86 : this.size * 1.4) / aspect);
		// a little more room at the bottom for the tip and at the left for the tickets
		Object.assign(this.cam, { left: -s * aspect * (aspect > 1.2 ? 0.92 : 1), right: s * aspect * (aspect > 1.2 ? 1.08 : 1), top: s * 0.92, bottom: -s * 1.1 });
		this.cam.updateProjectionMatrix();
	}

	sync(shift: Shift, focus: string | undefined, hover: string | null, t: number) {
		for (const [id, ring] of this.rings) {
			ring.material.opacity = id === focus ? 0.55 + Math.sin(t * 6) * 0.3 : id === hover ? 0.4 : 0;
		}
		const present = new Set(shift.orders.map((o) => o.who));
		this.people.forEach((p, i) => {
			p.visible = present.has(i);
			if (p.visible) p.position.y = Math.abs(Math.sin(t * 2 + i)) * 0.06;
		});
		if (shift.pulse && shift.pulse.t !== this.lastPulse) {
			this.lastPulse = shift.pulse.t;
			const s = this.job.stations.find((x) => x.id === shift.pulse!.station);
			if (s) {
				this.flash.position.set(s.x, 0.16, s.z);
				this.flash.material.color.setHex(shift.pulse.good ? 0x34d17a : 0xff3d4f);
				this.flashT = 0;
			}
		}
		this.flashT += 1;
		this.flash.material.opacity = Math.max(0, 0.6 - this.flashT / 40);
		this.flash.scale.setScalar(1 + this.flashT / 30);
		this.renderer.render(this.scene, this.cam);
	}

	/** nearest station label to a click, in screen space */
	pick(clientX: number, clientY: number): string | null {
		const r = this.canvas.getBoundingClientRect();
		let best: { id: string; d: number } | null = null;
		for (const s of this.job.stations) {
			for (const y of [s.y, 0.2]) {
				const p = this.project(s.x, y, s.z);
				const d = Math.hypot(p.x - (clientX - r.left), p.y - (clientY - r.top));
				if (d < 46 && (!best || d < best.d)) best = { id: s.id, d };
			}
		}
		return best?.id ?? null;
	}

	project(x: number, y: number, z: number) {
		const v = new THREE.Vector3(x, y, z).project(this.cam);
		const r = this.canvas.getBoundingClientRect();
		return { x: ((v.x + 1) / 2) * r.width, y: ((1 - v.y) / 2) * r.height };
	}

	dispose() {
		this.renderer.dispose();
	}
}
