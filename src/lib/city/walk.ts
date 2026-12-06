// Mivo City, à pied : tu te balades avec ton Mivo, tu croises les autres, et tu entres dans un bâtiment par sa porte.
import * as THREE from 'three';
import { City, SPOTS } from './world.ts';
import { stickers, STICKER_VIEWBOX } from '#lib/stickers.ts';

/** front doors (on the street side) */
export const DOORS: Record<string, { x: number; z: number }> = {
	airport: { x: 7.6, z: 8 },
	hospital: { x: 6, z: -18.6 },
	bakery: { x: -10, z: -19.4 },
	studio: { x: -36, z: -19 },
	site: { x: 30, z: 7.4 },
	school: { x: 34, z: -17.2 },
	workshop: { x: -12, z: 5.2 },
	office: { x: -34, z: 5.2 }
};

/** what you can't walk through: [centre x, centre z, half width, half depth] */
const SOLID: [number, number, number, number][] = [
	[8, 4, 6.2, 3.2], // terminal
	[17.2, 2.4, 1.3, 1.3], // tower
	[10, -24, 7.3, 4.8],
	[-12, -24, 4.3, 3.8],
	[-34, -24, 4.8, 4.3],
	[32, 1, 3.3, 3.3],
	[34, -22, 8.3, 4.3],
	[-12, 0, 5.3, 4.3],
	[-34, 0, 4.3, 4.3],
	...Array.from({ length: 6 }, (_, i) => [-42 + i * 16, 24, 3.3, 3.3] as [number, number, number, number])
];
const BOUNDS = { x: 48, z: 36 };

export class WalkCity extends City {
	player: THREE.Sprite;
	private shadow: THREE.Mesh;
	private target: THREE.Vector3 | null = null;
	private keys = new Set<string>();
	private facing = 1;
	private walkT = 0;
	private marker: THREE.Mesh;
	private ring: THREE.Mesh;
	private doorMats = new Map<string, THREE.Mesh>();
	pos = new THREE.Vector3(3, 0, 16);
	moving = false;
	/** the player's own zoom (wheel, pinch, buttons) */
	userZoom = 1;

	constructor(canvas: HTMLCanvasElement, mivoId: string) {
		super(canvas);
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${STICKER_VIEWBOX}" width="448" height="428">${stickers[mivoId] ?? stickers['mivo-contento-ninguno']}</svg>`;
		const tex = new THREE.TextureLoader().load(URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })));
		tex.colorSpace = THREE.SRGBColorSpace;
		this.player = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: true }));
		this.player.scale.set(4.6, (4.6 * 214) / 224, 1);
		this.player.renderOrder = 2;
		this.scene.add(this.player);
		this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
		this.shadow.rotation.x = -Math.PI / 2;
		this.scene.add(this.shadow);
		// you are the one with the yellow ring; your twin doesn't stroll around
		const me = mivoId.split('-')[0];
		for (const w of this.strollers) if (w.id === me) w.spr.visible = false;
		this.strollers = this.strollers.filter((w) => w.id !== me);
		this.ring = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.55, 32), new THREE.MeshBasicMaterial({ color: 0xffe14d, depthWrite: false }));
		this.ring.rotation.x = -Math.PI / 2;
		this.scene.add(this.ring);
		this.marker = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.9, 24), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true }));
		this.marker.rotation.x = -Math.PI / 2;
		this.marker.visible = false;
		this.scene.add(this.marker);
		// a glowing mat at each door
		for (const [id, d] of Object.entries(DOORS)) {
			const mat = new THREE.Mesh(new THREE.CircleGeometry(1.5, 28), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: 0.5, depthWrite: false }));
			mat.rotation.x = -Math.PI / 2;
			mat.position.set(d.x, 0.16, d.z);
			this.scene.add(mat);
			this.doorMats.set(id, mat);
		}
		this.resize();
	}

	resize() {
		// called once by the town before the walker is set up
		if (!this.pos) return super.resize();
		const w = this.canvas.clientWidth || 1;
		const h = this.canvas.clientHeight || 1;
		this.renderer.setSize(w, h, false);
		this.size = w / h > 1 ? 17 : 22;
		this.zoom = this.zoomTarget = this.userZoom;
		this.focus.copy(this.pos);
		this.applyCam(w / h);
	}

	zoomBy(f: number) {
		this.userZoom = Math.min(2.4, Math.max(0.45, this.userZoom * f));
		this.zoomTarget = this.userZoom;
	}

	setKey(code: string, down: boolean) {
		const k = { ArrowUp: 'up', KeyW: 'up', KeyZ: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', KeyQ: 'left', ArrowRight: 'right', KeyD: 'right' }[code];
		if (!k) return false;
		if (down) this.keys.add(k);
		else this.keys.delete(k);
		if (down) this.target = null;
		return true;
	}

	/** click on the ground: walk there */
	goTo(clientX: number, clientY: number) {
		const r = this.canvas.getBoundingClientRect();
		const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
		this.ray.setFromCamera(ndc, this.cam);
		const p = new THREE.Vector3();
		if (this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) {
			this.target = p.setY(0);
			this.marker.visible = true;
			this.marker.position.set(p.x, 0.18, p.z);
		}
	}

	walkToDoor(id: string) {
		const d = DOORS[id];
		if (!d) return;
		this.target = new THREE.Vector3(d.x, 0, d.z);
		this.marker.visible = true;
		this.marker.position.set(d.x, 0.18, d.z);
	}

	private blocked(x: number, z: number) {
		if (Math.abs(x) > BOUNDS.x || Math.abs(z) > BOUNDS.z) return true;
		return SOLID.some(([cx, cz, hw, hd]) => Math.abs(x - cx) < hw + 0.6 && Math.abs(z - cz) < hd + 0.6);
	}

	/** the door you're standing at, if any */
	nearDoor(): string | null {
		for (const [id, d] of Object.entries(DOORS)) if (Math.hypot(this.pos.x - d.x, this.pos.z - d.z) < 2.4) return id;
		return null;
	}

	/** a Mivo close enough to chat */
	nearWalker(): { id: string; spr: THREE.Sprite } | null {
		let best: { id: string; spr: THREE.Sprite; d: number } | null = null;
		for (const w of this.strollers) {
			const d = Math.hypot(w.spr.position.x - this.pos.x, w.spr.position.z - this.pos.z);
			if (d < 5 && (!best || d < best.d)) best = { ...w, d };
		}
		return best;
	}

	frame(dt: number, reduced: boolean) {
		// keys move along the screen: up goes towards the back of the town
		const v = new THREE.Vector3();
		if (this.keys.has('up')) v.add(new THREE.Vector3(-1, 0, -1));
		if (this.keys.has('down')) v.add(new THREE.Vector3(1, 0, 1));
		if (this.keys.has('left')) v.add(new THREE.Vector3(-1, 0, 1));
		if (this.keys.has('right')) v.add(new THREE.Vector3(1, 0, -1));
		if (!v.lengthSq() && this.target) {
			v.subVectors(this.target, this.pos).setY(0);
			if (v.length() < 0.3) {
				this.target = null;
				this.marker.visible = false;
				v.set(0, 0, 0);
			}
		}
		this.moving = v.lengthSq() > 0;
		if (this.moving) {
			v.normalize().multiplyScalar(9 * dt);
			// slide along walls
			if (!this.blocked(this.pos.x + v.x, this.pos.z)) this.pos.x += v.x;
			if (!this.blocked(this.pos.x, this.pos.z + v.z)) this.pos.z += v.z;
			const screenX = v.x - v.z;
			if (Math.abs(screenX) > 0.01) this.facing = screenX > 0 ? 1 : -1;
			this.walkT += dt * 10;
		}
		const hop = this.moving && !reduced ? Math.abs(Math.sin(this.walkT)) * 0.5 : 0;
		const s = 4.6;
		this.player.position.set(this.pos.x, s * 0.45 + hop, this.pos.z);
		this.player.scale.set(s * this.facing, ((s * 214) / 224) * (1 - hop * 0.05), 1);
		this.shadow.position.set(this.pos.x, 0.17, this.pos.z + 0.3);
		this.shadow.scale.setScalar(1 - hop * 0.3);
		this.ring.position.set(this.pos.x, 0.18, this.pos.z + 0.3);
		if (this.marker.visible) this.marker.scale.setScalar(1 + Math.sin(this.t * 6) * 0.15);
		const near = this.nearDoor();
		for (const [id, m] of this.doorMats) {
			const mm = m.material as THREE.MeshBasicMaterial;
			mm.color.setHex(this.open.has(id) ? 0x34d17a : 0xffe14d);
			mm.opacity = id === near ? 0.9 : 0.35 + Math.sin(this.t * 3 + SPOTS.findIndex((sp) => sp.id === id)) * 0.12;
		}
		// the building you're at rises a little; the camera follows, softly
		this.hovered = near;
		this.baseFocus.copy(this.pos);
		super.frame(dt, reduced);
	}
}
