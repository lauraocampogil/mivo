<script lang="ts">
	import { Trophy, Timer, Star, Play, Pause, ArrowLeft, Check, ShieldAlert, Hourglass, Swords, MapPin, Briefcase } from '@lucide/svelte';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import type { Locale } from '#lib/data/professions.ts';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import ShareSheet from '#lib/components/ShareSheet.svelte';
	import { stickerSvg } from '#lib/creature.ts';
	import { progress } from '#lib/state/progress.svelte.ts';
	import type { MivoType } from '#lib/data/types.ts';
	import { Shift, SCORE, type Order } from './engine.ts';
	import { common, fill } from './text.ts';
	import type { JobFactory } from './types.ts';
	import type { WorkWorld } from './world.ts';

	let { factory }: { factory: JobFactory } = $props();
	const locale = getLocale() as Locale;
	// svelte-ignore state_referenced_locally
	const job = factory(locale);
	const c = common[locale];
	const href = (path: string) => resolve(localizeHref(path) as Path);
	const line = (key: string, vars: Record<string, string | number> = {}) => fill(job.lines[key] ?? c[key] ?? key, vars);
	const challenge = Number(page.url.searchParams.get('defi')) || 0;

	let phase = $state<'intro' | 'play' | 'end'>('intro');
	let paused = $state(false);
	let loading = $state(false);
	let hover = $state<string | null>(null);
	let mood = $state<Mood>('pensativo');
	let flashMsg = $state<{ text: string; kind: 'boss' | 'good' | 'info'; until: number } | null>(null);
	let choosing = $state.raw<Order | null>(null);
	let myMivo = $state<MivoType | null>(null);
	let snap = $state(blank());

	let canvas: HTMLCanvasElement | undefined = $state();
	let tagLayer: HTMLDivElement | undefined = $state();
	let world: WorkWorld | null = null;
	let shift: Shift | null = null;
	let raf = 0;
	let clock = 0;

	function blank() {
		return { time: 0, score: 0, done: 0, mistakes: 0, orders: [] as (Order & { prog: number })[], hint: { key: 'n_wait', vars: {} } as ReturnType<Shift['hint']> };
	}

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
		if (key === 's_new' || key === 's_started' || key === 'n_nothing') return;
		flashMsg = { text: line(key, vars), kind, until: clock + (kind === 'boss' ? 4.5 : kind === 'good' ? 2.2 : 3.2) };
		mood = kind === 'boss' ? 'burlon' : kind === 'good' ? 'contento' : 'pensativo';
	}

	async function start() {
		phase = 'play';
		loading = !world;
		paused = false;
		flashMsg = null;
		choosing = null;
		mood = 'pensativo';
		if (!world) {
			const { WorkWorld } = await import('./world.ts');
			await new Promise((r) => requestAnimationFrame(r));
			world = new WorkWorld(canvas!, job);
		}
		loading = false;
		shift = new Shift(job, (key, vars, kind) => say(key, vars, kind));
		if (import.meta.env.DEV) Object.assign(window, { __wk: { shift, world, use, pickOption } });
		cancelAnimationFrame(raf);
		let last = performance.now();
		let lastSnap = 0;
		const loop = (now: number) => {
			const dt = Math.min(0.1, (now - last) / 1000);
			last = now;
			clock = now / 1000;
			if (!paused && !choosing && shift) shift.step(dt);
			if (shift && world) {
				world.sync(shift, snap.hint.focus, hover, clock);
				placeTags();
				if (now - lastSnap > 110) {
					lastSnap = now;
					takeSnap();
					if (flashMsg && clock > flashMsg.until) {
						flashMsg = null;
						mood = 'pensativo';
					}
				}
				if (shift.over) {
					takeSnap();
					choosing = null;
					phase = 'end';
					mood = 'contento';
					myMivo = progress.recordPlay(job.job, shift.score, 1500);
					return;
				}
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
	}

	function takeSnap() {
		if (!shift) return;
		snap = {
			time: shift.time,
			score: shift.score,
			done: shift.done,
			mistakes: shift.mistakes,
			orders: shift.orders.map((o) => ({ ...o, prog: shift!.progress(o) })),
			hint: shift.hint()
		};
	}

	function use(station: string) {
		if (!shift || phase !== 'play' || paused || choosing) return;
		const r = shift.use(station);
		if (r.kind === 'choose' && r.order) choosing = r.order;
		takeSnap();
	}

	function pickOption(i: number) {
		if (!shift || !choosing) return;
		const ok = shift.choose(choosing, i);
		if (ok || !shift.orders.includes(choosing)) choosing = null;
		takeSnap();
	}

	function onPointer(e: PointerEvent) {
		if (!world) return;
		const id = world.pick(e.clientX, e.clientY);
		if (id) use(id);
	}
	function onMove(e: PointerEvent) {
		if (phase === 'play' && world) hover = world.pick(e.clientX, e.clientY);
	}
	function onKey(e: KeyboardEvent) {
		if (phase !== 'play') return;
		if (e.key === ' ' || e.key === 'Escape') {
			if (!choosing) paused = !paused;
			e.preventDefault();
		}
		if (choosing && /^[1-4]$/.test(e.key)) pickOption(Number(e.key) - 1);
	}

	function placeTags() {
		if (!tagLayer || !world) return;
		for (const el of tagLayer.children as HTMLCollectionOf<HTMLElement>) {
			const s = job.stations.find((x) => x.id === el.dataset.at);
			if (!s) continue;
			const p = world.project(s.x, s.y + 0.4, s.z);
			el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
		}
	}

	// ---------- what to show ----------
	const tip = $derived(flashMsg ? { text: flashMsg.text, kind: flashMsg.kind } : { text: line(snap.hint.key, snap.hint.vars), kind: 'info' as const });
	const running = $derived(
		Object.fromEntries(
			snap.orders.filter((o) => o.recipe.steps[o.at].kind === 'wait' && o.started !== null).map((o) => [o.recipe.steps[o.at].station, o])
		) as Record<string, Order & { prog: number }>
	);
	const rank = $derived(snap.score >= 1500 ? c.rank_3 : snap.score >= 1000 ? c.rank_2 : snap.score >= 500 ? c.rank_1 : c.rank_0);
	const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
	const points: [string, string, boolean][] = [
		[c.pt_done, `+${SCORE.done}`, true],
		[c.pt_fast, `+${SCORE.fast}`, true],
		[c.pt_safety, `−${-SCORE.safety}`, false],
		[c.pt_wrong, `−${-SCORE.wrong}`, false],
		[c.pt_late, `−${-SCORE.late}`, false],
		[c.pt_gone, `−${-SCORE.gone}`, false]
	];
	const shareUrl = $derived(typeof location !== 'undefined' ? `${location.origin}${href(job.href)}?defi=${snap.score}` : '');
	const chooseStep = $derived(choosing ? choosing.recipe.steps[choosing.at] : null);
</script>

<svelte:window onkeydown={onKey} />

<div class="relative h-dvh w-full overflow-hidden text-ink-dark" style="background:#{job.bg.toString(16).padStart(6, '0')}">
	<canvas bind:this={canvas} onpointerdown={onPointer} onpointermove={onMove} class="absolute inset-0 block h-full w-full touch-none select-none {hover ? 'cursor-pointer' : ''}" aria-label={job.intro.kicker}></canvas>

	<!-- station labels: click them too -->
	<div bind:this={tagLayer} class="pointer-events-none absolute inset-0">
		{#if phase === 'play'}
			{#each job.stations as s (s.id)}
				{@const run = running[s.id]}
				<button type="button" tabindex="-1" data-at={s.id} onclick={() => use(s.id)} class="tag pointer-events-auto absolute left-0 top-0 {snap.hint.focus === s.id ? 'hint' : ''}">
					<span>{s.label}</span>
					{#if run}
						<span class="bar"><span style="width:{Math.min(1, run.prog) * 100}%;background:{run.prog >= 1 ? '#34D17A' : '#FFE14D'}"></span></span>
						{#if run.prog >= 1}<Check size={13} strokeWidth={3} />{:else}<Hourglass size={12} strokeWidth={2.5} />{/if}
					{/if}
				</button>
			{/each}
		{/if}
	</div>

	<!-- top bar -->
	<div class="absolute inset-x-4 top-4 z-10 flex items-center gap-3 md:inset-x-6">
		<a href={href('/jouer/ville')} class="pill"><ArrowLeft size={16} strokeWidth={2.5} /><span class="max-sm:hidden">{c.back}</span></a>
		<a href={href('/')} class="font-name text-[28px] leading-none text-white drop-shadow-[0_3px_0_rgba(22,19,31,.3)] max-sm:hidden">mivo</a>
		{#if phase !== 'intro'}
			<div class="ml-auto flex items-center gap-2">
				<span class="pill"><Timer size={16} strokeWidth={2.5} />{mmss(Math.max(0, 120 - snap.time))}</span>
				<span class="pill bg-sun!"><Star size={16} strokeWidth={2.5} fill="currentColor" />{snap.score}</span>
				{#if phase === 'play'}<button type="button" onclick={() => (paused = !paused)} class="pill">{#if paused}<Play size={15} strokeWidth={2.5} fill="currentColor" />{:else}<Pause size={15} strokeWidth={2.5} fill="currentColor" />{/if}<span class="max-sm:hidden">{paused ? c.resume : c.pause}</span></button>{/if}
			</div>
		{/if}
	</div>

	{#if phase === 'play'}
		<!-- tickets -->
		<aside class="tickets absolute left-4 top-20 flex w-[280px] flex-col gap-2 md:left-6">
			{#each snap.orders as o (o.id)}
				{@const low = o.patience / o.patienceMax < 0.3}
				<div class="ticket {snap.hint.order === o.id ? 'on' : ''}">
					<div class="flex items-center justify-between gap-2">
						<b class="text-[15px] leading-tight">{o.recipe.title}</b>
						<span class="pbar"><span style="width:{Math.max(0, o.patience / o.patienceMax) * 100}%;background:{low ? '#FF3D4F' : '#34D17A'}"></span></span>
					</div>
					<p class="mt-0.5 text-[13px] leading-snug opacity-70 max-sm:hidden">{o.recipe.story}</p>
					<ol class="mt-1.5 flex flex-col gap-0.5 max-sm:hidden">
						{#each o.recipe.steps as st, i (i)}
							<li class="flex items-center gap-1.5 text-[13px] {i < o.at ? 'line-through opacity-45' : i === o.at ? 'font-bold' : 'opacity-60'}">
								<span class="dot {i < o.at ? 'done' : i === o.at ? 'now' : ''}">{#if i < o.at}<Check size={10} strokeWidth={4} />{/if}</span>
								{st.act}
								{#if st.safety}<ShieldAlert size={13} strokeWidth={2.5} class="text-[#E0243F]" />{/if}
							</li>
						{/each}
					</ol>
					<p class="text-[13px] font-bold sm:hidden">→ {o.recipe.steps[o.at].act}</p>
				</div>
			{/each}
		</aside>

		{#if choosing && chooseStep && chooseStep.kind === 'choose'}
			<div class="absolute inset-0 z-20 grid place-items-center bg-[#16131F]/35 p-5">
				<div class="surface pop flex w-full max-w-md flex-col gap-2 rounded-[24px] p-5">
					<p class="text-xs font-bold uppercase tracking-wide opacity-60">{c.choose} · {choosing.recipe.title}</p>
					<h2 class="mb-1 text-xl font-bold leading-snug">{chooseStep.q}</h2>
					{#each chooseStep.options as opt, i (i)}
						<button type="button" onclick={() => pickOption(i)} class="flex items-center gap-3 rounded-2xl bg-paper px-4 py-3 text-left font-semibold hover:bg-sun">
							<kbd class="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-white text-xs font-bold">{i + 1}</kbd>{opt.label}
						</button>
					{/each}
				</div>
			</div>
		{/if}

		<!-- Mivo's tip -->
		<div class="tip absolute bottom-4 left-4 flex max-w-[min(580px,calc(100%-2rem))] items-center gap-4 rounded-[24px] p-4 pr-6 md:bottom-6 md:left-6 max-sm:inset-x-2 max-sm:bottom-2 max-sm:max-w-none max-sm:p-3 {tip.kind === 'boss' ? 'bg-[#FFE3E8]' : tip.kind === 'good' ? 'bg-[#E3F9EA]' : 'bg-white'}">
			<span class="w-16 shrink-0 max-sm:w-11"><Mivo {mood} size={64} float={false} /></span>
			{#key tip.text}<p class="say text-lg font-bold leading-snug md:text-xl max-sm:text-[15px]">{tip.text}</p>{/key}
		</div>

		{#if paused}
			<button type="button" onclick={() => (paused = false)} class="absolute inset-0 z-20 grid place-items-center bg-[#16131F]/40 font-display text-5xl text-white"><span class="flex items-center gap-4"><Play size={44} fill="currentColor" />{c.resume}</span></button>
		{/if}
		{#if loading}
			<div class="absolute inset-0 z-20 grid place-items-center text-2xl font-bold" style="background:#{job.bg.toString(16).padStart(6, '0')}">{c.loading}</div>
		{/if}
	{/if}

	{#if phase === 'intro'}
		<div class="absolute inset-0 overflow-y-auto bg-blue px-4 pb-10 pt-24 text-white md:px-6">
			<div class="mx-auto grid max-w-[1200px] items-center gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
				<div class="flex flex-col gap-6">
					{#if challenge}<p class="flex items-center gap-2 self-start rounded-full bg-sun px-4 py-2 font-bold text-ink-dark"><Swords size={18} strokeWidth={2.5} />{fill(c.challenge, { score: challenge })}</p>{/if}
					<p class="font-semibold opacity-85">{job.intro.kicker}</p>
					<h1 class="text-5xl leading-[1.02] md:text-7xl">{job.intro.title}</h1>
					<p class="max-w-xl text-lg leading-relaxed opacity-90 md:text-xl">{job.intro.text}</p>
					<ol class="grid gap-3 sm:grid-cols-3">
						{#each job.intro.steps as [h, s], i (h)}
							<li class="flex flex-col gap-1 rounded-[20px] bg-white/12 p-4">
								<b class="text-lg">{i + 1}. {h}</b>
								<span class="text-[15px] leading-snug opacity-90">{s}</span>
							</li>
						{/each}
					</ol>
					<p class="flex max-w-xl gap-3 rounded-[18px] bg-sun p-4 font-bold text-ink-dark"><ShieldAlert size={22} strokeWidth={2.5} class="shrink-0" />{job.intro.rule}</p>
					<div class="flex flex-wrap items-center gap-4">
						<button type="button" onclick={start} class="btn-primary rounded-full px-7 py-4 text-lg font-bold">{job.intro.start} →</button>
						<span class="opacity-85">{c.mivo_helps}</span>
					</div>
				</div>
				<div class="surface flex flex-col gap-2 rounded-[28px] p-6 md:p-8">
					<h2 class="mb-1 text-2xl">{c.points}</h2>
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
		<div class="absolute inset-0 z-30 overflow-y-auto bg-[#16131F]/45 p-4 md:p-6">
			<div class="surface pop mx-auto my-6 flex w-full max-w-md flex-col items-center gap-3 rounded-[28px] p-6 text-center">
				<h2 class="text-3xl">{c.end_title}</h2>
				<p class="font-name! text-6xl">{snap.score}</p>
				<p class="rounded-full bg-sun px-4 py-1 font-bold">{rank}</p>
				{#if challenge}<p class="flex items-center gap-1.5 text-sm font-bold">{#if snap.score > challenge}<Trophy size={16} strokeWidth={2.5} class="text-[#E0A800]" />{/if}{fill(c.challenge, { score: challenge })}</p>{/if}
				<div class="grid w-full grid-cols-2 gap-2">
					{#each [[snap.done, c.done], [snap.mistakes, c.mistakes]] as [n, l] (l)}
						<div class="rounded-2xl bg-paper p-2"><p class="font-name! text-2xl">{n}</p><p class="text-[12px] font-semibold text-muted">{l}</p></div>
					{/each}
				</div>
				{#if myMivo}
					<div class="flex w-full items-center gap-3 rounded-2xl bg-[#EEF0FF] p-3 text-left">
						<span class="sticker block w-20 shrink-0">{@html stickerSvg(myMivo.id, myMivo.name)}</span>
						<span class="flex flex-col">
							<small class="font-bold uppercase tracking-wide opacity-60">{c.your_mivo}</small>
							<b class="text-xl">{myMivo.name}</b>
							<span class="text-[13px] leading-snug opacity-75">{myMivo.text[locale].title}. {c.your_mivo_s}</span>
						</span>
					</div>
				{/if}
				<ShareSheet text={fill(c.share_text, { score: snap.score, job: job.intro.kicker.toLowerCase() })} url={shareUrl} />
				<div class="grid w-full grid-cols-2 gap-2">
					<button type="button" onclick={start} class="btn-secondary rounded-full px-4 py-3 font-bold">{c.again}</button>
					<a href={href('/jouer/ville')} class="btn-secondary flex items-center justify-center gap-1.5 rounded-full px-4 py-3 font-bold"><MapPin size={16} strokeWidth={2.5} />Mivo City</a>
				</div>
				<div class="rounded-2xl bg-paper p-4 text-left text-[14px] leading-relaxed">
					<b>{c.real}</b> · {job.intro.real}
					<a href={href(`/metier/${job.job}`)} class="mt-2 flex items-center gap-1.5 font-bold underline underline-offset-4"><Briefcase size={15} strokeWidth={2.5} />{c.job_page} →</a>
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
	.ticket {
		background: rgba(255, 255, 255, 0.96);
		border-radius: 16px;
		padding: 10px 12px;
		box-shadow: 0 4px 0 rgba(22, 19, 31, 0.18);
		border: 3px solid transparent;
		animation: rise 260ms ease both;
	}
	.ticket.on {
		border-color: #ffe14d;
	}
	.dot {
		display: grid;
		place-items: center;
		width: 14px;
		height: 14px;
		border-radius: 99px;
		border: 2px solid #16131f33;
		flex-shrink: 0;
	}
	.dot.now {
		border-color: #16131f;
		background: #ffe14d;
	}
	.dot.done {
		background: #1f9d55;
		border-color: #1f9d55;
		color: #fff;
	}
	.pbar,
	.bar {
		display: inline-block;
		width: 46px;
		height: 7px;
		border-radius: 99px;
		background: rgba(22, 19, 31, 0.12);
		overflow: hidden;
		flex-shrink: 0;
	}
	.bar {
		width: 34px;
		background: rgba(255, 255, 255, 0.3);
	}
	.pbar span,
	.bar span {
		display: block;
		height: 100%;
	}
	.tag {
		display: flex;
		align-items: center;
		gap: 6px;
		background: #16131f;
		color: #fff;
		font-size: 13px;
		font-weight: 700;
		padding: 6px 11px;
		border-radius: 10px;
		white-space: nowrap;
		will-change: transform;
		box-shadow: 0 3px 0 rgba(0, 0, 0, 0.2);
	}
	.tag.hint {
		background: #ffe14d;
		color: #16131f;
		outline: 3px solid #16131f;
		animation: bob 0.9s ease-in-out infinite;
		z-index: 2;
	}
	.tip {
		box-shadow: 0 6px 0 rgba(22, 19, 31, 0.22);
	}
	.say {
		animation: rise 300ms ease both;
	}
	.pop {
		animation: pop 420ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
	}
	@media (max-width: 639px) {
		.tickets {
			left: 8px;
			right: 8px;
			top: 64px;
			width: auto;
			flex-direction: row;
			overflow-x: auto;
		}
		.ticket {
			min-width: 150px;
			padding: 7px 10px;
		}
		.tag {
			font-size: 12px;
			padding: 5px 8px;
		}
	}
	@keyframes bob {
		50% {
			translate: 0 -4px;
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
			transform: scale(0.92);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.tag.hint,
		.ticket,
		.say,
		.pop {
			animation: none;
		}
	}
</style>
