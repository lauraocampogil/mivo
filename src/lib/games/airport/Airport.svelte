<script lang="ts">
	import { Timer, Star, Flame, Play, Pause, Radio, PlaneLanding, PlaneTakeoff, SquareParking } from '@lucide/svelte';
	import { onMount } from 'svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import type { Locale } from '#lib/data/professions.ts';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import ShareSheet from '#lib/components/ShareSheet.svelte';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { stickerSvg } from '#lib/creature.ts';
	import type { MivoType } from '#lib/data/types.ts';
	import { Airport, SCORE, GATES, GATE_Z, RUNWAY, type Plane, type State } from './engine.ts';
	import { text, fill, radio } from './text.ts';
	import type { World } from './world.ts';

	const locale = getLocale() as Locale;
	const t = text[locale];
	const href = (path: string) => resolve(localizeHref(path) as Path);

	let phase = $state<'intro' | 'play' | 'end'>('intro');
	let paused = $state(false);
	let copied = $state(false);
	let myMivo = $state<MivoType | null>(null);
	const MV = { fr: ['Ton Mivo', 'Il évolue avec chaque métier que tu joues.'], nl: ['Jouw Mivo', 'Hij verandert met elk beroep dat je speelt.'], en: ['Your Mivo', 'It changes with every job you play.'] }[locale];
	const defi = typeof location !== 'undefined' ? Number(new URL(location.href).searchParams.get('defi')) || 0 : 0;
	let loading = $state(false);
	let selectedId = $state<number | null>(null);
	let mood = $state<Mood>('pensativo');
	/** a message from the tower that overrides the tip for a moment */
	let radioLine = $state('');
	let flashMsg = $state<{ text: string; kind: 'boss' | 'good' | 'info'; until: number } | null>(null);
	let snap = $state({ time: 0, score: 0, streak: 0, planes: [] as Plane[], runwayFree: true, ev: { landed: 0, parked: 0, departed: 0, mistakes: 0, streak: 0, best: 0 }, next: { key: 'n_calm', vars: {} } as { key: string; vars: Record<string, string | number>; id?: number } });

	let canvas: HTMLCanvasElement | undefined = $state();
	let tagLayer: HTMLDivElement | undefined = $state();
	let world: World | null = null;
	let game: Airport | null = null;
	let raf = 0;
	let clock = 0;

	onMount(() => {
		const onResize = () => world?.resize();
		window.addEventListener('resize', onResize);
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('resize', onResize);
			world?.dispose();
		};
	});

	function say(key: string, vars: Record<string, string | number> = {}, kind: 'boss' | 'good' | 'info' = 'info') {
		if (kind === 'info') {
			// routine orders show as the real radio call, in English
			if (radio[key]) radioLine = fill(radio[key], vars);
			return;
		}
		flashMsg = { text: fill(t[key] ?? key, vars), kind, until: clock + (kind === 'boss' ? 4 : 2.2) };
		mood = kind === 'boss' ? 'burlon' : 'contento';
	}

	async function start() {
		phase = 'play';
		loading = !world;
		paused = false;
		copied = false;
		selectedId = null;
		flashMsg = null;
		radioLine = '';
		mood = 'pensativo';
		if (!world) {
			// Three.js only loads when the game starts
			const { World } = await import('./world.ts');
			await new Promise((r) => requestAnimationFrame(r));
			world = new World(canvas!);
		}
		loading = false;
		game = new Airport((key, vars, kind) => say(key, vars, kind));
		if (import.meta.env.DEV) Object.assign(window, { __ap: { game, world, act } });
		cancelAnimationFrame(raf);
		let last = performance.now();
		let lastSnap = 0;
		const loop = (now: number) => {
			const dt = Math.min(0.1, (now - last) / 1000);
			last = now;
			clock = now / 1000;
			if (!paused && game) game.step(dt);
			if (game && world) {
				if (selectedId && !game.planes.some((p) => p.id === selectedId)) selectedId = null;
				world.sync(game, selectedId, clock);
				placeTags();
				if (now - lastSnap > 120) {
					lastSnap = now;
					snap = {
						time: game.time,
						score: game.score,
						streak: game.ev.streak,
						planes: game.planes.map((p) => ({ ...p })),
						runwayFree: game.runwayFree,
						ev: { ...game.ev },
						next: game.next()
					};
					if (flashMsg && clock > flashMsg.until) {
						flashMsg = null;
						mood = 'pensativo';
					}
				}
				if (game.over) {
					phase = 'end';
					myMivo = progress.recordPlay('controleur-aerien', game.score, 2000);
					mood = 'contento';
					snap = { ...snap, score: game.score, ev: { ...game.ev } };
					world.sync(game, null, clock);
					return;
				}
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
	}

	// places on the ground, labelled so you know what to click
	const spots = [
		{ key: 'runway', x: RUNWAY.x1 + 9, y: 0.3, z: RUNWAY.z + 3.6 },
		...GATES.map((gx, i) => ({ key: `gate_${i + 1}`, x: gx, y: 0.3, z: GATE_Z + 4.3 })),
		{ key: 'tower', x: 22, y: 16.5, z: -11 }
	];
	const spotLabel = (key: string) => (key.startsWith('gate_') ? fill(t.gate, { n: key.slice(5) }) : t[key]);

	// labels follow the planes on screen
	function placeTags() {
		if (!tagLayer || !world || !game) return;
		for (const el of tagLayer.children as HTMLCollectionOf<HTMLElement>) {
			if (el.dataset.spot) {
				const sp = spots.find((q) => q.key === el.dataset.spot)!;
				const s = world.project(sp.x, sp.y, sp.z);
				el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -50%)`;
				continue;
			}
			const p = game.planes.find((q) => q.id === Number(el.dataset.id));
			if (!p) continue;
			const s = world.planeScreen(p);
			el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
		}
	}

	function onPointer(e: PointerEvent) {
		if (phase !== 'play' || paused || !world || !game) return;
		const hit = world.pick(e.clientX, e.clientY);
		act(hit);
	}

	function act(hit: ReturnType<World['pick']>) {
		if (!game || !hit) return;
		if (hit.kind === 'plane') {
			selectedId = selectedId === hit.id ? null : hit.id;
			return;
		}
		const p = game.planes.find((q) => q.id === selectedId);
		if (!p) return;
		if (hit.kind === 'runway') {
			const r = game.toRunway(p);
			if (r === 'ok') selectedId = null;
		}
		if (hit.kind === 'gate') {
			const r = game.toGate(p, hit.g);
			if (r === 'ok') selectedId = null;
		}
	}

	function onKey(e: KeyboardEvent) {
		if (phase !== 'play') return;
		if (e.key === ' ' || e.key === 'Escape') {
			paused = !paused;
			e.preventDefault();
		}
	}

	// ---------- what to show ----------
	const selected = $derived(snap.planes.find((p) => p.id === selectedId) ?? null);
	const sky = $derived(snap.planes.filter((p) => p.state === 'holding' || p.state === 'landing'));
	const ground = $derived(snap.planes.filter((p) => p.state !== 'holding' && p.state !== 'landing'));
	const actionable = (s: State) => s === 'holding' || s === 'waitGate' || s === 'ready' || s === 'holdShort';
	const status = (p: Plane) => (p.state === 'waitGate' ? (p.gate >= 0 ? fill(t.st_waitGate, { gate: p.gate + 1 }) : '…') : t[`st_${p.state}`]);

	const tip = $derived.by(() => {
		if (flashMsg) return { text: flashMsg.text, kind: flashMsg.kind };
		if (selected) {
			const v = { call: selected.call };
			if (selected.state === 'holding') return { text: snap.runwayFree ? fill(t.sel_holding, v) : t.sel_holding_busy, kind: 'info' as const };
			if (selected.state === 'waitGate')
				return { text: selected.gate >= 0 ? fill(t.sel_waitGate, { ...v, gate: selected.gate + 1 }) : fill(t.sel_waitGate_none, v), kind: 'info' as const };
			if (selected.state === 'ready') return { text: fill(t.sel_ready, v), kind: 'info' as const };
			if (selected.state === 'holdShort') return { text: snap.runwayFree ? fill(t.sel_holdShort, v) : t.sel_holding_busy, kind: 'info' as const };
			if (selected.state === 'boarding') return { text: fill(t.sel_boarding, v), kind: 'info' as const };
			return { text: fill(t.sel_moving, v), kind: 'info' as const };
		}
		return { text: fill(t[snap.next.key], snap.next.vars), kind: 'info' as const };
	});
	/** the plane Mivo is talking about blinks */
	const hintId = $derived(selectedId ? null : (snap.next.id ?? null));

	const rank = $derived(snap.score >= 1500 ? t.rank_3 : snap.score >= 1000 ? t.rank_2 : snap.score >= 500 ? t.rank_1 : t.rank_0);
	const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
	const patiencePct = (p: Plane) => (p.patienceMax ? Math.max(0, p.patience / p.patienceMax) : 1);

	const points: [string, string, boolean][] = [
		[t.pt_land, `+${SCORE.land}`, true],
		[t.pt_park, `+${SCORE.park}`, true],
		[t.pt_depart, `+${SCORE.depart}`, true],
		[t.pt_streak, t.pt_streak_v, true],
		[t.pt_divert, `−${-SCORE.divert}`, false],
		[t.pt_busy, `−${-SCORE.busy}`, false]
	];

	const shareUrl = $derived(typeof location !== 'undefined' ? `${location.origin}${href('/jouer/controleur-aerien')}?defi=${snap.score}` : '');
	async function share() {
		const msg = `${fill(t.share_text, { score: snap.score })}\n${location.origin}${href('/jouer/controleur-aerien')}`;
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

<div class="relative h-dvh w-full overflow-hidden bg-[#9FD3F0] text-ink-dark">
	<canvas bind:this={canvas} onpointerdown={onPointer} class="absolute inset-0 block h-full w-full touch-none select-none {phase === 'play' ? 'cursor-pointer' : ''}" aria-label={t.kicker}></canvas>

	<!-- plane labels -->
	<div bind:this={tagLayer} class="pointer-events-none absolute inset-0">
		{#if phase !== 'intro'}
			{#each spots as sp (sp.key)}
				<span data-spot={sp.key} class="spot absolute left-0 top-0 {sp.key === 'runway' ? (snap.runwayFree ? 'free' : 'busy') : ''}">{spotLabel(sp.key)}</span>
			{/each}
			{#each snap.planes as p (p.id)}
				{@const sel = p.id === selectedId}
				{@const hinted = p.id === hintId}
				<button type="button" tabindex="-1" onclick={() => act({ kind: 'plane', id: p.id })} data-id={p.id} class="tag pointer-events-auto absolute left-0 top-0 {sel ? 'sel' : hinted ? 'hint' : ''} {actionable(p.state) ? '' : 'calm'}">
					<span class="font-bold">{p.call}</span>
					<span class="opacity-80">· {status(p)}</span>
					{#if p.state === 'holding' || p.state === 'ready' || p.state === 'holdShort'}
						<span class="bar"><span style="width:{patiencePct(p) * 100}%;background:{patiencePct(p) < 0.3 ? '#FF3D4F' : '#34D17A'}"></span></span>
					{/if}
				</button>
			{/each}
		{/if}
	</div>

	<!-- top bar -->
	<div class="absolute inset-x-4 top-4 flex items-center gap-3 md:inset-x-6">
		<a href={href('/jouer/ville')} class="pill">← Mivo City</a>
		<a href={href('/')} class="font-name text-[28px] leading-none text-white drop-shadow-[0_3px_0_rgba(22,19,31,.3)]">mivo</a>
		{#if phase !== 'intro'}
			<div class="ml-auto flex items-center gap-2">
				<span class="pill"><Timer size={16} strokeWidth={2.5} />{mmss(Math.max(0, 120 - snap.time))}</span>
				<span class="pill bg-sun!"><Star size={16} strokeWidth={2.5} fill="currentColor" />{snap.score}</span>
				{#if snap.streak >= 3}<span class="pill streak"><Flame size={16} strokeWidth={2.5} fill="currentColor" />x1,5</span>{/if}
				{#if phase === 'play'}<button type="button" onclick={() => (paused = !paused)} class="pill">{#if paused}<Play size={15} strokeWidth={2.5} fill="currentColor" />{t.resume}{:else}<Pause size={15} strokeWidth={2.5} fill="currentColor" />{t.pause}{/if}</button>{/if}
			</div>
		{/if}
	</div>

	{#if phase === 'play'}
		<!-- planes list -->
		<aside class="absolute right-4 top-20 hidden w-[260px] flex-col gap-3 md:flex md:right-6">
			{#each [[t.sky, sky, t.empty_sky], [t.ground, ground, t.empty_ground]] as [title, list, empty] (title)}
				<div class="card">
					<p class="mb-1 text-xs font-bold uppercase tracking-wide opacity-60">{title}</p>
					{#each list as Plane[] as p (p.id)}
						<button type="button" onclick={() => act({ kind: 'plane', id: p.id })} class="row {p.id === selectedId ? 'sel' : ''} {p.id === hintId ? 'hint' : ''}">
							<span class="h-3 w-3 shrink-0 rounded-full ring-2 ring-ink-dark" style="background:#{p.color.toString(16).padStart(6, '0')}"></span>
							<b>{p.call}</b>
							<small class={actionable(p.state) ? 'font-bold opacity-100!' : ''}>{status(p)}</small>
						</button>
					{:else}
						<p class="py-1 text-sm opacity-60">{empty}</p>
					{/each}
				</div>
			{/each}
			<div class="card flex items-center justify-between font-bold">
				<span>{t.runway}</span>
				<span class="rounded-full px-3 py-1 text-sm text-white" style="background:{snap.runwayFree ? '#1F9D55' : '#E0243F'}">{snap.runwayFree ? t.free : t.busy}</span>
			</div>
		</aside>

		<!-- Mivo's tip -->
		<div class="tip absolute bottom-4 left-4 flex max-w-[620px] items-center gap-4 rounded-[24px] p-4 pr-6 md:bottom-6 md:left-6 {tip.kind === 'boss' ? 'bg-[#FFE3E8]' : tip.kind === 'good' ? 'bg-[#E3F9EA]' : 'bg-white'}">
			<span class="w-16 shrink-0"><Mivo {mood} size={64} float={false} /></span>
			<div class="flex flex-col gap-1">
				{#key tip.text}<p class="say text-lg font-bold leading-snug md:text-xl">{tip.text}</p>{/key}
				{#if radioLine}<p class="flex items-center gap-1.5 font-mono text-[13px] opacity-60"><Radio size={14} />{radioLine}</p>{/if}
			</div>
		</div>

		{#if paused}
			<button type="button" onclick={() => (paused = false)} class="absolute inset-0 grid place-items-center bg-[#16131F]/40 font-display text-5xl text-white"><span class="flex items-center gap-4"><Play size={44} fill="currentColor" />{t.resume}</span></button>
		{/if}
		{#if loading}
			<div class="absolute inset-0 grid place-items-center bg-[#9FD3F0] text-2xl font-bold">{t.loading}</div>
		{/if}
	{/if}

	{#if phase === 'intro'}
		<div class="absolute inset-0 overflow-y-auto bg-blue px-4 pb-10 pt-24 text-white md:px-6">
			<div class="mx-auto grid max-w-[1200px] items-center gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
				<div class="flex flex-col gap-6">
					{#if defi}<p class="self-start rounded-full bg-sun px-4 py-2 font-bold text-ink-dark">{{ fr: `Un pote te défie : ${defi} points. Tu fais mieux ?`, nl: `Een vriend daagt je uit: ${defi} punten. Doe jij beter?`, en: `A friend challenges you: ${defi} points. Can you beat it?` }[locale]}</p>{/if}
					<p class="font-semibold opacity-85">{t.kicker}</p>
					<h1 class="text-5xl leading-[1.02] md:text-7xl">{t.title}</h1>
					<p class="max-w-xl text-lg leading-relaxed opacity-90 md:text-xl">{t.intro}</p>
					<ol class="grid gap-3 sm:grid-cols-3">
						{#each [[t.step_1, t.step_1_s, PlaneLanding], [t.step_2, t.step_2_s, SquareParking], [t.step_3, t.step_3_s, PlaneTakeoff]] as const as [h, s, Icon], i (h)}
							<li class="flex flex-col gap-1 rounded-[20px] bg-white/12 p-4">
								<Icon size={30} strokeWidth={2.2} />
								<b class="text-lg">{i + 1}. {h}</b>
								<span class="text-[15px] leading-snug opacity-90">{s}</span>
							</li>
						{/each}
					</ol>
					<p class="max-w-xl rounded-[18px] bg-sun p-4 font-bold text-ink-dark">{t.rule}</p>
					<div class="flex flex-wrap items-center gap-4">
						<button type="button" onclick={start} class="btn-primary rounded-full px-7 py-4 text-lg font-bold">{t.start} →</button>
						<span class="opacity-85">{t.mivo_helps}</span>
					</div>
				</div>
				<div class="surface flex flex-col gap-2 rounded-[28px] p-6 md:p-8">
					<h2 class="mb-1 text-2xl">{t.points}</h2>
					{#each points as [label, pts, good] (label)}
						<p class="flex items-center justify-between gap-4 rounded-2xl bg-paper px-4 py-3">
							<span class="font-semibold">{label}</span>
							<b class="font-display font-normal {good ? 'text-[#1F9D3A]' : 'text-[#E0244F]'}">{pts}</b>
						</p>
					{/each}
				</div>
			</div>
		</div>
	{/if}

	{#if phase === 'end'}
		<div class="absolute inset-0 grid place-items-center bg-[#16131F]/45 p-6">
			<div class="surface result flex w-full max-w-md flex-col items-center gap-3 rounded-[28px] p-7 text-center">
				<Mivo mood="contento" size={110} />
				<h2 class="text-3xl">{t.end_title}</h2>
				<p class="font-name! text-6xl">{snap.score}</p>
				<p class="rounded-full bg-sun px-4 py-1 font-bold">{rank}</p>
				<div class="grid w-full grid-cols-4 gap-2 text-center">
					{#each [[snap.ev.landed, t.landed], [snap.ev.parked, t.parked], [snap.ev.departed, t.departed], [snap.ev.best, t.best]] as [n, l] (l)}
						<div class="rounded-2xl bg-paper p-2"><p class="font-name! text-2xl">{n}</p><p class="text-[11px] font-semibold text-muted">{l}</p></div>
					{/each}
				</div>
				{#if myMivo}
					<div class="flex w-full items-center gap-3 rounded-2xl bg-[#EEF0FF] p-3 text-left">
						<span class="sticker block w-20 shrink-0">{@html stickerSvg(myMivo.id, myMivo.name)}</span>
						<span class="flex flex-col"><small class="font-bold uppercase tracking-wide opacity-60">{MV[0]}</small><b class="text-xl">{myMivo.name}</b><span class="text-[13px] leading-snug opacity-75">{myMivo.text[locale].title}. {MV[1]}</span></span>
					</div>
				{/if}
				<ShareSheet text={fill(t.share_text, { score: snap.score })} url={shareUrl} />
				<div class="grid w-full grid-cols-2 gap-2">
					<button type="button" onclick={start} class="btn-secondary rounded-full px-4 py-3 font-bold">{t.again}</button>
					<a href={href('/jouer/ville')} class="btn-secondary flex items-center justify-center rounded-full px-4 py-3 font-bold">Mivo City</a>
				</div>
				<div class="mt-2 rounded-2xl bg-paper p-4 text-left text-[14px] leading-relaxed">
					<b>{t.real}</b> · {t.real_job} {t.real_text}
					<a href={href('/metier/controleur-aerien')} class="mt-1 block font-bold underline underline-offset-4">{t.studies} →</a>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: rgba(255, 255, 255, 0.94);
		color: #16131f;
		border-radius: 999px;
		padding: 9px 16px;
		font-weight: 700;
		font-size: 15px;
		box-shadow: 0 4px 0 rgba(22, 19, 31, 0.22);
		white-space: nowrap;
	}
	.streak {
		background: #ff8a3d;
		color: #fff;
		animation: pulse 1s ease-in-out infinite;
	}
	.card {
		background: rgba(255, 255, 255, 0.95);
		border-radius: 18px;
		padding: 12px;
		box-shadow: 0 5px 0 rgba(22, 19, 31, 0.2);
	}
	.row {
		display: flex;
		width: 100%;
		align-items: center;
		gap: 10px;
		margin-top: 6px;
		padding: 8px 10px;
		border-radius: 12px;
		background: #f4f2ee;
		font-size: 15px;
		text-align: left;
		border: 3px solid transparent;
	}
	.row small {
		margin-left: auto;
		font-weight: 600;
		opacity: 0.6;
	}
	.row.sel {
		background: #ffe14d;
		border-color: #16131f;
	}
	.row.hint {
		border-color: #ffe14d;
	}
	.tag {
		display: flex;
		align-items: center;
		gap: 6px;
		background: #16131f;
		color: #fff;
		font-size: 13px;
		padding: 5px 10px;
		border-radius: 10px;
		white-space: nowrap;
		will-change: transform;
	}
	.spot {
		background: rgba(255, 255, 255, 0.9);
		color: #16131f;
		font-weight: 800;
		font-size: 13px;
		padding: 3px 9px;
		border-radius: 8px;
		white-space: nowrap;
		will-change: transform;
	}
	.spot.free {
		background: #1f9d55;
		color: #fff;
	}
	.spot.busy {
		background: #e0243f;
		color: #fff;
	}
	.tag.calm {
		opacity: 0.72;
	}
	.tag.sel {
		background: #ffe14d;
		color: #16131f;
		outline: 3px solid #16131f;
		opacity: 1;
	}
	.tag.hint {
		outline: 3px solid #ffe14d;
		animation: bob 0.9s ease-in-out infinite;
	}
	.bar {
		display: inline-block;
		width: 34px;
		height: 6px;
		border-radius: 99px;
		background: rgba(255, 255, 255, 0.25);
		overflow: hidden;
	}
	.bar span {
		display: block;
		height: 100%;
	}
	.tip {
		box-shadow: 0 6px 0 rgba(22, 19, 31, 0.22);
	}
	.say {
		animation: rise 300ms ease both;
	}
	.result {
		animation: pop 480ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
	}
	@keyframes bob {
		50% {
			translate: 0 -4px;
		}
	}
	@keyframes pulse {
		50% {
			transform: scale(1.06);
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.9);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.tag.hint,
		.streak,
		.say,
		.result {
			animation: none;
		}
	}
</style>
