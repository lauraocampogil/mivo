<script lang="ts">
	import { onMount } from 'svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import type { Locale } from '#lib/data/professions.ts';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import { Game, W, H, RUNWAY, ILS, FIXES, EXIT_ALT, threshold, entry, bearing, type Plane } from './atc.ts';
	import { radio, text, fill } from './atc-text.ts';

	const locale = getLocale() as Locale;
	const t = text[locale];
	const href = (path: string) => resolve(localizeHref(path) as Path);
	const TUTO_KEY = 'mivo-atc-tuto';
	const num = (n: number) => n.toLocaleString(locale === 'en' ? 'en' : 'fr-BE');
	const ft = (alt: number) => `${num(Math.round(alt) * 1000)} ft`;

	type Line = { id: number; who: 'pilot' | 'boss' | 'info'; text: string };
	let phase = $state<'intro' | 'tuto' | 'play' | 'end'>('intro');
	let tutoStep = $state(1);
	let tutoMiss = $state(false);
	let tutoDone = $state(false);
	let lines = $state<Line[]>([]);
	let lineId = 0;
	let selectedId = $state<number | null>(null);
	let paused = $state(false);
	let copied = $state(false);
	let mood = $state<Mood>('pensativo');
	let hud = $state({ time: 0, score: 0, landed: 0, exited: 0, incidents: 0 });
	let tick = $state(0);

	let canvas: HTMLCanvasElement | undefined = $state();
	let game: Game | null = null;
	let raf = 0;
	let flash: { x: number; y: number; t: number } | null = null;

	onMount(() => {
		try {
			tutoDone = localStorage.getItem(TUTO_KEY) === '1';
		} catch {
			/* storage off */
		}
		return () => cancelAnimationFrame(raf);
	});

	function say(who: Line['who'], key: string, vars: Record<string, string | number> = {}) {
		const msg = who === 'pilot' ? fill(radio[key] ?? key, vars) : fill(t[key] ?? key, vars);
		lines = [...lines.slice(-6), { id: ++lineId, who, text: msg }];
		if (who === 'boss') mood = 'burlon';
		else if (who === 'info') mood = 'contento';
	}

	function run(mode: 'tuto' | 'play') {
		cancelAnimationFrame(raf);
		game = new Game((who, key, vars) => say(who, key, vars));
		if (import.meta.env.DEV) (window as unknown as { __atc: Game }).__atc = game;
		lines = [];
		selectedId = null;
		paused = false;
		copied = false;
		mood = 'pensativo';
		phase = mode;
		if (mode === 'tuto') {
			game.autoSpawn = false;
			tutoStep = 1;
			tutoMiss = false;
			game.add({ kind: 'arr', x: W - 70, y: 90, hdg: 205, alt: 6, speed: 15, call: 'SN2903' });
			say('pilot', 'p_hello_arr', { call: 'SN2903', alt: 6000 });
		} else {
			game.spawn();
		}
		let last = performance.now();
		const loop = (now: number) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			if (!paused && game) {
				game.step(dt);
				if (phase === 'tuto') tutoCheck();
			}
			draw();
			if (Math.floor(now / 150) !== tick) {
				tick = Math.floor(now / 150);
				if (game) hud = { time: game.time, score: game.score, ...game.ev };
				if (selectedId && !game?.planes.some((p) => p.id === selectedId)) selectedId = null;
			}
			if (game?.over) {
				phase = 'end';
				mood = game.ev.incidents >= game.maxIncidents ? 'pensativo' : 'contento';
				return;
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
	}

	const angle = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

	// ---------- tutorial: each step waits for the player to do one thing ----------
	function tutoCheck() {
		if (!game) return;
		const arr = game.planes.find((p) => p.kind === 'arr');
		const dep = game.planes.find((p) => p.kind === 'dep');
		const e = entry();
		if (tutoStep <= 5 && arr) {
			if (arr.onIls) tutoStep = 5;
			else if (tutoStep === 1 && selectedId === arr.id) tutoStep = 2;
			else if (tutoStep === 2 && game.orders > 0 && angle(arr.targetHdg, bearing(arr.x, arr.y, e.x, e.y)) < 25) {
				tutoStep = arr.targetAlt <= 3 ? 4 : 3;
				tutoMiss = false;
			} else if (tutoStep === 3 && arr.targetAlt <= 3) tutoStep = 4;
			// flew past the runway: send it back to the star
			if ((tutoStep === 3 || tutoStep === 4) && !arr.onIls) {
				const away = angle(arr.hdg, bearing(arr.x, arr.y, e.x, e.y)) > 100;
				if (away && Math.hypot(arr.x - e.x, arr.y - e.y) > 60) {
					tutoStep = 2;
					tutoMiss = true;
				}
			}
		}
		if (tutoStep === 5 && !arr && game.ev.landed > 0) {
			tutoStep = 6;
			const d = game.add({ kind: 'dep', x: RUNWAY.x - 33, y: RUNWAY.y + 12, hdg: RUNWAY.hdg, alt: 1, speed: 17, exit: 'NIK', call: 'TB1157' });
			d.targetAlt = 4;
			say('pilot', 'p_hello_dep', { call: 'TB1157', exit: 'NIK' });
		}
		if (dep) {
			if (tutoStep === 6 && selectedId === dep.id) tutoStep = 7;
			if (tutoStep === 7 && dep.direct) tutoStep = dep.targetAlt >= EXIT_ALT ? 9 : 8;
			if (tutoStep === 8 && dep.targetAlt >= EXIT_ALT) tutoStep = 9;
		}
		if (tutoStep >= 6 && tutoStep <= 9 && !dep && game.ev.exited + game.ev.wrongExit > 0) {
			tutoStep = 10;
			paused = true;
		}
	}

	function finishTuto() {
		try {
			localStorage.setItem(TUTO_KEY, '1');
		} catch {
			/* storage off */
		}
		tutoDone = true;
		run('play');
	}

	// ---------- input ----------
	const selected = $derived.by(() => {
		void tick;
		return game?.planes.find((p) => p.id === selectedId) ?? null;
	});
	const planes = $derived.by(() => {
		void tick;
		return game ? [...game.planes] : [];
	});

	function toLogical(e: PointerEvent) {
		const r = canvas!.getBoundingClientRect();
		return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
	}

	function tagPos(p: Plane) {
		return { x: p.x + 16 > W - 100 ? p.x - 108 : p.x + 16, y: p.y - 14 < 22 ? p.y + 34 : p.y - 14 };
	}

	function onPointer(e: PointerEvent) {
		if ((phase !== 'play' && phase !== 'tuto') || paused || !game) return;
		const { x, y } = toLogical(e);
		// a plane, or its label, was clicked
		const hit = game.planes.find((p) => {
			const tp = tagPos(p);
			return Math.hypot(p.x - x, p.y - y) < 24 || (x > tp.x - 6 && x < tp.x + 92 && y > tp.y - 16 && y < tp.y + 22);
		});
		if (hit) {
			selectedId = hit.id;
			return;
		}
		const p = game.planes.find((q) => q.id === selectedId);
		if (!p) return;
		// clicking near the star or the runway snaps to it, so it's easy to aim
		const e2 = entry();
		const th = threshold();
		let tx = x;
		let ty = y;
		if (Math.hypot(x - e2.x, y - e2.y) < 36) [tx, ty] = [e2.x, e2.y];
		else if (Math.hypot(x - RUNWAY.x, y - RUNWAY.y) < 44) [tx, ty] = [th.x, th.y];
		game.heading(p, tx, ty);
		flash = { x: tx, y: ty, t: performance.now() };
	}

	function climb(p: Plane | null, d: number) {
		if (p && game) game.altitude(p, d);
	}

	function onKey(e: KeyboardEvent) {
		if ((phase !== 'play' && phase !== 'tuto') || !game) return;
		if (e.key === ' ' || e.key === 'Escape') {
			if (phase === 'play') paused = !paused;
			e.preventDefault();
			return;
		}
		const p = game.planes.find((q) => q.id === selectedId) ?? null;
		if (e.key === 'ArrowUp') {
			climb(p, 1);
			e.preventDefault();
		}
		if (e.key === 'ArrowDown') {
			climb(p, -1);
			e.preventDefault();
		}
		if (e.key === 'Tab' && game.planes.length) {
			const i = game.planes.findIndex((q) => q.id === selectedId);
			selectedId = game.planes[(i + 1) % game.planes.length].id;
			e.preventDefault();
		}
	}

	// ---------- what to do with this plane ----------
	function hint(p: Plane) {
		if (p.conflict) return { text: t.h_conflict, warn: true };
		if (p.kind === 'arr') {
			if (p.onIls) return { text: t.h_ils, warn: false };
			if (p.targetAlt > 3) return { text: t.h_high, warn: false };
			return { text: t.h_aim, warn: false };
		}
		if (!p.direct) return { text: fill(t.h_direct, { exit: p.exit ?? '' }), warn: false };
		if (p.targetAlt < EXIT_ALT) return { text: t.h_climb, warn: false };
		return { text: t.h_ok, warn: false };
	}
	const ok = (p: Plane) => !p.conflict && (p.kind === 'arr' ? p.onIls || p.targetAlt <= 3 : p.direct && p.targetAlt >= EXIT_ALT);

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
		ctx.strokeStyle = 'rgba(255,255,255,.07)';
		ctx.lineWidth = 1;
		for (let r = 100; r < 700; r += 100) {
			ctx.beginPath();
			ctx.arc(RUNWAY.x, RUNWAY.y, r, 0, Math.PI * 2);
			ctx.stroke();
		}

		// funnel
		const th = threshold();
		const back = ((RUNWAY.hdg + 180) * Math.PI) / 180;
		const spread = (ILS.halfAngle * Math.PI) / 180;
		ctx.beginPath();
		ctx.moveTo(th.x, th.y);
		ctx.lineTo(th.x + Math.sin(back - spread) * ILS.len, th.y - Math.cos(back - spread) * ILS.len);
		ctx.lineTo(th.x + Math.sin(back + spread) * ILS.len, th.y - Math.cos(back + spread) * ILS.len);
		ctx.closePath();
		ctx.fillStyle = 'rgba(255,225,77,.14)';
		ctx.fill();
		ctx.setLineDash([6, 6]);
		ctx.strokeStyle = 'rgba(255,225,77,.55)';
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
		ctx.roundRect(-6, -RUNWAY.len / 2, 12, RUNWAY.len, 3);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
		label(ctx, 'BRU · 25R', RUNWAY.x - 34, RUNWAY.y + 46, 'rgba(255,255,255,.6)', 12);

		// the star at the mouth of the funnel
		const e = entry();
		const pulse = phase === 'tuto' && (tutoStep === 2 || tutoStep === 4) ? 1 + Math.sin(performance.now() / 180) * 0.2 : 1;
		star(ctx, e.x, e.y, 12 * pulse);
		label(ctx, t.entry, e.x + 16, e.y - 12, SUN, 12);

		// exits
		for (const [name, f] of Object.entries(FIXES)) {
			const sel = selected?.exit === name;
			ctx.beginPath();
			ctx.moveTo(f.x, f.y - 10);
			ctx.lineTo(f.x + 10, f.y + 8);
			ctx.lineTo(f.x - 10, f.y + 8);
			ctx.closePath();
			ctx.fillStyle = sel ? PINK : 'rgba(255,255,255,.28)';
			ctx.fill();
			const lx = Math.min(W - 110, Math.max(8, f.x + 14));
			const ly = Math.min(H - 8, Math.max(20, f.y + 5));
			label(ctx, name, lx, ly, sel ? PINK : 'rgba(255,255,255,.7)', 13);
		}

		// guide line for the selected plane
		if (selected && !selected.onIls) {
			const goal = selected.kind === 'arr' ? e : FIXES[selected.exit ?? 'NIK'];
			ctx.setLineDash([2, 7]);
			ctx.strokeStyle = selected.kind === 'arr' ? 'rgba(255,225,77,.75)' : 'rgba(255,95,184,.85)';
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(selected.x, selected.y);
			ctx.lineTo(goal.x, goal.y);
			ctx.stroke();
			ctx.setLineDash([]);
		}

		if (flash && performance.now() - flash.t < 600) {
			const k = (performance.now() - flash.t) / 600;
			ctx.strokeStyle = `rgba(255,255,255,${1 - k})`;
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.arc(flash.x, flash.y, 6 + k * 18, 0, Math.PI * 2);
			ctx.stroke();
		}

		for (const p of game.planes) drawPlane(ctx, p);

		// score pop-ups
		for (const q of game.pops) {
			const k = Math.min(1, (game.time - q.t) / 1.6);
			ctx.globalAlpha = 1 - k;
			label(ctx, q.text, q.x - 20, q.y - k * 30, q.good ? '#7CF06A' : '#FF6B8F', 24, 800);
			ctx.globalAlpha = 1;
		}

		if (game.freeze > 0) {
			ctx.fillStyle = 'rgba(255,61,110,.2)';
			ctx.fillRect(0, 0, W, H);
		}
	}

	function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
		ctx.beginPath();
		for (let i = 0; i < 10; i++) {
			const a = -Math.PI / 2 + (i * Math.PI) / 5;
			const rr = i % 2 ? r * 0.45 : r;
			ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
		}
		ctx.closePath();
		ctx.fillStyle = SUN;
		ctx.strokeStyle = INK;
		ctx.lineWidth = 2.5;
		ctx.fill();
		ctx.stroke();
	}

	function label(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, color: string, size = 13, weight = 700) {
		ctx.font = `${weight} ${size}px "Onest Variable", system-ui, sans-serif`;
		ctx.fillStyle = color;
		ctx.fillText(s, x, y);
	}

	function drawPlane(ctx: CanvasRenderingContext2D, p: Plane) {
		const sel = p.id === selectedId;
		const blink = phase === 'tuto' && ((tutoStep === 1 && p.kind === 'arr') || (tutoStep === 6 && p.kind === 'dep'));
		ctx.fillStyle = 'rgba(255,255,255,.35)';
		for (const d of p.trail) {
			ctx.beginPath();
			ctx.arc(d.x, d.y, 1.6, 0, Math.PI * 2);
			ctx.fill();
		}
		if (p.conflict) {
			ctx.strokeStyle = p.conflict === 2 ? '#FF3D6E' : '#FF8A3D';
			ctx.lineWidth = 3;
			ctx.setLineDash(p.conflict === 2 ? [] : [5, 4]);
			ctx.beginPath();
			ctx.arc(p.x, p.y, 24, 0, Math.PI * 2);
			ctx.stroke();
			ctx.setLineDash([]);
		}
		if (sel || blink) {
			ctx.strokeStyle = SUN;
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.arc(p.x, p.y, blink ? 19 + Math.sin(performance.now() / 150) * 4 : 17, 0, Math.PI * 2);
			ctx.stroke();
		}
		ctx.save();
		ctx.translate(p.x, p.y);
		ctx.rotate((p.hdg * Math.PI) / 180);
		ctx.scale(1.4, 1.4);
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

		const arrow = Math.abs(p.targetAlt - p.alt) < 0.05 ? '' : p.targetAlt > p.alt ? ' ↑' : ' ↓';
		const { x: tx, y: ty } = tagPos(p);
		ctx.fillStyle = sel ? 'rgba(255,225,77,.97)' : 'rgba(22,19,31,.75)';
		ctx.beginPath();
		ctx.roundRect(tx - 5, ty - 14, 96, 34, 7);
		ctx.fill();
		label(ctx, p.call, tx, ty, sel ? INK : '#fff', 12);
		label(ctx, `${ft(p.alt)}${arrow}`, tx, ty + 15, sel ? INK : p.kind === 'arr' ? SUN : '#FF9AD5', 11, 650);
	}

	// ---------- result ----------
	const rank = $derived(hud.score >= 900 ? t.rank_3 : hud.score >= 600 ? t.rank_2 : hud.score >= 300 ? t.rank_1 : t.rank_0);
	const bossEnded = $derived(hud.incidents >= 3);
	const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
	const tutoText = $derived(tutoMiss && tutoStep === 2 ? t.tu_miss : t[`tu_${tutoStep}`]);
	const points: [string, string, boolean][] = [
		[t.pt_land, '+100', true],
		[t.pt_exit, '+100', true],
		[t.pt_ga, '−30', false],
		[t.pt_wrong, '−40', false],
		[t.pt_close, '−150', false]
	];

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

<div class="mx-auto flex min-h-dvh w-full max-w-[1400px] flex-col gap-4 px-4 py-4 md:px-6">
	<!-- game bar -->
	<div class="flex flex-wrap items-center gap-3">
		<a href={href('/metier/controleur-aerien')} class="rounded-full bg-white/15 px-4 py-2 text-sm font-bold hover:bg-white/25">← {t.back}</a>
		<a href={href('/')} class="font-name text-2xl leading-none">mivo</a>
		<p class="hidden text-sm font-semibold opacity-80 md:block">{t.kicker}</p>
		{#if phase === 'play' || phase === 'end'}
			<div class="ml-auto flex items-center gap-2 text-sm font-bold">
				<span class="rounded-full bg-white/15 px-4 py-2">⏱ {mmss(Math.max(0, 150 - hud.time))}</span>
				<span class="rounded-full bg-sun px-4 py-2 text-ink-dark">{t.score} {hud.score}</span>
				{#if phase === 'play'}<button type="button" onclick={() => (paused = !paused)} class="rounded-full bg-white/15 px-4 py-2 hover:bg-white/25">{paused ? `▶ ${t.resume}` : `❚❚ ${t.pause}`}</button>{/if}
			</div>
		{/if}
	</div>

	{#if phase === 'intro'}
		<section class="grid flex-1 items-center gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
			<div class="flex flex-col gap-5">
				<h1 class="text-5xl leading-[1.02] md:text-7xl">{t.title}</h1>
				<p class="max-w-xl text-lg leading-relaxed opacity-90 md:text-xl">{t.intro}</p>
				<p class="max-w-xl opacity-80">{t.shift}</p>
				<div class="flex flex-wrap items-center gap-5">
					{#if tutoDone}
						<button type="button" onclick={() => run('play')} class="btn-primary rounded-full px-7 py-4 text-lg font-bold">{t.start} →</button>
						<button type="button" onclick={() => run('tuto')} class="text-[15px] font-semibold underline underline-offset-4">{t.tu_again}</button>
					{:else}
						<button type="button" onclick={() => run('tuto')} class="btn-primary rounded-full px-7 py-4 text-lg font-bold">{t.start} →</button>
						<button type="button" onclick={finishTuto} class="text-[15px] font-semibold underline underline-offset-4">{t.tu_skip}</button>
					{/if}
				</div>
				<p class="text-sm opacity-70">{t.radio_note}</p>
			</div>
			<div class="surface flex flex-col gap-3 rounded-[28px] p-6 md:p-8">
				<h2 class="text-2xl">{t.points_title}</h2>
				<ul class="flex flex-col gap-2">
					{#each points as [label, pts, good] (label)}
						<li class="flex items-center justify-between gap-4 rounded-2xl bg-paper px-4 py-3">
							<span class="font-semibold">{label}</span>
							<b class="font-display text-lg font-normal {good ? 'text-[#1F9D3A]' : 'text-[#E0244F]'}">{pts}</b>
						</li>
					{/each}
				</ul>
			</div>
		</section>
	{:else}
		<section class="grid flex-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
			<div class="relative self-start overflow-hidden rounded-[24px] border-4 border-white shadow-[6px_7px_0_rgba(22,19,31,.35)]">
				<canvas bind:this={canvas} onpointerdown={onPointer} class="block aspect-[8/5] w-full cursor-crosshair touch-none select-none" aria-label={t.kicker}></canvas>

				{#if phase === 'tuto'}
					<div class="absolute inset-x-3 top-3 flex items-start gap-4 rounded-[20px] bg-white p-4 text-ink-dark shadow-xl md:inset-x-auto md:left-3 md:max-w-[520px]">
						<span class="w-14 shrink-0"><Mivo mood={tutoStep === 5 || tutoStep === 10 ? 'contento' : 'pensativo'} size={56} float={false} /></span>
						<div class="flex flex-1 flex-col gap-2">
							<p class="text-xs font-bold uppercase tracking-wide text-muted">{t.tu_title} · {tutoStep}/10</p>
							{#key tutoText}<p class="step text-[15px] font-semibold leading-snug">{tutoText}</p>{/key}
							{#if tutoStep === 10}
								<button type="button" onclick={finishTuto} class="btn-primary self-start rounded-full px-5 py-2.5 font-bold">{t.tu_go} →</button>
							{/if}
						</div>
						{#if tutoStep < 10}<button type="button" onclick={finishTuto} class="text-xs font-semibold text-muted underline">{t.tu_skip}</button>{/if}
					</div>
				{/if}

				{#if paused && phase === 'play'}
					<button type="button" onclick={() => (paused = false)} class="absolute inset-0 grid place-items-center bg-[#131A8C]/60 font-display text-4xl">▶ {t.resume}</button>
				{/if}

				{#if phase === 'end'}
					<div class="absolute inset-0 grid place-items-center bg-[#131A8C]/85 p-6">
						<div class="surface result flex max-w-md flex-col items-center gap-3 rounded-[28px] p-7 text-center">
							<Mivo mood={bossEnded ? 'pensativo' : 'contento'} size={110} />
							<h2 class="text-3xl leading-tight">{bossEnded ? t.end_title_boss : t.end_title_ok}</h2>
							{#if bossEnded}<p class="text-[15px] text-muted">{t.end_boss_s}</p>{/if}
							<p class="font-name! text-6xl">{hud.score}</p>
							<p class="rounded-full bg-sun px-4 py-1 font-bold text-ink-dark">{rank}</p>
							<p class="text-[15px]">{t.landed} {hud.landed} · {t.exited} {hud.exited} · {t.incidents} {hud.incidents}</p>
							<div class="mt-2 flex flex-wrap justify-center gap-3">
								<button type="button" onclick={share} class="btn-primary rounded-full px-5 py-3 font-bold">{t.share}</button>
								<button type="button" onclick={() => run('play')} class="btn-secondary rounded-full px-5 py-3 font-bold">{t.again}</button>
							</div>
							{#if copied}<p class="text-sm font-semibold" role="status">{t.copied}</p>{/if}
							<a href={`${href('/metier/controleur-aerien')}#etudes`} class="mt-1 text-[15px] font-semibold underline underline-offset-4">{t.studies} →</a>
						</div>
					</div>
				{/if}
			</div>

			<aside class="flex flex-col gap-3">
				<!-- the selected plane: what to do, and the buttons to do it -->
				<div class="surface flex flex-col gap-3 rounded-[22px] p-4">
					{#if selected}
						{@const h = hint(selected)}
						<div class="flex items-center justify-between gap-2">
							<p class="text-lg font-bold">{selected.call}</p>
							<span class="rounded-full px-3 py-1 text-xs font-bold {selected.kind === 'arr' ? 'bg-sun text-ink-dark' : 'bg-[#FF5FB8] text-white'}">{selected.kind === 'arr' ? t.goal_arr : fill(t.goal_dep, { exit: selected.exit ?? '' })}</span>
						</div>
						<p class="rounded-xl px-3 py-2 text-[15px] font-semibold leading-snug {h.warn ? 'bg-[#FF3D6E]/15 text-[#B5122F]' : 'bg-[#EEF0FF]'}">{h.text}</p>
						{#if !selected.onIls}
							<p class="text-sm text-muted">{ft(selected.alt)} · {fill(t.target, { alt: num(selected.targetAlt * 1000) })}</p>
							<div class="grid grid-cols-2 gap-2">
								<button type="button" onclick={() => climb(selected, 1)} class="btn-secondary rounded-full px-3 py-2.5 font-bold">↑ {t.climb}</button>
								<button type="button" onclick={() => climb(selected, -1)} class="btn-secondary rounded-full px-3 py-2.5 font-bold">↓ {t.descend}</button>
							</div>
							{#if selected.kind === 'dep'}
								<button type="button" onclick={() => game?.directTo(selected)} class="btn-primary rounded-full px-3 py-2.5 font-bold {selected.direct ? 'opacity-50' : ''}">{fill(t.direct, { exit: selected.exit ?? '' })}</button>
							{/if}
						{/if}
					{:else}
						<p class="text-[15px] font-semibold">{t.select}</p>
					{/if}
				</div>

				<!-- flight strips -->
				<div class="surface flex flex-col gap-2 rounded-[22px] p-4">
					<p class="text-xs font-bold uppercase tracking-wide text-muted">{t.strips}</p>
					{#each planes as p (p.id)}
						<button type="button" onclick={() => (selectedId = p.id)} class="flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-left text-sm transition {p.id === selectedId ? 'border-ink-dark bg-sun/40' : 'border-transparent bg-paper hover:border-line'}">
							<span class="h-3 w-3 shrink-0 rounded-full ring-2 ring-ink-dark {p.kind === 'arr' ? 'bg-sun' : 'bg-[#FF5FB8]'}"></span>
							<b class="w-16">{p.call}</b>
							<span class="flex-1 text-muted">{p.kind === 'arr' ? t.goal_arr : fill(t.goal_dep, { exit: p.exit ?? '' })}</span>
							<span aria-hidden="true">{p.conflict ? '⚠️' : ok(p) ? '✅' : '·'}</span>
						</button>
					{/each}
				</div>

				<div class="surface grid grid-cols-3 gap-2 rounded-[22px] p-3 text-center">
					<div><p class="font-name! text-2xl">{hud.landed}</p><p class="text-xs font-semibold text-muted">{t.landed}</p></div>
					<div><p class="font-name! text-2xl">{hud.exited}</p><p class="text-xs font-semibold text-muted">{t.exited}</p></div>
					<div><p class="font-name! text-2xl {hud.incidents ? 'text-[#E0244F]' : ''}">{hud.incidents}/3</p><p class="text-xs font-semibold text-muted">{t.incidents}</p></div>
				</div>

				<div class="surface flex flex-1 flex-col gap-1.5 rounded-[22px] p-4">
					<div class="flex items-center justify-between">
						<p class="text-xs font-bold uppercase tracking-wide text-muted">{t.radio}</p>
						<span class="w-10"><Mivo {mood} size={40} float={false} /></span>
					</div>
					<ul class="flex flex-col gap-1.5 text-[12.5px] leading-snug" aria-live="polite">
						{#each lines.slice(-4) as l (l.id)}
							<li class="rounded-xl px-3 py-1.5 {l.who === 'boss' ? 'bg-[#FF3D6E]/15 font-semibold' : l.who === 'info' ? 'bg-[#6FD94A]/20 font-semibold' : 'bg-paper font-mono'}">{l.text}</li>
						{/each}
					</ul>
				</div>
			</aside>
		</section>
	{/if}
</div>

<style>
	.result {
		animation: pop 480ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
	}
	.step {
		animation: rise 320ms ease both;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.9);
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.result,
		.step {
			animation: none;
		}
	}
</style>
