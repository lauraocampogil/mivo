// Les Mivo en SVG, style sticker (une seule source pour l'écran et l'image à partager).
// Dessins : scripts/stickers.py → src/lib/stickers.ts
import type { MivoType } from '#lib/data/types.ts';
import { stickers, stickerColors, STICKER_VIEWBOX } from '#lib/stickers.ts';
import { wearLayers } from '#lib/accessories.ts';

/** small per-character delay so a row of Mivo never blinks in sync */
const delay = (id: string) => ([...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 37) / 10;

export function stickerSvg(id: string, label = 'Mivo', wear: string[] = []): string {
	const who = id.split('-')[0];
	let inner = stickers[id] ?? '';
	if (wear.length) {
		// accessories move with the body: back layers go first inside it, front layers last
		const { back, front } = wearLayers(who, wear);
		const open = '<g class="mv-body">';
		inner = inner.startsWith(open) ? open + back + inner.slice(open.length, -4) + front + '</g>' : back + inner + front;
	}
	return `<svg xmlns="http://www.w3.org/2000/svg" class="mv mv-${who}" style="--d:${delay(id)}s" viewBox="${STICKER_VIEWBOX}" width="224" height="214" role="img" aria-label="${label}">${inner}</svg>`;
}

/** Full SVG markup for a Mivo type. */
export function creatureSvg(t: MivoType, label = t.name): string {
	return stickerSvg(t.id, label);
}

/** a light background tint of a type's colour */
export function tint(hex: string, amount = 0.3): string {
	const n = parseInt(hex.slice(1), 16);
	const mix = (v: number) => Math.round(255 - (255 - v) * amount);
	const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(mix);
	return `rgb(${r} ${g} ${b})`;
}

export const darkOf = (id: string) => stickerColors[id]?.dark ?? '#16131F';
