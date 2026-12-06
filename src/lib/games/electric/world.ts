// La maison du client, en coupe isométrique (Three.js) : on voit dedans comme dans une maison de poupée.
// Style « simulateur » : low-poly, couleurs naturelles, une lumière de fin de journée pour que les lampes comptent.
import * as THREE from 'three';
import type { House, Device } from './engine.ts';

export type Pick = { kind: 'device'; id: string } | { kind: 'panel' } | null;

const C = {
	bg: 0xf3d9b8,
	ground: 0x93c26a,
	floorWood: 0xd9b48a,
	floorTile: 0xdfe6ea,
	floorGarage: 0xb9bcc2,
	floorRug: 0x7aa6c9,
	wall: 0xf5efe6,
	wallTop: 0xd8cfc2,
	wallBath: 0xcfe7ee,
	wood: 0x9b6b43,
	white: 0xf7f7f5,
	steel: 0x9aa3ad,
	dark: 0x2b2f36,
	sofa: 0xe2725b,
	bed: 0x6f8fd8,
	sheet: 0xf4f1ea,
	fridge: 0xe8ecef,
	panel: 0xd9dde2,
	glow: 0xffe14d,
	warm: 0xffd59a,
	burn: 0x2a201a,
	water: 0x6cc4ff
};

/** room centres, for the labels */
export const ROOMS: Record<string, { x: number; z: number }> = {
	kitchen: { x: -6, z: -4 },
	bath: { x: 3, z: -4 },
	garage: { x: 9, z: -4 },
	living: { x: -5, z: 4 },
	bedroom: { x: 7, z: 4 }
};
export const PANEL = { x: 9, y: 2.1, z: -7.75 };

type Std = THREE.MeshStandardMaterial;
interface DevObj {
	group: THREE.Group;
	plate?: THREE.Mesh<THREE.BoxGeometry, Std>;
	bulb?: THREE.Mesh<THREE.SphereGeometry, Std>;
	light?: THREE.PointLight;
	burn?: THREE.Mesh;
	water?: THREE.Mesh;
	ring: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
}

export class World {
	renderer: THREE.WebGLRenderer;
	scene = new THREE.Scene();
	cam: THREE.OrthographicCamera;
	private ray = new THREE.Raycaster();
	private devs = new Map<string, DevObj>();
	private panelGroup = new THREE.Group();
	private panelHit: THREE.Mesh;
	private panelRing: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
	private panelLeds: THREE.Mesh<THREE.BoxGeometry, Std>[] = [];
	private sparks: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
	private sparkVel: Float32Array;
	private sparkAge = 99;
	private lastSpark = -1;
	private hemi: THREE.HemisphereLight;
	private size = 15;

	constructor(private canvas: HTMLCanvasElement) {
		this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
		this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
		this.scene.background = new THREE.Color(C.bg);
		this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
		this.cam.position.set(34, 34, 34);
		this.cam.lookAt(0, 0.5, 0);

		this.hemi = new THREE.HemisphereLight(0xfff4e6, 0x8a7a66, 1.1);
		this.scene.add(this.hemi);
		const sun = new THREE.DirectionalLight(0xffd2a1, 1.6);
		sun.position.set(22, 30, 8);
		sun.castShadow = true;
		sun.shadow.mapSize.set(2048, 2048);
		Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22 });
		this.scene.add(sun);

		this.build();
		this.buildPanel();
		this.panelHit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3, 1.2), new THREE.MeshBasicMaterial({ visible: false }));
		this.panelHit.position.set(PANEL.x, PANEL.y, PANEL.z + 0.4);
		this.scene.add(this.panelHit);
		this.panelRing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.7, 0.1), new THREE.MeshBasicMaterial({ color: C.glow, transparent: true, opacity: 0 }));
		this.panelRing.position.set(PANEL.x, PANEL.y, PANEL.z - 0.02);
		this.scene.add(this.panelRing);

		// sparks: a small burst of points, reused
		const n = 40;
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
		this.sparkVel = new Float32Array(n * 3);
		this.sparks = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffd23f, size: 0.22, transparent: true, opacity: 0 }));
		this.scene.add(this.sparks);
		this.resize();
	}

	private mat(color: number, rough = 0.85) {
		return new THREE.MeshStandardMaterial({ color, roughness: rough });
	}

	private box(w: number, h: number, d: number, color: number | Std, x: number, y: number, z: number, cast = true, parent: THREE.Object3D = this.scene) {
		const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'number' ? this.mat(color) : color);
		m.position.set(x, y, z);
		m.castShadow = cast;
		m.receiveShadow = true;
		parent.add(m);
		return m;
	}

	private cyl(rt: number, rb: number, h: number, color: number, x: number, y: number, z: number, seg = 12) {
		const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), this.mat(color));
		m.position.set(x, y, z);
		m.castShadow = true;
		this.scene.add(m);
		return m;
	}

	private build() {
		const b = this.box.bind(this);
		// garden and slab
		b(40, 1, 32, C.ground, 0, -0.6, 0, false);
		b(25, 0.3, 17, C.wallTop, 0, -0.1, 0, false);
		// floors
		b(12, 0.12, 8, C.floorTile, -6, 0.06, -4, false); // kitchen
		b(6, 0.12, 8, C.floorTile, 3, 0.06, -4, false); // bath
		b(6, 0.12, 8, C.floorGarage, 9, 0.06, -4, false); // garage
		b(14, 0.12, 8, C.floorWood, -5, 0.06, 4, false); // living
		b(10, 0.12, 8, C.floorWood, 7, 0.06, 4, false); // bedroom
		for (let x = -11.5; x < 12; x += 1) b(0.04, 0.125, 8, 0xc9a277, x, 0.065, 4, false); // planks
		for (let x = -11; x < 6; x += 1) b(0.03, 0.125, 8, 0xc7d0d6, x, 0.065, -4, false); // tile joints
		b(6, 0.14, 4, C.floorRug, -5, 0.08, 4.5, false);

		// back walls (tall) and the left wall: the camera looks in from the open corner
		const H = 3.8;
		b(24.4, H, 0.3, C.wall, 0, H / 2, -8.15);
		b(0.3, H, 16.4, C.wall, -12.15, H / 2, 0);
		b(24.4, 0.12, 0.34, C.wallTop, 0, H, -8.15, false);
		b(0.34, 0.12, 16.4, C.wallTop, -12.15, H, 0, false);
		b(6, 1.6, 0.05, C.wallBath, 3, 0.9, -7.98, false); // bath tiles
		// low cut partitions: the house is drawn "sliced" so you see every room
		const P = 1.3;
		b(24, P, 0.2, C.wall, 0, P / 2, 0); // kitchen/bath/garage | living/bedroom
		b(0.2, P, 8, C.wall, 0, P / 2, -4); // kitchen | bath
		b(0.2, P, 8, C.wall, 6, P / 2, -4); // bath | garage
		b(0.2, P, 8, C.wall, 2, P / 2, 4); // living | bedroom
		b(0.2, 0.5, 16, C.wallTop, 12.1, 0.25, 0); // front edge
		b(24, 0.5, 0.2, C.wallTop, 0, 0.25, 8.1);
		// door gaps drawn as darker sills
		for (const [x, z, w, d] of [[-3, 0, 1.6, 0.24], [4, 0, 1.6, 0.24], [2, 6, 0.24, 1.6]] as const) b(w, P + 0.02, d, C.floorWood, x, P / 2, z, false);
		// windows on the back wall
		for (const x of [-9.5, -6.5]) {
			b(2, 1.2, 0.08, 0x9fd3f0, x, 2.6, -7.98, false);
			b(2.2, 0.12, 0.2, C.white, x, 1.95, -7.95, false);
		}
		b(0.08, 1.2, 2, 0x9fd3f0, -11.98, 2.4, 3, false);

		// ---------- kitchen ----------
		b(10, 1, 1.2, C.wood, -6.5, 0.5, -7.3);
		b(10.2, 0.12, 1.3, 0x3d4148, -6.5, 1.04, -7.3);
		b(1.4, 2.6, 1.3, C.fridge, -11.1, 1.3, -7.2);
		b(1.4, 0.06, 1.32, 0xc9ced3, -11.1, 1.7, -7.18, false);
		b(0.8, 0.5, 0.5, 0xd8d0c8, -4.2, 1.35, -7.4); // toaster, next to k2
		b(0.12, 0.06, 0.32, C.dark, -4.35, 1.62, -7.4, false);
		b(0.12, 0.06, 0.32, C.dark, -4.05, 1.62, -7.4, false);
		b(1.6, 0.05, 1, 0x2b2f36, -8.5, 1.12, -7.3, false); // hob
		b(3, 0.08, 1.6, C.wood, -6, 1.6, -3.5); // table
		for (const [x, z] of [[-7.3, -4.1], [-4.7, -4.1], [-7.3, -2.9], [-4.7, -2.9]]) b(0.12, 1.56, 0.12, C.wood, x, 0.8, z);
		for (const x of [-7, -5]) b(0.8, 0.9, 0.8, 0xe2725b, x, 0.45, -2.2);

		// ---------- bath ----------
		b(2.2, 0.3, 2.2, C.white, 4.7, 0.2, -6.8); // shower tray
		b(0.06, 2.4, 2.2, 0xbfe4f2, 3.6, 1.4, -6.8, false); // glass
		this.cyl(0.05, 0.05, 2.6, C.steel, 5.5, 1.5, -7.7, 6);
		b(1.3, 0.25, 0.8, C.white, 1.6, 1.05, -7.5); // sink
		b(0.4, 0.9, 0.4, C.white, 1.6, 0.5, -7.5);
		b(1, 1.2, 0.08, 0xcfe7ee, 1.6, 2.2, -7.95, false); // mirror
		b(0.9, 0.7, 1.2, C.white, 1.2, 0.35, -2.6); // toilet

		// ---------- garage (the van's parked, the panel's here) ----------
		b(4.6, 2.2, 2.4, C.white, 9, 1.35, -3.6);
		b(1.6, 1.2, 2.42, 0x5fa8d3, 10.6, 1.9, -3.6, false);
		b(4.62, 0.4, 2.42, 0x3e7cb1, 9, 1.1, -3.6, false);
		for (const [x, z] of [[7.6, -2.4], [10.4, -2.4], [7.6, -4.8], [10.4, -4.8]]) {
			const w = this.cyl(0.42, 0.42, 0.3, C.dark, x, 0.42, z, 14);
			w.rotation.x = Math.PI / 2;
		}
		b(2.2, 1.4, 0.6, 0xc65d3b, 7.2, 0.7, -7.5); // toolbox
		b(1.8, 0.05, 0.4, C.steel, 11, 1.8, -7.8, false);

		// ---------- living ----------
		b(4.6, 0.8, 1.6, C.sofa, -5, 0.5, 7);
		b(4.6, 1, 0.5, C.sofa, -5, 1, 7.6);
		b(0.5, 0.9, 1.6, C.sofa, -7.4, 0.7, 7);
		b(0.5, 0.9, 1.6, C.sofa, -2.6, 0.7, 7);
		b(2.4, 0.4, 1.2, C.wood, -5, 0.3, 4.6); // coffee table
		b(0.9, 0.7, 4, C.wood, -11.4, 0.4, 3); // TV stand, near l1
		b(0.12, 1.4, 2.6, C.dark, -11.3, 1.55, 3);
		b(0.04, 1.2, 2.4, 0x3a4a5a, -11.22, 1.55, 3, false);
		// plant
		this.cyl(0.35, 0.28, 0.6, 0xc65d3b, -11, 0.3, 7.2);
		const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), this.mat(0x5e8f3a));
		leaf.position.set(-11, 1.2, 7.2);
		leaf.castShadow = true;
		this.scene.add(leaf);

		// ---------- bedroom ----------
		b(3.4, 0.6, 4.6, C.wood, 9.8, 0.4, 5.4);
		b(3.2, 0.3, 4.2, C.sheet, 9.8, 0.85, 5.6);
		b(3.2, 0.32, 2.6, C.bed, 9.8, 0.9, 6.4);
		b(1.2, 0.3, 0.8, C.white, 9.1, 1.05, 3.6);
		b(1.2, 0.3, 0.8, C.white, 10.5, 1.05, 3.6);
		b(3.4, 1.4, 0.2, C.wood, 9.8, 0.9, 3);
		b(1, 0.9, 1, C.wood, 7.6, 0.45, 3.3); // nightstand by the lamp
		b(1.8, 2.6, 0.9, C.white, 3.2, 1.3, 7.4); // wardrobe
		b(0.04, 2.4, 0.04, C.dark, 3.2, 1.3, 6.94, false);
	}

	private buildPanel() {
		const g = this.panelGroup;
		g.position.set(PANEL.x, PANEL.y, PANEL.z);
		this.scene.add(g);
		this.box(1.8, 2.4, 0.3, C.panel, 0, 0, 0.1, true, g);
		this.box(1.9, 0.12, 0.34, 0xb9bec5, 0, 1.2, 0.1, false, g);
		// 2 rows of breakers: main + 2 RCDs, then the 4 circuits
		const row = (y: number, n: number) => {
			for (let i = 0; i < n; i++) {
				const x = -0.6 + (1.2 / Math.max(1, n - 1)) * i;
				this.box(0.26, 0.5, 0.12, 0xf5f5f5, x, y, 0.3, false, g);
				const led = this.box(0.14, 0.14, 0.04, this.mat(0x1f9d55, 0.4), x, y + 0.14, 0.37, false, g) as THREE.Mesh<THREE.BoxGeometry, Std>;
				this.panelLeds.push(led);
			}
		};
		row(0.5, 3);
		row(-0.4, 4);
		// the supply cable going up
		this.box(0.12, 1.4, 0.12, 0x6b6f76, 0.5, 1.9, 0.1, false, g);
	}

	private makeDevice(d: Device) {
		const group = new THREE.Group();
		group.position.set(d.x, d.y, d.z);
		this.scene.add(group);
		const ring = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: C.glow, transparent: true, opacity: 0, depthWrite: false }));
		const o: DevObj = { group, ring };
		if (d.kind === 'socket') {
			// faces the room: back wall → +z, left wall → +x
			if (d.wall === 'x') group.rotation.y = Math.PI / 2;
			group.scale.setScalar(1.45);
			const plate = this.box(0.62, 0.62, 0.1, this.mat(C.white, 0.5), 0, 0, 0.05, false, group) as THREE.Mesh<THREE.BoxGeometry, Std>;
			for (const x of [-0.12, 0.12]) {
				const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 8), this.mat(C.dark));
				hole.rotation.x = Math.PI / 2;
				hole.position.set(x, 0, 0.11);
				group.add(hole);
			}
			this.box(0.08, 0.06, 0.04, C.steel, 0, 0.17, 0.11, false, group); // earth pin
			const burn = new THREE.Mesh(new THREE.CircleGeometry(0.5, 14), new THREE.MeshBasicMaterial({ color: C.burn, transparent: true, opacity: 0.75, depthWrite: false }));
			burn.position.set(0, 0.25, 0.012);
			burn.scale.set(1, 1.4, 1);
			burn.visible = false;
			group.add(burn);
			const water = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.04), new THREE.MeshStandardMaterial({ color: C.water, transparent: true, opacity: 0.7, roughness: 0.1 }));
			water.position.set(0.05, 0.55, 0.06);
			water.visible = false;
			group.add(water);
			ring.scale.set(0.95, 0.95, 0.06);
			ring.position.z = 0.02;
			group.add(ring);
			Object.assign(o, { plate, burn, water });
		} else {
			// a standing lamp: pole, shade, bulb (it lights the room when it works)
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, d.y, 6), this.mat(C.dark));
			pole.position.y = -d.y / 2;
			const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.1, 14), this.mat(C.dark));
			foot.position.y = -d.y + 0.1;
			const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.65, 0.7, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xf6e7c8, side: THREE.DoubleSide, roughness: 0.9 }));
			shade.position.y = 0.15;
			const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: C.warm, emissiveIntensity: 1 }));
			const light = new THREE.PointLight(C.warm, 0, 9, 1.6);
			light.position.y = -0.3;
			for (const m of [pole, foot, shade]) {
				m.castShadow = true;
				group.add(m);
			}
			group.add(bulb, light);
			ring.scale.set(1.5, 1.4, 1.5);
			ring.position.y = 0.1;
			ring.geometry = new THREE.BoxGeometry(1, 1, 1);
			group.add(ring);
			Object.assign(o, { bulb, light });
		}
		this.devs.set(d.id, o);
		return o;
	}

	resize() {
		const w = this.canvas.clientWidth || 1;
		const h = this.canvas.clientHeight || 1;
		this.renderer.setSize(w, h, false);
		const aspect = w / h;
		// leave room for the toolbar and the tip at the bottom
		const s = aspect > 1.4 ? this.size : Math.max(aspect < 0.8 ? 11 : this.size, (aspect < 0.8 ? 14.5 : this.size * 1.4) / aspect);
		Object.assign(this.cam, { left: -s * aspect, right: s * aspect, top: s * 0.92, bottom: -s * 1.08 });
		this.cam.updateProjectionMatrix();
	}

	sync(house: House, focus: string | undefined, hover: Pick, t: number) {
		const anyLight = house.devices.some((d) => d.kind === 'lamp' && house.works(d));
		// no power at all: the house gets dimmer
		this.hemi.intensity = anyLight ? 1.1 : 0.85;
		for (const d of house.devices) {
			const o = this.devs.get(d.id) ?? this.makeDevice(d);
			const hot = focus === d.id;
			const hov = hover?.kind === 'device' && hover.id === d.id;
			o.ring.material.opacity = hot ? 0.45 + Math.sin(t * 6) * 0.2 : hov ? 0.35 : 0;
			if (d.kind === 'lamp') {
				const on = house.works(d);
				const dead = d.fault === 'bulb';
				o.bulb!.material.emissiveIntensity = on ? 1.4 : 0;
				o.bulb!.material.color.setHex(dead ? 0x6b6f76 : 0xfff6d8);
				o.light!.intensity = on ? 18 : 0;
			} else {
				// opened with the screwdriver: the plate comes off the wall
				o.plate!.position.z = d.open ? 0.5 : 0.05;
				o.plate!.rotation.x = d.open ? -0.5 : 0;
				o.burn!.visible = d.fault === 'short' && (d.found || house.job?.retried === true);
				o.water!.visible = d.fault === 'humidity';
				if (o.water!.visible) o.water!.scale.y = 0.85 + Math.sin(t * 3) * 0.15;
			}
		}
		// panel: LEDs green when on, red when it tripped, grey when off
		const sw = [
			{ on: house.main, tripped: false },
			{ on: house.diff300, tripped: false },
			{ on: house.diff30, tripped: !house.diff30 && house.job?.fault === 'humidity' },
			...house.circuits
		];
		sw.forEach((s, i) => this.panelLeds[i]?.material.color.setHex(s.on ? 0x1f9d55 : s.tripped ? 0xe0243f : 0x7d838c));
		const panelHot = focus === 'panel';
		this.panelRing.material.opacity = panelHot ? 0.5 + Math.sin(t * 6) * 0.25 : hover?.kind === 'panel' ? 0.35 : 0;

		// sparks
		if (house.sparks && house.sparks.t !== this.lastSpark) {
			this.lastSpark = house.sparks.t;
			const d = house.device(house.sparks.device);
			this.burst(d.x + (d.wall === 'x' ? 0.3 : 0), d.y, d.z + (d.wall === 'z' ? 0.3 : 0));
		}
		this.stepSparks();
		this.renderer.render(this.scene, this.cam);
	}

	private burst(x: number, y: number, z: number) {
		const pos = this.sparks.geometry.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < pos.count; i++) {
			pos.setXYZ(i, x, y, z);
			this.sparkVel[i * 3] = (Math.random() - 0.3) * 0.18;
			this.sparkVel[i * 3 + 1] = Math.random() * 0.2;
			this.sparkVel[i * 3 + 2] = (Math.random() - 0.3) * 0.18;
		}
		pos.needsUpdate = true;
		this.sparkAge = 0;
	}

	private stepSparks() {
		if (this.sparkAge > 40) {
			this.sparks.material.opacity = 0;
			return;
		}
		this.sparkAge++;
		const pos = this.sparks.geometry.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < pos.count; i++) {
			this.sparkVel[i * 3 + 1] -= 0.012;
			pos.setXYZ(i, pos.getX(i) + this.sparkVel[i * 3], pos.getY(i) + this.sparkVel[i * 3 + 1], pos.getZ(i) + this.sparkVel[i * 3 + 2]);
		}
		pos.needsUpdate = true;
		this.sparks.material.opacity = 1 - this.sparkAge / 40;
	}

	pick(clientX: number, clientY: number): Pick {
		const r = this.canvas.getBoundingClientRect();
		const px = clientX - r.left;
		const py = clientY - r.top;
		// devices in screen space: small things are hard to hit with a ray
		let best: { id: string; d: number } | null = null;
		for (const [id, o] of this.devs) {
			const sp = this.project(o.group.position.x, o.group.position.y, o.group.position.z);
			const d = Math.hypot(sp.x - px, sp.y - py);
			if (d < 30 && (!best || d < best.d)) best = { id, d };
		}
		if (best) return { kind: 'device', id: best.id };
		const ndc = new THREE.Vector2((px / r.width) * 2 - 1, -(py / r.height) * 2 + 1);
		this.ray.setFromCamera(ndc, this.cam);
		if (this.ray.intersectObject(this.panelHit, false).length) return { kind: 'panel' };
		return null;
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
