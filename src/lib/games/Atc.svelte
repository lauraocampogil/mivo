<script lang="ts">
	import { onMount } from 'svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import type { Locale } from '#lib/data/professions.ts';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import { Game, W, H, RUNWAY, ILS, FIXES, threshold, type Plane } from './atc.ts';
	import { radio, text, fill } from './atc-text.ts';

	const locale = getLocale() as Locale;
	const t = text[locale];
	const href = (path: string) => resolve(localizeHref(path) as Path);

	type Line = { id: number; who: 'pilot' | 'boss' | 'info' | 'atc'; text: string };
	let phase = $state<'intro' | 'play' | 'end'>('intro');
	let lines = $state<Line[]>([]);
	let lineId = 0;
	let selectedId = $state<number | null>(null);
	let paused = $state(false);
	let copied = $state(false);
	let mood = $state<Mood>('pensativo');
	// a reactive snapshot of the game, refreshed a few times a second for the side panel
	let hud = $state({ time: 0, score: 0, landed: 0, exited: 0, incidents: 0, over: false, freeze: 0 });
	let tick = $state(0);

	let canvas: HTMLCanvasElement | undefined = $state();
	let game: Game;
	let raf = 0;

	function say(who: Line['who'], key: string, vars: Record<string, string | number> = {}) {
		const msg = who === 'pilot' ? fill(radio[key] ?? key, vars) : fill(t[key] ?? key, vars);
		lines = [...lines.slice(-7), { id: ++lineId, who, text: msg }];
		if (who === 'boss') mood = 'burlon';
		else if (who === 'info') mood = 'contento';
	}

	function start() {
		game = new Game((who, key, vars) => say(who, key, vars));
		lines = [];
		selectedId = null;
		paused = false;
		mood = 'pensativo';
		phase = 'play';
		game.spawn();
		let last = performance.now();
		cancelAnimationFrame(raf);
		const loop = (now: number) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			if (!paused) game.step(dt);
			draw();
			if (Math.floor(now / 200) !== tick) {
				tick = Math.floor(now / 200);
				hud = { time: game.time, score: game.score, ...game.ev, over: game.over, freeze: game.freeze };
				if (selectedId && !game.planes.some((p) => p.id === selectedId)) selectedId = null;
			}
			if (game.over) {
				phase = 'end';
				mood = game.ev.incidents >= game.maxIncidents ? 'pensativo' : 'contento';
				return;
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
	}

	onMount(() => () => cancelAnimationFrame(raf));

	const selected = $derived.by(() => {
		void tick;
		return game?.planes.find((p) => p.id === selectedId) ?? null;
	});

	function toLogical(e: PointerEvent) {
		const r = canvas!.getBoundingClientRect();
		return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
	}

	function onPointer(e: PointerEvent) {
		if (phase !== 'play' || paused || !game) return;
		const { x, y } = toLogical(e);
		const hit = [...game.planes].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
		if (hit && Math.hypot(hit.x - x, hit.y - y) < 26) {
			selectedId = hit.id;
			return;
		}
		const p = game.planes.find((q) => q.id === selectedId);
		if (p) {
			game.heading(p, x, y);
			flash = { x, y, t: performance.now() };
		}
	}

	function onKey(e: KeyboardEvent) {
		if (phase !== 'play' || !game) return;
		const p = game.planes.find((q) => q.id === selectedId);
		if (e.key === ' ') {
			paused = !paused;
			e.preventDefault();
		}
		if (!p) return;
		if (e.key === 'ArrowUp') {
			game.altitude(p, 1);
			e.preventDefault();
		}
		if (e.key === 'ArrowDown') {
			game.altitude(p, -1);
			e.preventDefault();
		}
	}

	let flash: { x: number; y: number; t: number } | null = null;

	// ---------- drawing ----------
	const INK = '#16131F';
	const SUN = '#FFE14D';
	const PINK = '#FF5FB8';

	function draw() {
		const ctx = canvas?.getContext('2d');
		if (!ctx || !game) return;
		const dpr = window.devicePixelRatio || 1;
		if (canvas!.width !== W * dpr) {
			canvas!.width = W * dpr;
			canvas!.height = H * dpr;
		}
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.fillStyle = '#131A8C';
		ctx.fillRect(0, 0, W, H);

		// range rings
		ctx.strokeStyle = 'rgba(255,255,255,.08)';
		ctx.lineWidth = 1;
		for (let r = 100; r < 700; r += 100) {
			ctx.beginPath();
			ctx.arc(RUNWAY.x, RUNWAY.y, r, 0, Math.PI * 2);
			ctx.stroke();
		}

		// approach funnel
		const th = threshold();
		const back = ((RUNWAY.hdg + 180) * Math.PI) / 180;
		const spread = (ILS.halfAngle * Math.PI) / 180;
		ctx.beginPath();
		ctx.moveTo(th.x, th.y);
		ctx.lineTo(th.x + Math.sin(back - spread) * ILS.len, th.y - Math.cos(back - spread) * ILS.len);
		ctx.lineTo(th.x + Math.sin(back + spread) * ILS.len, th.y - Math.cos(back + spread) * ILS.len);
		ctx.closePath();
		ctx.fillStyle = 'rgba(255,225,77,.13)';
		ctx.fill();
		ctx.setLineDash([6, 6]);
		ctx.strokeStyle = 'rgba(255,225,77,.6)';
		ctx.beginPath();
		ctx.moveTo(th.x, th.y);
		ctx.lineTo(th.x + Math.sin(back) * ILS.len, th.y - Math.cos(back) * ILS.len);
		ctx.stroke();
		ctx.setLineDash([]);

		// runway
		ctx.save();
		ctx.translate(RUNWAY.x, RUNWAY.y);
		ctx.rotate((RUNWAY.hdg * Math.PI) / 180);
		ctx.fillStyle = '#fff';
		ctx.strokeStyle = INK;
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.roundRect(-5, -RUNWAY.len / 2, 10, RUNWAY.len, 3);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
		label(ctx, 'BRU · 25R', RUNWAY.x - 34, RUNWAY.y + 44, 'rgba(255,255,255,.6)', 12);

		// exit fixes
		for (const [name, f] of Object.entries(FIXES)) {
			const sel = selected?.exit === name;
			ctx.beginPath();
			ctx.moveTo(f.x, f.y - 9);
			ctx.lineTo(f.x + 9, f.y + 7);
			ctx.lineTo(f.x - 9, f.y + 7);
			ctx.closePath();
			ctx.fillStyle = sel ? PINK : 'rgba(255,255,255,.25)';
			ctx.fill();
			const lx = Math.min(W - 60, Math.max(8, f.x + 12));
			const ly = Math.min(H - 8, Math.max(18, f.y + 4));
			label(ctx, name, lx, ly, sel ? PINK : 'rgba(255,255,255,.7)', 13);
		}

		// heading order flash
		if (flash && performance.now() - flash.t < 600) {
			const k = (performance.now() - flash.t) / 600;
			ctx.strokeStyle = `rgba(255,225,77,${1 - k})`;
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.arc(flash.x, flash.y, 6 + k * 18, 0, Math.PI * 2);
			ctx.stroke();
		}

		for (const p of game.planes) drawPlane(ctx, p);

		if (game.freeze > 0) {
			ctx.fillStyle = 'rgba(255,61,110,.18)';
			ctx.fillRect(0, 0, W, H);
		}
	}

	function label(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, color: string, size = 13, weight = 700) {
		ctx.font = `${weight} ${size}px Onest Variable, system-ui, sans-serif`;
		ctx.fillStyle = color;
		ctx.fillText(s, x, y);
	}

	function drawPlane(ctx: CanvasRenderingContext2D, p: Plane) {
		const sel = p.id === selectedId;
		// trail
		ctx.fillStyle = 'rgba(255,255,255,.35)';
		for (const d of p.trail) {
			ctx.beginPath();
			ctx.arc(d.x, d.y, 1.6, 0, Math.PI * 2);
			ctx.fill();
		}
		// separation ring
		if (p.conflict) {
			ctx.strokeStyle = p.conflict === 2 ? '#FF3D6E' : '#FF8A3D';
			ctx.lineWidth = 2.5;
			ctx.setLineDash(p.conflict === 2 ? [] : [5, 4]);
			ctx.beginPath();
			ctx.arc(p.x, p.y, 23, 0, Math.PI * 2);
			ctx.stroke();
			ctx.setLineDash([]);
		}
		if (sel) {
			ctx.strokeStyle = SUN;
			ctx.lineWidth = 2.5;
			ctx.beginPath();
			ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
			ctx.stroke();
			// where it's heading
			const h = (p.targetHdg * Math.PI) / 180;
			ctx.setLineDash([3, 5]);
			ctx.beginPath();
			ctx.moveTo(p.x, p.y);
			ctx.lineTo(p.x + Math.sin(h) * 70, p.y - Math.cos(h) * 70);
			ctx.stroke();
			ctx.setLineDash([]);
		}
		// the plane: a little sticker chevron
		ctx.save();
		ctx.translate(p.x, p.y);
		ctx.rotate((p.hdg * Math.PI) / 180);
		ctx.scale(1.35, 1.35);
		ctx.beginPath();
		ctx.moveTo(0, -10);
		ctx.lineTo(7, 7);
		ctx.lineTo(0, 3);
		ctx.lineTo(-7, 7);
		ctx.closePath();
		ctx.lineJoin = 'round';
		ctx.lineWidth = 5;
		ctx.strokeStyle = '#fff';
		ctx.stroke();
		ctx.fillStyle = p.kind === 'arr' ? SUN : PINK;
		ctx.lineWidth = 2.2;
		ctx.strokeStyle = INK;
		ctx.fill();
		ctx.stroke();
		ctx.restore();
		// data tag
		const alt = Math.round(p.alt * 10);
		const arrow = Math.abs(p.targetAlt - p.alt) < 0.05 ? '' : p.targetAlt > p.alt ? '↑' : '↓';
		const dest = p.kind === 'arr' ? '25R' : p.exit;
		const tx = p.x + 14 > W - 90 ? p.x - 96 : p.x + 14;
		const ty = p.y - 12 < 20 ? p.y + 30 : p.y - 12;
		ctx.fillStyle = sel ? 'rgba(255,225,77,.95)' : 'rgba(22,19,31,.72)';
		ctx.beginPath();
		ctx.roundRect(tx - 4, ty - 13, 86, 32, 6);
		ctx.fill();
		const c = sel ? INK : '#fff';
		label(ctx, p.call, tx, ty, c, 12);
		label(ctx, `${String(alt).padStart(3, '0')}${arrow} ${dest}`, tx, ty + 14, sel ? INK : p.kind === 'arr' ? SUN : '#FF9AD5', 11, 600);
	}

	// ---------- result ----------
	const rank = $derived(hud.score >= 900 ? t.rank_3 : hud.score >= 600 ? t.rank_2 : hud.score >= 300 ? t.rank_1 : t.rank_0);
	const bossEnded = $derived(hud.incidents >= 3);
	const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

	async function share() {
		const msg = `${fill(t.share_text, { score: hud.score })}\n${location.origin}${href('/jouer/controleur-aerien')}`;
		try {
			if (navigator.share) await navigator.share({ text: msg });
			else {
				await navigator.clipboard.writeText(msg);
				copied = true;
			}
		} catch {
			/* cancelled */
		}
	}
</script>

<svelte:window onkeydown={onKey} />

{#if phase === 'intro'}
	<section class="grid items-center gap-10 py-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:py-10">
		<div class="flex flex-col gap-5">
			<p class="font-semibold opacity-85">{t.kicker}</p>
			<h1 class="text-5xl leading-[1.02] md:text-7xl">{t.title}</h1>
			<p class="max-w-xl text-lg leading-relaxed opacity-90 md:text-xl">{t.intro}</p>
			<button type="button" onclick={start} class="btn-primary self-start rounded-full px-7 py-4 text-lg font-bold">{t.start} →</button>
			<p class="text-sm opacity-75">{t.radio_note}</p>
		</div>
		<ol class="surface grid gap-4 rounded-[28px] p-6 md:p-8">
			{#each [[t.how_1_t, t.how_1_s], [t.how_2_t, t.how_2_s], [t.how_3_t, t.how_3_s], [t.how_4_t, t.how_4_s]] as [h, s], i (h)}
				<li class="flex gap-4">
					<span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sun font-display text-ink-dark">{i + 1}</span>
					<div><b class="text-lg">{h}</b><p class="text-[15px] leading-snug text-muted">{s}</p></div>
				</li>
			{/each}
		</ol>
	</section>
{:else}
	<section class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
		<div class="relative overflow-hidden rounded-[24px] border-4 border-white shadow-[6px_7px_0_rgba(22,19,31,.35)]">
			<canvas bind:this={canvas} onpointerdown={onPointer} class="block aspect-[8/5] w-full cursor-crosshair touch-none select-none" aria-label={t.kicker}></canvas>
			<div class="pointer-events-none absolute left-4 top-3 flex gap-4 text-sm font-bold text-white">
				<span>{t.time} {mmss(Math.max(0, 150 - hud.time))}</span>
				<span>{t.score} {hud.score}</span>
			</div>
			{#if phase === 'end'}
				<div class="absolute inset-0 grid place-items-center bg-[#131A8C]/80 p-6">
					<div class="surface result flex max-w-md flex-col items-center gap-3 rounded-[28px] p-7 text-center">
						<Mivo mood={bossEnded ? 'pensativo' : 'contento'} size={110} />
						<h2 class="text-3xl leading-tight">{bossEnded ? t.end_title_boss : t.end_title_ok}</h2>
						{#if bossEnded}<p class="text-[15px] text-muted">{t.end_boss_s}</p>{/if}
						<p class="font-name! text-5xl">{hud.score}</p>
						<p class="rounded-full bg-sun px-4 py-1 font-bold text-ink-dark">{rank}</p>
						<p class="text-[15px]">{t.landed} {hud.landed} · {t.exited} {hud.exited} · {t.incidents} {hud.incidents}</p>
						<div class="mt-2 flex flex-wrap justify-center gap-3">
							<button type="button" onclick={share} class="btn-primary rounded-full px-5 py-3 font-bold">{t.share}</button>
							<button type="button" onclick={start} class="btn-secondary rounded-full px-5 py-3 font-bold">{t.again}</button>
						</div>
						{#if copied}<p class="text-sm font-semibold" role="status">{t.copied}</p>{/if}
					</div>
				</div>
			{/if}
		</div>

		<aside class="flex flex-col gap-4">
			<div class="surface grid grid-cols-3 gap-2 rounded-[22px] p-4 text-center">
				<div><p class="font-name! text-3xl">{hud.landed}</p><p class="text-xs font-semibold text-muted">{t.landed}</p></div>
				<div><p class="font-name! text-3xl">{hud.exited}</p><p class="text-xs font-semibold text-muted">{t.exited}</p></div>
				<div><p class="font-name! text-3xl {hud.incidents ? 'text-[#FF3D6E]' : ''}">{hud.incidents}/3</p><p class="text-xs font-semibold text-muted">{t.incidents}</p></div>
			</div>

			<div class="surface flex flex-col gap-3 rounded-[22px] p-4">
				{#if selected}
					<p class="font-bold">{fill(t.selected, { call: selected.call })}</p>
					<p class="text-sm text-muted">{selected.onIls ? t.ils : selected.kind === 'arr' ? t.arr : fill(t.dep, { exit: selected.exit ?? '' })}</p>
					{#if !selected.onIls}
						<div class="grid grid-cols-2 gap-2">
							<button type="button" onclick={() => game.altitude(selected, 1)} class="btn-secondary rounded-full px-3 py-2 text-sm font-bold">↑ {t.climb}</button>
							<button type="button" onclick={() => game.altitude(selected, -1)} class="btn-secondary rounded-full px-3 py-2 text-sm font-bold">↓ {t.descend}</button>
						</div>
						{#if selected.kind === 'dep'}
							<button type="button" onclick={() => game.directTo(selected)} class="btn-primary rounded-full px-3 py-2 text-sm font-bold">{fill(t.direct, { exit: selected.exit ?? '' })}</button>
						{/if}
					{/if}
				{:else}
					<p class="text-[15px] text-muted">{t.select}</p>
				{/if}
				<button type="button" onclick={() => (paused = !paused)} class="self-start text-sm font-semibold underline underline-offset-4">{paused ? t.resume : t.pause}</button>
			</div>

			<div class="surface flex min-h-56 flex-1 flex-col gap-2 rounded-[22px] p-4">
				<div class="flex items-center justify-between">
					<p class="text-sm font-bold uppercase tracking-wide text-muted">{t.radio}</p>
					<span class="w-12"><Mivo {mood} size={48} float={false} /></span>
				</div>
				<ul class="flex flex-col gap-1.5 text-[13px] leading-snug" aria-live="polite">
					{#each lines as l (l.id)}
						<li class="rounded-xl px-3 py-1.5 {l.who === 'boss' ? 'bg-[#FF3D6E]/15 font-semibold' : l.who === 'info' ? 'bg-[#6FD94A]/20' : 'bg-paper font-mono'}">{l.text}</li>
					{/each}
				</ul>
			</div>
		</aside>
	</section>

	{#if phase === 'end'}
		<section class="surface mt-6 flex flex-col gap-3 rounded-[28px] p-7 md:flex-row md:items-center md:justify-between">
			<div class="max-w-2xl"><h2 class="text-2xl">{t.real}</h2><p class="mt-1 text-[15px] leading-relaxed text-[#3d3a45]">{t.real_text}</p></div>
			<a href={`${href('/metier/controleur-aerien')}#etudes`} class="btn-primary shrink-0 rounded-full px-5 py-3 font-bold">{t.studies} →</a>
		</section>
	{/if}
{/if}

<style>
	.result {
		animation: pop 480ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.9);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.result {
			animation: none;
		}
	}
</style>
