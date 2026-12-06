// Mivo City : la ville des métiers, en 3D isométrique (même style que les jeux).
// Chaque bâtiment est un métier. Ça vit : voitures, nuages, avions, grue, fumée, les Mivo qui se baladent.
import * as THREE from 'three';
import { stickers, STICKER_VIEWBOX } from '#lib/stickers.ts';

export interface Spot {
	id: string;
	/** where the building stands */
	x: number;
	z: number;
	/** height of the label above it */
	top: number;
}

export const SPOTS: Spot[] = [
	{ id: 'airport', x: 10, z: 0, top: 13 },
	{ id: 'hospital', x: 10, z: -24, top: 9 },
	{ id: 'bakery', x: -12, z: -24, top: 7 },
	{ id: 'studio', x: -34, z: -24, top: 7 },
	{ id: 'site', x: 34, z: 0, top: 15 },
	{ id: 'school', x: 34, z: -22, top: 7.5 },
	{ id: 'workshop', x: -12, z: 0, top: 7.5 },
	{ id: 'office', x: -34, z: 0, top: 17.5 }
];

const ROADS_Z = [-12, 11];
const ROADS_X = [-23, -1, 22];
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

type Mover = { obj: THREE.Object3D; update: (t: number, dt: number) => void };

export class City {
	renderer: THREE.WebGLRenderer;
	scene = new THREE.Scene();
	cam: THREE.OrthographicCamera;
	protected ray = new THREE.Raycaster();
	protected buildings = new Map<string, THREE.Group>();
	protected movers: Mover[] = [];
	protected hovered: string | null = null;
	protected t = 0;
	protected zoom = 1.12; // starts a little closer, settles on load
	protected zoomTarget = 1;
	protected focus = new THREE.Vector3(-34, 0, -6);
	protected baseFocus = new THREE.Vector3(-34, 0, -6);
	protected size = 36;
	open = new Set<string>();
	/** the Mivo strolling in town, so a walking player can meet them */
	strollers: { id: string; spr: THREE.Sprite }[] = [];

	constructor(protected canvas: HTMLCanvasElement) {
		this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
		this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
		this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 600);
		this.scene.add(new THREE.HemisphereLight(0xffffff, 0x88aa77, 1.25));
		const sun = new THREE.DirectionalLight(0xfff4e0, 2.3);
		sun.position.set(30, 44, 14);
		sun.castShadow = true;
		sun.shadow.mapSize.set(2048, 2048);
		Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62 });
		this.scene.add(sun);
		this.build();
		this.resize();
	}

	// ---------- helpers ----------
	private mat(color: number, rough = 0.85) {
		return new THREE.MeshStandardMaterial({ color, roughness: rough });
	}
	private box(w: number, h: number, d: number, color: number, x: number, y: number, z: number, parent: THREE.Object3D = this.scene, cast = true) {
		const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.mat(color));
		m.position.set(x, y, z);
		m.castShadow = cast;
		m.receiveShadow = true;
		parent.add(m);
		return m;
	}
	private cyl(rt: number, rb: number, h: number, color: number, x: number, y: number, z: number, parent: THREE.Object3D = this.scene, seg = 16) {
		const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), this.mat(color));
		m.position.set(x, y, z);
		m.castShadow = true;
		parent.add(m);
		return m;
	}
	private group(id: string, x: number, z: number) {
		const g = new THREE.Group();
		g.position.set(x, 0, z);
		g.userData.id = id;
		g.userData.lift = 0;
		this.scene.add(g);
		this.buildings.set(id, g);
		return g;
	}

	// ---------- the town ----------
	private build() {
		const b = this.box.bind(this);
		b(100, 2, 76, 0x8dbf5a, 0, -1, 0, this.scene, false);
		b(100.4, 1.8, 76.4, 0x6f9e45, 0, -1.5, 0, this.scene, false);
		for (const z of ROADS_Z) {
			b(100, 0.1, 5, 0x55596a, 0, 0.05, z, this.scene, false);
			b(100, 0.14, 0.7, 0xd9d6cc, 0, 0.07, z - 2.9, this.scene, false);
			b(100, 0.14, 0.7, 0xd9d6cc, 0, 0.07, z + 2.9, this.scene, false);
			for (let x = -48; x < 50; x += 5) b(2, 0.12, 0.28, 0xf2f2f2, x, 0.07, z, this.scene, false);
		}
		for (const x of ROADS_X) {
			b(5, 0.11, 76, 0x55596a, x, 0.055, 0, this.scene, false);
			for (let z = -36; z < 38; z += 5) if (!ROADS_Z.some((rz) => Math.abs(z - rz) < 4)) b(0.28, 0.12, 2, 0xf2f2f2, x, 0.075, z, this.scene, false);
		}

		this.airport();
		this.hospital();
		this.bakery();
		this.studio();
		this.site();
		this.school();
		this.workshop();
		this.office();
		this.houses();
		this.trees();
		this.cars();
		this.clouds();
		this.walkers();
	}

	private airport() {
		const g = this.group('airport', 10, 0);
		g.scale.setScalar(1.2);
		const b = (w: number, h: number, d: number, c: number, x: number, y: number, z: number, cast = true) => this.box(w, h, d, c, x, y, z, g, cast);
		b(17, 0.12, 4, 0x4a4e57, 0, 0.06, -5, false);
		for (let x = -7; x < 8; x += 3) b(1.6, 0.14, 0.28, 0xf4f4f4, x, 0.08, -5, false);
		b(10, 0.1, 6, 0xbfc3c9, -2, 0.05, 2, false);
		b(9, 3.2, 4, 0xe9e5dc, -2, 1.6, 3.5);
		b(9.2, 1.2, 4.2, 0x5fa8d3, -2, 2.1, 3.5, false);
		b(9.6, 0.4, 4.6, 0x8a8f99, -2, 3.4, 3.5);
		this.cyl(0.7, 0.9, 7, 0xededed, 6, 3.5, 2, g);
		this.cyl(1.6, 1.3, 1.6, 0x3e7cb1, 6, 7.8, 2, g, 8);
		this.cyl(1.8, 1.8, 0.3, 0x8a8f99, 6, 8.7, 2, g, 8);
		const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff3d6e, emissive: 0xff3d6e }));
		beacon.position.set(6, 9.2, 2);
		g.add(beacon);
		this.movers.push({ obj: beacon, update: (t) => ((beacon.material as THREE.MeshStandardMaterial).emissiveIntensity = Math.sin(t * 4) > 0.3 ? 1.2 : 0.1) });
		// a plane that keeps taking off and landing
		const plane = this.planeMesh(0xd7263d);
		g.add(plane);
		this.movers.push({
			obj: plane,
			update: (t) => {
				const k = (t % 14) / 14;
				if (k < 0.5) {
					// roll and climb away
					const q = k / 0.5;
					plane.position.set(7 - q * 34, Math.max(0, (q - 0.35) * 30), -5);
					plane.rotation.set(0, Math.PI, -Math.min(0.25, Math.max(0, (q - 0.35) * 1.5)));
				} else {
					// come back in to land
					const q = (k - 0.5) / 0.5;
					plane.position.set(30 - q * 26, Math.max(0, (1 - q) * 14 - 0.5), -5);
					plane.rotation.set(0, Math.PI, Math.max(0, (1 - q) * 0.15));
				}
				plane.visible = plane.position.x < 30;
			}
		});
	}

	private planeMesh(color: number) {
		const p = new THREE.Group();
		const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 3.2, 6, 12), this.mat(0xf7f7f7, 0.6));
		body.rotation.z = Math.PI / 2;
		const wing = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 5), this.mat(color));
		const tail = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 2), this.mat(color));
		tail.position.x = -1.7;
		const fin = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 0.12), this.mat(color));
		fin.position.set(-1.8, 0.55, 0);
		for (const m of [body, wing, tail, fin]) {
			m.castShadow = true;
			p.add(m);
		}
		p.position.y = 0.5;
		return p;
	}

	private hospital() {
		const g = this.group('hospital', 10, -24);
		this.box(14, 7, 9, 0xf4f4f2, 0, 3.5, 0, g);
		for (let i = 0; i < 4; i++) this.box(14.2, 0.55, 9.2, 0x8cc7e8, 0, 1.4 + i * 1.5, 0, g, false);
		this.box(14.4, 0.5, 9.4, 0xcfd5dc, 0, 7.2, 0, g);
		this.box(1, 3, 0.4, 0xe0243f, 0, 5.4, 4.7, g);
		this.box(3, 1, 0.4, 0xe0243f, 0, 5.4, 4.7, g);
		this.box(4, 2.4, 2, 0xf4f4f2, -4, 1.2, 5.4, g);
		// helipad
		this.cyl(2, 2, 0.15, 0x55596a, 3, 7.5, -1, g, 24);
		this.box(0.3, 0.05, 1.6, 0xffffff, 2.5, 7.62, -1, g, false);
		this.box(0.3, 0.05, 1.6, 0xffffff, 3.5, 7.62, -1, g, false);
		this.box(1.3, 0.05, 0.3, 0xffffff, 3, 7.62, -1, g, false);
	}

	private bakery() {
		const g = this.group('bakery', -12, -24);
		this.box(8, 4, 7, 0xf2e3c6, 0, 2, 0, g);
		this.box(8.4, 0.4, 7.4, 0x9c5b3b, 0, 4.2, 0, g);
		const awn = this.box(8, 0.3, 2, 0xe0243f, 0, 3, 4.2, g);
		awn.rotation.x = 0.35;
		for (let i = -3; i <= 3; i += 2) this.box(1, 0.32, 2.02, 0xffffff, i, 3, 4.2, g).rotation.x = 0.35;
		this.box(3, 1.6, 0.2, 0x5fa8d3, -2, 1.5, 3.55, g, false);
		this.box(1.4, 2.4, 0.2, 0x9c5b3b, 2.2, 1.2, 3.55, g, false);
		const chimney = this.box(1.4, 2.4, 1.4, 0x9c5b3b, -2.5, 5.2, -1.5, g);
		// smoke puffs from the oven
		for (let i = 0; i < 4; i++) {
			const puff = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
			g.add(puff);
			this.movers.push({
				obj: puff,
				update: (t) => {
					const k = ((t * 0.35 + i / 4) % 1);
					puff.position.set(chimney.position.x + k * 1.5, chimney.position.y + 1.4 + k * 5, chimney.position.z - k);
					puff.scale.setScalar(0.5 + k * 1.4);
					(puff.material as THREE.MeshStandardMaterial).opacity = 0.75 * (1 - k);
				}
			});
		}
	}

	private studio() {
		const g = this.group('studio', -34, -24);
		this.box(9, 5, 8, 0x3a2f4a, 0, 2.5, 0, g);
		this.box(9.4, 0.4, 8.4, 0xff5fb8, 0, 5.2, 0, g);
		const spk = this.cyl(1.2, 1.2, 0.4, 0x16131f, -2, 2.8, 4.1, g);
		spk.rotation.x = Math.PI / 2;
		const cone = this.cyl(0.5, 0.5, 0.45, 0x8a8f99, -2, 2.8, 4.15, g);
		cone.rotation.x = Math.PI / 2;
		this.movers.push({ obj: cone, update: (t) => cone.scale.setScalar(1 + Math.max(0, Math.sin(t * 9)) * 0.25) });
		this.box(3, 1, 0.2, 0xff5fb8, 2, 4, 4.1, g, false);
	}

	private site() {
		const g = this.group('site', 34, 0);
		this.box(13, 0.15, 13, 0xc8a877, 0, 0.08, 0, g, false);
		this.box(6, 3, 6, 0xbdbdbd, -2, 1.5, 1, g);
		this.box(6.2, 0.4, 6.2, 0x8a8f99, -2, 3.2, 1, g);
		for (let x = -4.5; x <= 0.5; x += 2.5) this.box(0.3, 3, 0.3, 0xf2c94c, x, 4.9, -1.5, g);
		this.cyl(0.25, 0.25, 14, 0xf2c94c, 4, 7, -3, g, 6);
		const jib = new THREE.Group();
		jib.position.set(4, 14, -3);
		g.add(jib);
		this.box(15, 0.5, 0.5, 0xf2c94c, -4.5, 0, 0, jib);
		this.box(3, 1, 1, 0x8a8f99, 3, -0.3, 0, jib);
		this.box(0.12, 4, 0.12, 0x16131f, -9, -2.2, 0, jib);
		this.box(1.4, 0.8, 1.4, 0x3e7cb1, -9, -4.4, 0, jib);
		this.movers.push({ obj: jib, update: (t) => (jib.rotation.y = Math.sin(t * 0.25) * 1.1) });
		// cone barriers
		for (const [x, z] of [[-6, 6], [-3, 6], [0, 6], [5, 5]]) this.cyl(0.05, 0.35, 0.8, 0xff6a2b, x, 0.4, z, g, 8);
	}

	private school() {
		const g = this.group('school', 34, -22);
		this.box(16, 5, 8, 0xf6c66b, 0, 2.5, 0, g);
		this.box(16.4, 0.5, 8.4, 0xc0392b, 0, 5.25, 0, g);
		this.box(3, 2, 0.3, 0xffffff, 0, 3.6, 4.15, g, false);
		for (let x = -6; x <= 6; x += 3) if (x !== 0) this.box(1.6, 1.2, 0.2, 0x5fa8d3, x, 2.6, 4.1, g, false);
		this.cyl(0.08, 0.08, 4, 0xdddddd, 7.5, 7, 3, g, 6);
		const flag = this.box(1.6, 1, 0.05, 0x2b35f0, 8.3, 8.4, 3, g, false);
		this.movers.push({ obj: flag, update: (t) => (flag.rotation.y = Math.sin(t * 3) * 0.25) });
	}

	private workshop() {
		const g = this.group('workshop', -12, 0);
		this.box(10, 3.6, 8, 0xa0522d, 0, 1.8, 0, g);
		const roof = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 10, 3, 1), this.mat(0x6b3a1f));
		roof.rotation.set(0, 0, Math.PI / 2);
		roof.scale.set(1, 1, 0.62);
		roof.position.set(0, 4.8, 0);
		roof.castShadow = true;
		g.add(roof);
		this.box(3, 2.6, 0.2, 0x3a2414, 0, 1.3, 4.05, g, false);
		// planks waiting outside
		for (let i = 0; i < 4; i++) this.box(4, 0.3, 0.8, 0xd9a066, 6.5, 0.2 + i * 0.32, 3 - (i % 2) * 0.2, g);
	}

	private office() {
		const g = this.group('office', -34, 0);
		this.box(8, 16, 8, 0x8fa9c4, 0, 8, 0, g);
		for (let i = 1; i < 16; i += 2) this.box(8.2, 0.5, 8.2, 0xe9eef3, 0, i, 0, g, false);
		this.box(8.4, 0.6, 8.4, 0x55596a, 0, 16.3, 0, g);
		this.cyl(0.08, 0.08, 3, 0xdddddd, 2.5, 18, 2.5, g, 6);
	}

	private houses() {
		const colors = [0xf4d6c6, 0xd6e4f0, 0xf7eac3, 0xe3d9f5];
		for (let i = 0; i < 6; i++) {
			const x = -42 + i * 16;
			this.box(6, 3.5, 6, colors[i % colors.length], x, 1.75, 24);
			const r = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.6, 4), this.mat(0xb5543c));
			r.position.set(x, 4.8, 24);
			r.rotation.y = Math.PI / 4;
			r.castShadow = true;
			this.scene.add(r);
			this.box(1.2, 1.8, 0.2, 0x7a4a2a, x, 0.9, 27.05, this.scene, false);
		}
	}

	private trees() {
		let s = 5;
		const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
		const blocked = (x: number, z: number) =>
			ROADS_Z.some((rz) => Math.abs(z - rz) < 4.6) ||
			ROADS_X.some((rx) => Math.abs(x - rx) < 4) ||
			SPOTS.some((sp) => Math.abs(x - sp.x) < 10 && Math.abs(z - sp.z) < 7.5) ||
			Math.abs(z - 24) < 5;
		for (let i = 0; i < 140; i++) {
			const x = -48 + rnd() * 96;
			const z = -36 + rnd() * 72;
			if (blocked(x, z)) continue;
			const h = 1.2 + rnd() * 1.4;
			this.cyl(0.15, 0.2, 0.8, 0x7a5a3a, x, 0.4, z, this.scene, 6);
			const c = new THREE.Mesh(new THREE.ConeGeometry(h * 0.55, h * 1.6, 7), this.mat(rnd() > 0.5 ? 0x7fb14d : 0x5e8f3a));
			c.position.set(x, 0.8 + h * 0.8, z);
			c.castShadow = true;
			this.scene.add(c);
			const sway = rnd() * 6;
			this.movers.push({ obj: c, update: (t) => (c.rotation.z = Math.sin(t * 1.3 + sway) * 0.03) });
		}
	}

	private cars() {
		const colors = [0xffe14d, 0x2b35f0, 0xff5fb8, 0xff6a2b, 0x19c7b4, 0xffffff];
		colors.forEach((c, i) => {
			const car = new THREE.Group();
			this.box(2.6, 1, 1.4, c, 0, 0.7, 0, car);
			this.box(1.4, 0.7, 1.2, 0xeaf6ff, -0.2, 1.5, 0, car);
			for (const [x, z] of [[-0.8, 0.7], [0.8, 0.7], [-0.8, -0.7], [0.8, -0.7]]) {
				const w = this.cyl(0.3, 0.3, 0.2, 0x16131f, x, 0.3, z, car, 10);
				w.rotation.x = Math.PI / 2;
			}
			this.scene.add(car);
			const horizontal = i % 2 === 0;
			const lane = horizontal ? ROADS_Z[i % 2 === 0 ? (i / 2) % 2 : 0] : ROADS_X[i % 3];
			const dir = i % 3 === 0 ? 1 : -1;
			const speed = 6 + (i % 3) * 1.5;
			const offset = i * 17;
			this.movers.push({
				obj: car,
				update: (t) => {
					const d = (((offset + t * speed) % 100) + 100) % 100 - 50;
					if (horizontal) {
						car.position.set(d * dir, 0, lane + (dir > 0 ? 1.2 : -1.2));
						car.rotation.y = dir > 0 ? 0 : Math.PI;
					} else {
						const zz = (d / 50) * 37;
						car.position.set(lane + (dir > 0 ? -1.2 : 1.2), 0, zz * dir);
						car.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
					}
				}
			});
		});
	}

	private clouds() {
		const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.92 });
		for (let i = 0; i < 3; i++) {
			const c = new THREE.Group();
			c.scale.set(1.3, 0.55, 1);
			for (let k = 0; k < 4; k++) {
				const puff = new THREE.Mesh(new THREE.SphereGeometry(1.6 + (k % 2) * 0.7, 12, 10), mat);
				puff.position.set(k * 1.8 - 2.7, (k % 2) * 0.5, (k % 3) * 0.6);
				puff.castShadow = true;
				c.add(puff);
			}
			const y = 13 + i * 1.2;
			const z = -30 + i * 14;
			const speed = 1.2 + i * 0.25;
			this.scene.add(c);
			this.movers.push({ obj: c, update: (t) => c.position.set(((i * 30 + t * speed) % 140) - 70, y, z) });
		}
	}

	private walkers() {
		const ids = ['volt', 'lumi', 'pixa', 'zeno', 'mello', 'kobo', 'nova', 'tavi', 'brik', 'zaza', 'mivo-contento-ninguno'];
		ids.forEach((id, i) => {
			const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${STICKER_VIEWBOX}" width="448" height="428">${stickers[id]}</svg>`;
			const tex = new THREE.TextureLoader().load(URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })));
			tex.colorSpace = THREE.SRGBColorSpace;
			const big = id.startsWith('mivo');
			const s = big ? 6 : 4.4;
			const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
			spr.scale.set(s, (s * 214) / 224, 1);
			this.scene.add(spr);
			this.strollers.push({ id: id.split('-')[0], spr });
			// each one strolls along a sidewalk, back and forth
			const onZ = i % 2 === 0;
			const road = onZ ? ROADS_Z[i % 2 === 0 ? (i / 2) % 2 : 0] : ROADS_X[i % 3];
			const side = i % 4 < 2 ? 3.6 : -3.6;
			const span = 14 + (i % 3) * 6;
			const start = -40 + ((i * 23) % 80);
			const speed = 1.4 + (i % 4) * 0.3;
			this.movers.push({
				obj: spr,
				update: (t) => {
					const k = (Math.sin(t * speed * 0.18 + i) + 1) / 2;
					const along = start + k * span;
					const hop = Math.abs(Math.sin(t * speed * 3 + i)) * 0.35;
					if (onZ) spr.position.set(along, s * 0.45 + hop, road + side);
					else spr.position.set(road + side, s * 0.45 + hop, Math.max(-34, Math.min(34, along * 0.8)));
				}
			});
		});
	}

	// ---------- runtime ----------
	resize() {
		const w = this.canvas.clientWidth || 1;
		const h = this.canvas.clientHeight || 1;
		this.renderer.setSize(w, h, false);
		this.fit(w / h);
	}

	/** frame the whole town in a part of the screen: on the right on wide screens (the sky keeps the headline), at the bottom on phones */
	protected fit(aspect: number) {
		const wide = aspect > 1.2;
		const [tx0, tx1, ty0, ty1] = wide ? [-0.1, 1.22, -1.12, 0.74] : [-1.15, 1.15, -1.1, 0.05];
		this.zoom = this.zoomTarget = 1;
		this.focus.set(0, 0, 0);
		this.size = 40;
		this.applyCam(aspect);
		// what must be on screen: every building (with its label) and the houses; the island's corners may be cut
		const corners = SPOTS.flatMap((sp) => [
			new THREE.Vector3(sp.x - 7, 0, sp.z + 6).project(this.cam),
			new THREE.Vector3(sp.x + 7, 0, sp.z - 6).project(this.cam),
			new THREE.Vector3(sp.x, sp.top + 3, sp.z).project(this.cam)
		]);
		corners.push(new THREE.Vector3(-42, 0, 28).project(this.cam), new THREE.Vector3(38, 0, 28).project(this.cam));
		const xs = corners.map((c) => c.x);
		const ys = corners.map((c) => c.y);
		const [bx0, bx1, by0, by1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
		const k = Math.max((bx1 - bx0) / (tx1 - tx0), (by1 - by0) / (ty1 - ty0));
		this.size *= k;
		// shift the camera sideways/up so the town's box lands on the target box
		const cx = ((bx0 + bx1) / 2) / k - (tx0 + tx1) / 2;
		const cy = ((by0 + by1) / 2) / k - (ty0 + ty1) / 2;
		const right = new THREE.Vector3().setFromMatrixColumn(this.cam.matrixWorld, 0);
		const up = new THREE.Vector3().setFromMatrixColumn(this.cam.matrixWorld, 1);
		this.focus.addScaledVector(right, cx * this.size * aspect).addScaledVector(up, cy * this.size);
		this.baseFocus.copy(this.focus);
		this.zoom = 1.12;
		this.applyCam(aspect);
	}

	protected applyCam(aspect = (this.canvas.clientWidth || 1) / (this.canvas.clientHeight || 1)) {
		const s = this.size / this.zoom;
		Object.assign(this.cam, { left: -s * aspect, right: s * aspect, top: s, bottom: -s });
		this.cam.position.set(this.focus.x + 46, this.focus.y + 40, this.focus.z + 46);
		this.cam.lookAt(this.focus);
		this.cam.updateProjectionMatrix();
		this.cam.updateMatrixWorld();
	}

	/** fly towards a building before leaving the page */
	diveInto(id: string) {
		const sp = SPOTS.find((s) => s.id === id);
		if (!sp) return;
		this.zoomTarget = 2.6;
		this.baseFocus.set(sp.x, 0, sp.z);
	}

	frame(dt: number, reduced: boolean) {
		this.t += reduced ? 0 : dt;
		for (const m of this.movers) m.update(this.t, dt);
		// buildings rise a little when hovered
		for (const [id, g] of this.buildings) {
			const want = id === this.hovered ? (this.open.has(id) ? 0.9 : 0.4) : 0;
			g.userData.lift += (want - g.userData.lift) * Math.min(1, dt * 12);
			g.position.y = g.userData.lift;
			if (id === 'airport') g.scale.setScalar(1.2 + g.userData.lift * 0.04);
		}
		const k = Math.min(1, dt * 3);
		this.zoom += (this.zoomTarget - this.zoom) * k;
		this.focus.lerp(this.baseFocus, k);
		this.applyCam();
		this.renderer.render(this.scene, this.cam);
	}

	hover(clientX: number, clientY: number): string | null {
		const r = this.canvas.getBoundingClientRect();
		const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
		this.ray.setFromCamera(ndc, this.cam);
		const hits = this.ray.intersectObjects([...this.buildings.values()], true);
		let id: string | null = null;
		for (const h of hits) {
			let o: THREE.Object3D | null = h.object;
			while (o && !o.userData.id) o = o.parent;
			if (o) {
				id = o.userData.id as string;
				break;
			}
		}
		this.hovered = id;
		return id;
	}

	clearHover() {
		this.hovered = null;
	}

	project(x: number, y: number, z: number) {
		const v = new THREE.Vector3(x, y, z).project(this.cam);
		const r = this.canvas.getBoundingClientRect();
		return { x: ((v.x + 1) / 2) * r.width, y: ((1 - v.y) / 2) * r.height };
	}

	labelPos(id: string) {
		const sp = SPOTS.find((s) => s.id === id)!;
		const g = this.buildings.get(id);
		return this.project(sp.x, sp.top + (g?.userData.lift ?? 0), sp.z);
	}

	dispose() {
		this.renderer.dispose();
	}
}

export { ease };
