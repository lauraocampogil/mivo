// Accessoires pour habiller son Mivo. Ils se débloquent avec la meilleure série du Métier du jour
// (une fois débloqués, ils restent). Gratuits, rien à acheter.
// Même style que les stickers : contour épais, ombre décalée, bord blanc.

export type Slot = 'chest' | 'feet' | 'head' | 'back';
export interface Item {
	id: string;
	slot: Slot;
	/** best streak needed */
	days: number;
}

export const ITEMS: Item[] = [
	{ id: 'pin', slot: 'chest', days: 1 },
	{ id: 'skate', slot: 'feet', days: 3 },
	{ id: 'chain', slot: 'chest', days: 5 },
	{ id: 'crown', slot: 'head', days: 7 },
	{ id: 'aura', slot: 'back', days: 14 },
	{ id: 'wings', slot: 'back', days: 30 }
];
export const getItem = (id: string) => ITEMS.find((i) => i.id === id);

const INK = '#16131F';
const W = '#fff';
const SHADOW = 'rgba(22,19,31,.28)';

/** where the head ends, per character: [x, y, tilt] */
const HEAD: Record<string, [number, number, number]> = {
	mivo: [78, 60, -16],
	lumi: [100, 52, -8],
	brik: [100, 30, -6],
	zeno: [100, 38, 8],
	pixa: [100, 44, -10],
	mello: [100, 62, 6],
	tavi: [104, 42, 10],
	zaza: [112, 44, -12],
	volt: [104, 26, 8],
	kobo: [100, 40, -6],
	nova: [100, 60, -8]
};

/** fills drawn with a white sticker edge, a soft offset shadow and an ink outline */
function sticker(paths: [string, string][], transform = '', sw = 4): string {
	const t = transform ? ` transform="${transform}"` : '';
	const edge = paths.map(([d]) => `<path d="${d}" fill="${W}" stroke="${W}" stroke-width="16" stroke-linejoin="round"/>`).join('');
	const shadow = paths.map(([d]) => `<path d="${d}" fill="${SHADOW}"/>`).join('');
	const fill = paths
		.map(([d, f]) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`)
		.join('');
	return `<g${t}>${edge}<g transform="translate(4 5)">${shadow}</g>${fill}</g>`;
}

function spark(x: number, y: number, r: number, delay: number): string {
	const d = `M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`;
	return `<path class="mv-twinkle" style="animation-delay:${delay}s" d="${d}" fill="#FFE14D" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
}

const DRAW: Record<string, (who: string) => { back?: string; front?: string }> = {
	pin: () => ({
		front: sticker(
			[
				['M114 157 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0 Z', '#FFE14D'],
				['M127 146 C133 152 136 157 134 162 C133 166 130 168 127 168 C123 168 120 165 120 161 C120 158 122 156 124 154 C124 157 125 159 127 159 C126 155 126 150 127 146 Z', '#FF6A2B']
			],
			'',
			3
		)
	}),
	skate: () => ({
		front:
			sticker([
				['M50 194 C52 198 56 200 62 200 L138 200 C144 200 148 198 150 194 C151 192 153 192 153 194 C152 202 146 206 138 206 L62 206 C54 206 48 202 47 194 C47 192 49 192 50 194 Z', '#FF3D6E']
			]) +
			sticker([
				['M64 212 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 Z', '#FFE14D'],
				['M124 212 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 Z', '#FFE14D']
			])
	}),
	chain: () => {
		const arc = 'M78 146 Q101 172 124 146';
		return {
			front:
				`<path d="${arc}" fill="none" stroke="${W}" stroke-width="14" stroke-linecap="round"/>` +
				`<path d="${arc}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>` +
				`<path d="${arc}" fill="none" stroke="#FFD23F" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="5 3"/>` +
				sticker([['M101 154 L104 161 L111 161 L105.5 165.5 L107.5 172.5 L101 168 L94.5 172.5 L96.5 165.5 L91 161 L98 161 Z', '#FFD23F']])
		};
	},
	crown: (who) => {
		const [x, y, tilt] = HEAD[who] ?? HEAD.mivo;
		return {
			front: sticker(
				[
					['M-17 0 L-20 -20 L-9 -9 L0 -25 L9 -9 L20 -20 L17 0 Z', '#FFD23F'],
					['M-18 -2 L18 -2 L18 4 Q18 6 16 6 L-16 6 Q-18 6 -18 4 Z', '#FFB000']
				],
				`translate(${x} ${y - 6}) rotate(${tilt})`
			)
		};
	},
	aura: () => ({
		back:
			`<ellipse class="mv-aura" cx="100" cy="122" rx="86" ry="82" fill="none" stroke="#FFE14D" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/>` +
			[
				[22, 92, 9, 0],
				[176, 80, 11, 0.5],
				[30, 170, 7, 1],
				[172, 168, 8, 1.5],
				[150, 24, 7, 0.8],
				[44, 34, 8, 1.2]
			]
				.map(([x, y, r, d]) => spark(x, y, r, d))
				.join('')
	}),
	wings: () => {
		const one =
			sticker([
				[
					'M60 112 C40 82 12 74 6 92 C2 104 10 112 20 114 C8 120 8 136 22 138 C14 148 22 160 36 154 C42 162 56 158 62 146 Z',
					W
				]
			]) +
			`<path d="M54 118 C40 106 26 100 18 102 M52 130 C40 124 28 124 22 128 M54 142 C46 140 38 142 34 146" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
		return {
			back:
				`<g class="mv-wing-L">${one}</g>` +
				`<g class="mv-wing-R"><g transform="translate(200 0) scale(-1 1)">${one}</g></g>`
		};
	}
};

/** the extra layers for a set of worn items: `back` goes behind the body, `front` on top */
export function wearLayers(who: string, wear: string[]): { back: string; front: string } {
	let back = '';
	let front = '';
	for (const id of wear) {
		const layer = DRAW[id]?.(who);
		if (!layer) continue;
		back += layer.back ?? '';
		front += layer.front ?? '';
	}
	return { back, front };
}

/** one item alone, for the wardrobe tiles */
export function itemSvg(id: string, who = 'mivo'): string {
	const { back, front } = wearLayers(who, [id]);
	const box: Record<string, string> = {
		pin: '106 138 42 40',
		skate: '40 186 120 36',
		chain: '70 136 64 44',
		aura: '-4 4 208 210',
		wings: '-4 64 208 108'
	};
	const [x, y] = HEAD[who] ?? HEAD.mivo;
	const view = box[id] ?? `${x - 30} ${y - 40} 60 50`;
	return `<svg viewBox="${view}" width="100%" height="100%" aria-hidden="true" style="overflow:visible">${back}${front}</svg>`;
}
