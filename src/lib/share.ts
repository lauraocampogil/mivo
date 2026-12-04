// Carte « Story » 1080×1920 du Mivo, pour Instagram / TikTok / WhatsApp.
import { creatureSvg } from '#lib/creature.ts';
import type { MivoType } from '#lib/data/types.ts';

interface CardText {
	kicker: string; // « Je suis »
	title: string; // l'archétype
	jobsLabel: string;
	jobs: string[];
	hook: string; // « Et toi, t'es quel Mivo ? »
}

const W = 1080;
const H = 1920;

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = reject;
		img.src = src;
	});
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
	const words = text.split(' ');
	const lines: string[] = [];
	let line = '';
	for (const w of words) {
		const test = line ? `${line} ${w}` : w;
		if (ctx.measureText(test).width > maxWidth && line) {
			lines.push(line);
			line = w;
		} else line = test;
	}
	if (line) lines.push(line);
	return lines;
}

export async function makeCard(type: MivoType, text: CardText): Promise<Blob> {
	const root = getComputedStyle(document.documentElement);
	const display = root.getPropertyValue('--font-display').trim() || 'sans-serif';
	const sans = root.getPropertyValue('--font-sans').trim() || 'sans-serif';
	await document.fonts.ready;

	const canvas = document.createElement('canvas');
	canvas.width = W;
	canvas.height = H;
	const ctx = canvas.getContext('2d')!;

	ctx.fillStyle = type.color;
	ctx.fillRect(0, 0, W, H);
	// soft light circle behind the creature
	ctx.fillStyle = 'rgba(255,255,255,0.9)';
	ctx.beginPath();
	ctx.arc(W / 2, 760, 400, 0, Math.PI * 2);
	ctx.fill();

	const svg = new Blob([creatureSvg(type)], { type: 'image/svg+xml' });
	const url = URL.createObjectURL(svg);
	try {
		const img = await loadImage(url);
		ctx.drawImage(img, W / 2 - 330, 430, 660, 660);
	} finally {
		URL.revokeObjectURL(url);
	}

	ctx.fillStyle = '#16131F';
	ctx.textAlign = 'center';
	ctx.font = `600 52px ${sans}`;
	ctx.fillText(text.kicker, W / 2, 210);
	ctx.font = `200px ${display}`;
	ctx.fillText(type.name, W / 2, 390);

	ctx.font = `600 54px ${sans}`;
	let y = 1210;
	for (const line of wrap(ctx, text.title, 900)) {
		ctx.fillText(line, W / 2, y);
		y += 66;
	}

	y += 50;
	ctx.font = `500 40px ${sans}`;
	ctx.fillText(text.jobsLabel, W / 2, y);
	y += 74;
	ctx.font = `700 46px ${sans}`;
	for (const job of text.jobs.slice(0, 3)) {
		const w = Math.min(ctx.measureText(job).width + 80, 960);
		ctx.fillStyle = 'rgba(255,255,255,0.9)';
		ctx.beginPath();
		ctx.roundRect(W / 2 - w / 2, y - 52, w, 76, 38);
		ctx.fill();
		ctx.fillStyle = '#16131F';
		ctx.fillText(job, W / 2, y);
		y += 96;
	}

	ctx.fillStyle = '#16131F';
	ctx.beginPath();
	ctx.roundRect(90, H - 230, W - 180, 130, 65);
	ctx.fill();
	ctx.fillStyle = '#fff';
	ctx.font = `700 46px ${sans}`;
	ctx.fillText(text.hook, W / 2, H - 150);

	return await new Promise<Blob>((resolve, reject) =>
		canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png')
	);
}

/** Share through the phone's share sheet when possible, otherwise download the image. */
export async function shareCard(blob: Blob, filename: string, shareText: string): Promise<'shared' | 'downloaded' | 'failed'> {
	const file = new File([blob], filename, { type: 'image/png' });
	try {
		if (navigator.canShare?.({ files: [file] })) {
			await navigator.share({ files: [file], text: shareText });
			return 'shared';
		}
	} catch (e) {
		if ((e as DOMException)?.name === 'AbortError') return 'failed';
	}
	try {
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = filename;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 2000);
		return 'downloaded';
	} catch {
		return 'failed';
	}
}
