// Dessin des 10 Mivo en SVG (une seule source pour l'écran et l'image à partager).
import type { MivoType } from '#lib/data/types.ts';

const INK = '#16131F';

function body(t: MivoType): string {
	const c = t.color;
	const legs = `<rect x="74" y="160" width="18" height="30" rx="9" fill="${c}"/><rect x="108" y="160" width="18" height="30" rx="9" fill="${c}"/>`;
	switch (t.shape) {
		case 'round':
			return `${legs}<rect x="22" y="104" width="40" height="18" rx="9" transform="rotate(-25 42 113)" fill="${c}"/><rect x="138" y="104" width="40" height="18" rx="9" transform="rotate(25 158 113)" fill="${c}"/><circle cx="100" cy="100" r="66" fill="${c}"/>`;
		case 'pill':
			return `${legs}<rect x="52" y="22" width="96" height="152" rx="48" fill="${c}"/><rect x="34" y="104" width="30" height="16" rx="8" fill="${c}"/><rect x="136" y="104" width="30" height="16" rx="8" fill="${c}"/>`;
		case 'cloud':
			return `${legs}<circle cx="70" cy="74" r="30" fill="${c}"/><circle cx="100" cy="58" r="34" fill="${c}"/><circle cx="132" cy="74" r="30" fill="${c}"/><rect x="40" y="70" width="120" height="104" rx="40" fill="${c}"/>`;
		case 'flower': {
			const petals = Array.from({ length: 6 }, (_, i) => {
				const a = (i * Math.PI) / 3 - Math.PI / 2;
				return `<circle cx="${(100 + Math.cos(a) * 52).toFixed(1)}" cy="${(98 + Math.sin(a) * 52).toFixed(1)}" r="34" fill="${c}"/>`;
			}).join('');
			return `${petals}<circle cx="100" cy="98" r="54" fill="${c}"/>`;
		}
		case 'box':
			return `${legs}<path d="M48 64 L60 22 L88 52 Z" fill="${c}"/><path d="M152 64 L140 22 L112 52 Z" fill="${c}"/><rect x="40" y="44" width="120" height="130" rx="34" fill="${c}"/>`;
		case 'spiky': {
			const spikes = Array.from({ length: 9 }, (_, i) => {
				const a = (i * 2 * Math.PI) / 9 - Math.PI / 2;
				const x = (r: number, d = 0) => (100 + Math.cos(a + d) * r).toFixed(1);
				const y = (r: number, d = 0) => (100 + Math.sin(a + d) * r).toFixed(1);
				return `<path d="M${x(56, -0.28)} ${y(56, -0.28)} L${x(88)} ${y(88)} L${x(56, 0.28)} ${y(56, 0.28)} Z" fill="${c}"/>`;
			}).join('');
			return `${legs}${spikes}<circle cx="100" cy="100" r="62" fill="${c}"/>`;
		}
	}
}

function face(t: MivoType): string {
	const y = t.shape === 'pill' ? 80 : t.shape === 'cloud' ? 104 : 96;
	const mouth = `<path d="M90 ${y + 26} Q100 ${y + 34} 110 ${y + 26}" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
	switch (t.eyes) {
		case 'big':
			return `<circle cx="82" cy="${y}" r="13" fill="#fff"/><circle cx="118" cy="${y}" r="13" fill="#fff"/><circle cx="85" cy="${y + 2}" r="6.5" fill="${INK}"/><circle cx="121" cy="${y + 2}" r="6.5" fill="${INK}"/>${mouth}`;
		case 'dots':
			return `<circle cx="86" cy="${y}" r="5.5" fill="${INK}"/><circle cx="114" cy="${y}" r="5.5" fill="${INK}"/><path d="M78 ${y - 14} L92 ${y - 10}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M122 ${y - 14} L108 ${y - 10}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>${mouth}`;
		case 'sleepy':
			return `<path d="M74 ${y} Q84 ${y + 8} 94 ${y}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M106 ${y} Q116 ${y + 8} 126 ${y}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M94 ${y + 26} Q101 ${y + 30} 108 ${y + 24}" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
		case 'shades':
			return `<path d="M66 ${y - 10} H134 V${y - 2} Q134 ${y + 12} 120 ${y + 12} Q106 ${y + 12} 104 ${y} H96 Q94 ${y + 12} 80 ${y + 12} Q66 ${y + 12} 66 ${y - 2} Z" fill="${INK}"/><path d="M74 ${y - 6} L82 ${y - 6}" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M88 ${y + 24} Q102 ${y + 34} 114 ${y + 22}" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
		case 'glasses':
			return `<circle cx="82" cy="${y}" r="15" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="118" cy="${y}" r="15" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M97 ${y} H103" stroke="${INK}" stroke-width="4"/><circle cx="84" cy="${y + 2}" r="5" fill="${INK}"/><circle cx="120" cy="${y + 2}" r="5" fill="${INK}"/>${mouth}`;
	}
}

/** Full SVG markup for a Mivo type (viewBox 200×200). */
export function creatureSvg(t: MivoType, label = t.name): string {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${label}">${body(t)}${face(t)}</svg>`;
}
