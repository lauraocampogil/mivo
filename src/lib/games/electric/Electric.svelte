<script lang="ts">
	import { Timer, Star, Play, Pause, Hand, Zap, Wrench, PhoneCall, X, Power, LayoutGrid, LifeBuoy } from '@lucide/svelte';
	import { onMount } from 'svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import type { Locale } from '#lib/data/professions.ts';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import ShareSheet from '#lib/components/ShareSheet.svelte';
	import MivoReveal from '#lib/components/MivoReveal.svelte';
	import { House, SCORE, PARTS, type Tool, type Part } from './engine.ts';
	import { text, fill } from './text.ts';
	import type { World, Pick } from './world.ts';

	const locale = getLocale() as Locale;
	const t = text[locale];
	const href = (path: string) => resolve(localizeHref(path) as Path);
	const JOB_PAGE = '/metier/electricien';
	const SCORE_HELP = 20;

	let phase = $state<'intro' | 'play' | 'end'>('intro');
	let paused = $state(false);
	let loading = $state(false);
	let helping = $state(false);
	let helps = $state(0);
	let helpTimer: ReturnType<typeof setTimeout> | undefined;
	const defi = typeof location !== 'undefined' ? Number(new URL(location.href).searchParams.get('defi')) || 0 : 0;
	let tool = $state<Tool>('hand');
	let panelOpen = $state(false);
	let parts = $state<{ id: string; list: Part[] } | null>(null);
	let hover = $state<Pick>(null);
	let mood = $state<Mood>('pensativo');
	let flashMsg = $state<{ text: string; kind: 'boss' | 'good' | 'info'; until: number } | null>(null);
	let readout = $state<{ id: string; text: string; live: boolean; until: number } | null>(null);
	let snap = $state(blank());

	let canvas: HTMLCanvasElement | undefined = $state();
	let tagLayer: HTMLDivElement | undefined = $state();
	let world: World | null = null;
	let house: House | null = null;
	let raf = 0;
	let clock = 0;

	function blank() {
		return {
			time: 0,
			score: 0,
			done: 0,
			mistakes: 0,
			main: true,
			diff300: true,
			diff30: true,
			circuits: [] as House['circuits'],
			job: null as House['job'],
			hint: { key: 'n_wait', vars: {} } as ReturnType<House['hint']>
		};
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

	/** ids in the engine's messages become words */
	const words = (vars: Record<string, string | number> = {}) => {
		const v = { ...vars };
		if (typeof v.circuit === 'string') v.circuit = t[`c_${v.circuit}`] ?? v.circuit;
		if (typeof v.room === 'string') v.room = t[`r_${v.room}`] ?? v.room;
		return v;
	};

	function say(key: string, vars: Record<string, string | number> = {}, kind: 'boss' | 'good' | 'info' = 'info') {
		// the tester's answer shows next to the socket
		if (key === 't_live' || key === 't_dead') return;
		if (key === 's_job') {
			mood = 'pensativo';
			return;
		}
		flashMsg = { text: fill(t[key] ?? key, words(vars)), kind, until: clock + (kind === 'boss' ? 4.5 : 3) };
		mood = kind === 'boss' ? 'burlon' : kind === 'good' ? 'contento' : 'pensativo';
	}

	async function start() {
		phase = 'play';
		loading = !world;
		paused = false;
		panelOpen = false;
		parts = null;
		flashMsg = null;
		readout = null;
		helps = 0;
		helping = false;
		tool = 'hand';
		mood = 'pensativo';
		if (!world) {
			const { World } = await import('./world.ts');
			await new Promise((r) => requestAnimationFrame(r));
			world = new World(canvas!);
		}
		loading = false;
		house = new House((key, vars, kind) => say(key, vars, kind));
		if (import.meta.env.DEV) Object.assign(window, { __el: { house, world, onDevice, setTool: (x: Tool) => (tool = x), fitPart } });
		cancelAnimationFrame(raf);
		let last = performance.now();
		let lastSnap = 0;
		const loop = (now: number) => {
			const dt = Math.min(0.1, (now - last) / 1000);
			last = now;
			clock = now / 1000;
			if (!paused && house) house.step(dt);
			if (house && world) {
				world.sync(house, phase === 'play' && helping ? snap.hint.focus : undefined, hover, clock);
				placeTags();
				if (now - lastSnap > 120) {
					lastSnap = now;
					takeSnap();
					if (flashMsg && clock > flashMsg.until) {
						flashMsg = null;
						mood = 'pensativo';
					}
					if (readout && clock > readout.until) readout = null;
				}
				if (house.over) {
					takeSnap();
					phase = 'end';
					panelOpen = false;
					parts = null;
					mood = 'contento';
					return;
				}
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
	}

	function takeSnap() {
		if (!house) return;
		snap = {
			time: house.time,
			score: house.score,
			done: house.done,
			mistakes: house.mistakes,
			main: house.main,
			diff300: house.diff300,
			diff30: house.diff30,
			circuits: house.circuits.map((c) => ({ ...c })),
			job: house.job ? { ...house.job } : null,
			hint: house.hint()
		};
	}

	/** stuck? the mentor shows the next step, for a few seconds, and it costs points */
	function askHelp() {
		if (!house || phase !== 'play' || paused) return;
		helps++;
		house.score = Math.max(0, house.score - SCORE_HELP);
		const h = house.hint();
		flashMsg = { text: fill(t[h.key], words(h.vars)), kind: 'info', until: clock + 7 };
		mood = 'pensativo';
		helping = true;
		clearTimeout(helpTimer);
		helpTimer = setTimeout(() => (helping = false), 7000);
		takeSnap();
	}

	// ---------- acting ----------
	function onDevice(id: string) {
		if (!house) return;
		const r = house.use(tool, id);
		if (tool === 'tester') readout = { id, text: r === 'live' ? '230 V' : '0 V', live: r === 'live', until: clock + 2.2 };
		if (r === 'parts') {
			const fault = house.device(id).fault!;
			parts = { id, list: [...PARTS[fault]].sort(() => Math.random() - 0.5) };
		}
		takeSnap();
	}

	function fitPart(partId: string) {
		if (!house || !parts) return;
		if (house.fit(parts.id, partId)) parts = null;
		takeSnap();
	}

	function closeParts() {
		if (house && parts) house.closeParts(parts.id);
		parts = null;
	}

	function flip(which: 'main' | '300' | '30' | string) {
		if (!house) return;
		if (which === 'main') house.toggleMain();
		else if (which === '300') house.toggle300();
		else if (which === '30') house.toggle30();
		else house.toggleCircuit(which);
		takeSnap();
	}

	function onPointer(e: PointerEvent) {
		if (phase !== 'play' || paused || !world || parts) return;
		const hit = world.pick(e.clientX, e.clientY);
		if (!hit) return;
		if (hit.kind === 'panel') panelOpen = true;
		else onDevice(hit.id);
	}

	function onMove(e: PointerEvent) {
		if (phase !== 'play' || !world) return;
		hover = world.pick(e.clientX, e.clientY);
	}

	function onKey(e: KeyboardEvent) {
		if (phase !== 'play') return;
		if (e.key === ' ') {
			paused = !paused;
			e.preventDefault();
		}
		if (e.key === 'Escape') {
			if (parts) closeParts();
			else if (panelOpen) panelOpen = false;
			else paused = !paused;
		}
		const k = { '1': 'hand', '2': 'tester', '3': 'screwdriver', '&': 'hand', 'é': 'tester', '"': 'screwdriver' }[e.key] as Tool | undefined;
		if (k) tool = k;
		if (e.key === 't' || e.key === 'T') panelOpen = !panelOpen;
	}

	// ---------- labels in the 3D scene ----------
	function placeTags() {
		if (!tagLayer || !world || !house) return;
		for (const el of tagLayer.children as HTMLCollectionOf<HTMLElement>) {
			const id = el.dataset.at;
			if (!id) continue;
			let p: { x: number; y: number; z: number };
			if (id === 'panel') p = { x: 9, y: 3.7, z: -7.7 };
			else if (id.startsWith('room_')) {
				const r = { kitchen: [-9, -2], bath: [3, -1.6], garage: [9, -1], living: [-9, 1.6], bedroom: [5, 1.6] }[id.slice(5)]!;
				p = { x: r[0], y: 0.2, z: r[1] };
			} else {
				const d = house.device(id);
				p = { x: d.x, y: d.y + (d.kind === 'lamp' ? 0.9 : 0.6), z: d.z };
			}
			const s = world.project(p.x, p.y, p.z);
			el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
		}
	}

	// ---------- what to show ----------
	const tools = [
		{ id: 'hand' as const, Icon: Hand, label: t.hand, sub: t.hand_s, key: '1' },
		{ id: 'tester' as const, Icon: Zap, label: t.tester, sub: t.tester_s, key: '2' },
		{ id: 'screwdriver' as const, Icon: Wrench, label: t.screwdriver, sub: t.screwdriver_s, key: '3' }
	];
	/** the tool Mivo's tip asks for */
	const wantTool = $derived<Tool | null>(
		!helping ? null : ({ n_again: 'hand', n_look: 'hand', n_look_lamp: 'hand', n_vat: 'tester', n_fix: 'screwdriver' } as Record<string, Tool>)[snap.hint.key] ?? null
	);
	const focus = $derived(helping ? snap.hint.focus : undefined);
	const focusDevice = $derived(focus && focus !== 'panel' ? focus : null);
	const tip = $derived(flashMsg ? { text: flashMsg.text, kind: flashMsg.kind } : { text: snap.job ? t.n_idle : t.n_wait, kind: 'info' as const });
	const deviceName = (id: string) => {
		const d = house?.device(id);
		return d ? `${d.kind === 'lamp' ? t.lamp : t.socket} · ${t[`rm_${d.room}`]}` : '';
	};
	const rows = $derived([
		{ id: 'main', label: t.main, sub: '', on: snap.main, tripped: false, amps: '40 A' },
		{ id: '300', label: t.diff300, sub: t.diff300_s, on: snap.diff300, tripped: false, amps: '' },
		{ id: '30', label: t.diff30, sub: t.diff30_s, on: snap.diff30, tripped: !snap.diff30 && snap.job?.fault === 'humidity', amps: '' },
		...snap.circuits.map((c) => ({ id: c.id, label: t[`c_${c.id}`], sub: '', on: c.on, tripped: c.tripped, amps: `${c.amps} A` }))
	]);
	/** the switch Mivo wants you to flip */
	const wantSwitch = $derived.by(() => {
		const j = snap.job;
		if (!j || !house || !helping) return null;
		const d = house.device(j.device);
		if (snap.hint.key === 'n_tripped' || snap.hint.key === 'n_cut') return d.circuit;
		if (snap.hint.key === 'n_tripped30') return '30';
		if (snap.hint.key === 'n_rearm') {
			const c = snap.circuits.find((x) => x.id === d.circuit);
			if (!snap.main) return 'main';
			if (!snap.diff300) return '300';
			if (c?.wet && !snap.diff30) return '30';
			return d.circuit;
		}
		return null;
	});

	const rank = $derived(snap.score >= 750 ? t.rank_3 : snap.score >= 500 ? t.rank_2 : snap.score >= 250 ? t.rank_1 : t.rank_0);
	const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
	const points: [string, string, boolean][] = [
		[t.pt_done, `+${SCORE.done}`, true],
		[t.pt_fast, `+${SCORE.fast}`, true],
		[t.pt_live, `−${-SCORE.live}`, false],
		[t.pt_novat, `−${-SCORE.novat}`, false],
		[t.pt_part, `−${-SCORE.wrongPart}`, false],
		[t.pt_help, `−${SCORE_HELP}`, false]
	];

	const shareUrl = $derived(typeof location !== 'undefined' ? `${location.origin}${href('/jouer/electricien')}?defi=${snap.score}` : '');
</script>

<svelte:window onkeydown={onKey} />

<div class="relative h-dvh w-full overflow-hidden bg-[#F3D9B8] text-ink-dark">
	<canvas
		bind:this={canvas}
		onpointerdown={onPointer}
		onpointermove={onMove}
		class="absolute inset-0 block h-full w-full touch-none select-none {hover ? 'cursor-pointer' : ''}"
		aria-label={t.kicker}
	></canvas>

	<!-- labels on the scene -->
	<div bind:this={tagLayer} class="pointer-events-none absolute inset-0">
		{#if phase === 'play'}
			{#each ['kitchen', 'bath', 'garage', 'living', 'bedroom'] as r (r)}
				<span data-at="room_{r}" class="room max-sm:hidden absolute left-0 top-0">{t[`rm_${r}`]}</span>
			{/each}
			<button type="button" tabindex="-1" data-at="panel" onclick={() => (panelOpen = true)} class="tag max-sm:hidden pointer-events-auto absolute left-0 top-0 {focus === 'panel' ? 'hint' : ''}">
				<LayoutGrid size={14} strokeWidth={2.5} />{t.panel}
			</button>
			{#if focusDevice}
				<span data-at={focusDevice} class="tag hint absolute left-0 top-0">{deviceName(focusDevice)}</span>
			{/if}
			{#if readout}
				<span data-at={readout.id} class="volt absolute left-0 top-0 {readout.live ? 'live' : 'dead'}">{readout.text}</span>
			{/if}
		{/if}
	</div>

	<!-- top bar -->
	<div class="absolute inset-x-4 top-4 flex items-center gap-3 md:inset-x-6">
		<a href={href('/jouer/ville')} class="pill">←<span class="max-sm:hidden"> Mivo City</span></a>
		<a href={href('/')} class="font-name max-sm:hidden text-[28px] leading-none text-white drop-shadow-[0_3px_0_rgba(22,19,31,.3)]">mivo</a>
		{#if phase !== 'intro'}
			<div class="ml-auto flex items-center gap-2">
				<span class="pill"><Timer size={16} strokeWidth={2.5} />{mmss(Math.max(0, 120 - snap.time))}</span>
				<span class="pill bg-sun!"><Star size={16} strokeWidth={2.5} fill="currentColor" />{snap.score}</span>
				{#if phase === 'play'}<button type="button" onclick={() => (paused = !paused)} class="pill">{#if paused}<Play size={15} strokeWidth={2.5} fill="currentColor" /><span class="max-sm:hidden">{t.resume}</span>{:else}<Pause size={15} strokeWidth={2.5} fill="currentColor" /><span class="max-sm:hidden">{t.pause}</span>{/if}</button>{/if}
			</div>
		{/if}
	</div>

	{#if phase === 'play'}
		<!-- the customer on the phone -->
		{#if snap.job}
			{#key snap.job.client + snap.job.start}
				<div class="card call absolute left-4 top-20 max-w-[320px] md:left-6 max-sm:right-4 max-sm:py-2.5 max-sm:text-[14px]">
					<p class="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide opacity-60"><PhoneCall size={14} strokeWidth={2.5} />{t.client} · {snap.job.client}</p>
					<p class="font-semibold leading-snug">{t[snap.job.story]}</p>
				</div>
			{/key}
		{/if}

		<!-- the panel -->
		{#if panelOpen}
			<aside class="card panel absolute right-4 top-20 z-10 w-[300px] md:right-6 max-sm:inset-x-2 max-sm:w-auto max-sm:top-16">
				<div class="mb-2 flex items-center justify-between">
					<h2 class="flex items-center gap-2 text-lg font-bold"><LayoutGrid size={18} strokeWidth={2.5} />{t.panel}</h2>
					<button type="button" onclick={() => (panelOpen = false)} class="rounded-full p-1.5 hover:bg-paper" aria-label={t.close}><X size={18} strokeWidth={2.5} /></button>
				</div>
				{#each rows as r, i (r.id)}
					{#if i === 3}<hr class="my-2 border-dashed border-ink-dark/20" />{/if}
					<button type="button" onclick={() => flip(r.id)} class="sw {wantSwitch === r.id ? 'want' : ''}">
						<span class="flex flex-col text-left leading-tight">
							<b class="text-[15px]">{r.label}</b>
							<small class="text-[12px] font-semibold opacity-60">{[r.amps, r.sub].filter(Boolean).join(' · ')}{#if r.tripped}<span class="ml-1 font-bold text-[#E0243F] opacity-100">· {t.tripped}</span>{/if}</small>
						</span>
						<span class="lever {r.on ? 'on' : r.tripped ? 'trip' : 'off'}"><span></span>{r.on ? t.on : t.off}</span>
					</button>
				{/each}
			</aside>
		{/if}

		<!-- parts -->
		{#if parts}
			<div class="absolute inset-0 grid place-items-center bg-[#16131F]/35 p-6">
				<div class="surface flex w-full max-w-sm flex-col gap-2 rounded-[24px] p-5">
					<div class="mb-1 flex items-center justify-between">
						<h2 class="text-xl font-bold">{t.parts}</h2>
						<button type="button" onclick={closeParts} class="rounded-full p-1.5 hover:bg-paper" aria-label={t.close}><X size={18} strokeWidth={2.5} /></button>
					</div>
					{#each parts.list as p (p.id)}
						<button type="button" onclick={() => fitPart(p.id)} class="rounded-2xl bg-paper px-4 py-3 text-left font-semibold hover:bg-sun">{t[`p_${p.id}`]}</button>
					{/each}
				</div>
			</div>
		{/if}

		<!-- tools -->
		<div class="absolute inset-x-2 bottom-2 grid grid-cols-4 items-end gap-2 sm:inset-x-auto sm:bottom-4 sm:right-4 sm:flex md:bottom-6 md:right-6">
			<button type="button" onclick={() => (panelOpen = !panelOpen)} class="toolbtn {focus === 'panel' && !panelOpen ? 'want' : ''} {panelOpen ? 'sel' : ''}">
				<Power size={24} strokeWidth={2.4} />
				<b>{t.panel}</b>
				<kbd>T</kbd>
			</button>
			{#each tools as x (x.id)}
				<button type="button" onclick={() => (tool = x.id)} class="toolbtn {tool === x.id ? 'sel' : ''} {wantTool === x.id && tool !== x.id ? 'want' : ''}" aria-pressed={tool === x.id}>
					<x.Icon size={24} strokeWidth={2.4} />
					<b>{x.label}</b>
					<small>{x.sub}</small>
					<kbd>{x.key}</kbd>
				</button>
			{/each}
		</div>

		<!-- Mivo's tip -->
		<div class="tip absolute bottom-28 left-4 flex max-w-[min(560px,calc(100%-2rem))] items-center gap-4 rounded-[24px] p-4 pr-6 lg:bottom-6 lg:left-6 max-sm:inset-x-2 max-sm:left-2 max-sm:max-w-none max-sm:p-3 {tip.kind === 'boss' ? 'bg-[#FFE3E8]' : tip.kind === 'good' ? 'bg-[#E3F9EA]' : 'bg-white'}">
			<span class="w-16 shrink-0 max-sm:w-11"><Mivo {mood} size={64} float={false} /></span>
			{#key tip.text}<p class="say max-sm:text-[15px] text-lg font-bold leading-snug md:text-xl">{tip.text}</p>{/key}
			{#if snap.job}
				<button type="button" onclick={askHelp} class="help ml-auto flex shrink-0 flex-col items-center rounded-2xl bg-paper px-3 py-2 text-center leading-tight hover:bg-sun">
					<LifeBuoy size={20} strokeWidth={2.4} /><b class="text-[12px]">{t.help}</b><small class="text-[11px] font-semibold opacity-60">{t.help_s}</small>
				</button>
			{/if}
		</div>

		{#if paused}
			<button type="button" onclick={() => (paused = false)} class="absolute inset-0 grid place-items-center bg-[#16131F]/40 font-display text-5xl text-white"><span class="flex items-center gap-4"><Play size={44} fill="currentColor" />{t.resume}</span></button>
		{/if}
		{#if loading}
			<div class="absolute inset-0 grid place-items-center bg-[#F3D9B8] text-2xl font-bold">{t.loading}</div>
		{/if}
	{/if}

	{#if phase === 'intro'}
		<div class="absolute inset-0 overflow-y-auto bg-blue px-4 pb-10 pt-24 text-white md:px-6">
			<div class="mx-auto grid max-w-[1200px] items-center gap-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
				<div class="flex flex-col gap-6">
					{#if defi}<p class="self-start rounded-full bg-sun px-4 py-2 font-bold text-ink-dark">{{ fr: `Un pote te défie : ${defi} points. Tu fais mieux ?`, nl: `Een vriend daagt je uit: ${defi} punten. Doe jij beter?`, en: `A friend challenges you: ${defi} points. Can you beat it?` }[locale]}</p>{/if}
					<p class="font-semibold opacity-85">{t.stage} · {t.kicker}</p>
					<h1 class="text-5xl leading-[1.02] md:text-7xl">{t.title}</h1>
					<p class="max-w-xl text-lg leading-relaxed opacity-90 md:text-xl">{t.intro}</p>
					<p class="max-w-xl text-lg font-semibold leading-relaxed">{t.think}</p>
					<div>
						<p class="mb-2 text-sm font-bold uppercase tracking-wide opacity-75">{t.gear}</p>
						<ul class="grid gap-3 sm:grid-cols-2">
							{#each [[t.hand, t.g_hand, Hand], [t.tester, t.g_tester, Zap], [t.screwdriver, t.g_screw, Wrench], [t.panel, t.g_panel, LayoutGrid]] as const as [h, sub, Icon] (h)}
								<li class="flex items-center gap-3 rounded-[20px] bg-white/12 p-4">
									<Icon size={26} strokeWidth={2.2} class="shrink-0" />
									<span class="flex flex-col"><b class="text-lg leading-tight">{h}</b><span class="text-[15px] leading-snug opacity-90">{sub}</span></span>
								</li>
							{/each}
						</ul>
					</div>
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
				<h2 class="text-3xl">{t.end_stage}</h2>
				<p class="font-name! text-6xl">{snap.score}</p>
				<p class="rounded-full bg-sun px-4 py-1 font-bold">{rank}</p>
				<div class="grid w-full grid-cols-3 gap-2 text-center">
					{#each [[snap.done, t.done], [snap.mistakes, t.mistakes], [helps, t.helps]] as [n, l] (l)}
						<div class="rounded-2xl bg-paper p-2"><p class="font-name! text-2xl">{n}</p><p class="text-[12px] font-semibold text-muted">{l}</p></div>
					{/each}
				</div>
				<MivoReveal job="electricien" score={snap.score} good={snap.score >= 450 && snap.mistakes <= 2} />
				<ShareSheet text={fill(t.share_text, { score: snap.score })} url={shareUrl} />
				<div class="grid w-full grid-cols-2 gap-2">
					<button type="button" onclick={start} class="btn-secondary rounded-full px-4 py-3 font-bold">{t.again}</button>
					<a href={href('/jouer/ville')} class="btn-secondary flex items-center justify-center rounded-full px-4 py-3 font-bold">Mivo City</a>
				</div>
				<div class="w-full rounded-2xl bg-paper p-4 text-left">
					<p class="mb-2 font-bold">{t.debrief}</p>
					<ol class="flex flex-col gap-1.5 text-[14px] leading-snug">
						{#each [[t.step_1, t.step_1_s], [t.step_2, t.step_2_s], [t.step_3, t.step_3_s], [t.step_4, t.step_4_s]] as [h, sub], i (h)}
							<li><b>{i + 1}. {h}</b> · {sub}</li>
						{/each}
					</ol>
				</div>
				<div class="mt-2 rounded-2xl bg-paper p-4 text-left text-[14px] leading-relaxed">
					<b>{t.real}</b> · {t.real_text}
					<a href={href(JOB_PAGE)} class="mt-1 block font-bold underline underline-offset-4">{t.studies} →</a>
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
	.card {
		background: rgba(255, 255, 255, 0.96);
		border-radius: 18px;
		padding: 14px;
		box-shadow: 0 5px 0 rgba(22, 19, 31, 0.2);
	}
	.call {
		animation: ring 600ms ease both;
	}
	.panel {
		animation: rise 220ms ease both;
	}
	.sw {
		display: flex;
		width: 100%;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		margin-top: 6px;
		padding: 8px 10px;
		border-radius: 12px;
		background: #f4f2ee;
		border: 3px solid transparent;
	}
	.sw.want {
		border-color: #ffe14d;
		animation: glow 1s ease-in-out infinite;
	}
	.lever {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-width: 74px;
		justify-content: center;
		border-radius: 8px;
		padding: 6px 8px;
		font-size: 12px;
		font-weight: 800;
		color: #fff;
		box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.2);
	}
	.lever span {
		width: 8px;
		height: 8px;
		border-radius: 99px;
		background: #fff;
	}
	.lever.on {
		background: #1f9d55;
	}
	.lever.off {
		background: #7d838c;
	}
	.lever.trip {
		background: #e0243f;
	}
	.toolbtn {
		position: relative;
		display: flex;
		width: 108px;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		padding: 12px 8px 10px;
		border-radius: 18px;
		background: rgba(255, 255, 255, 0.96);
		border: 3px solid transparent;
		box-shadow: 0 5px 0 rgba(22, 19, 31, 0.2);
		text-align: center;
		transition: translate 120ms ease;
	}
	@media (max-width: 639px) {
		.toolbtn {
			width: auto;
			padding: 10px 4px 8px;
		}
		.toolbtn small,
		.toolbtn kbd {
			display: none;
		}
		.toolbtn b {
			font-size: 12px !important;
			line-height: 1.1;
		}
		.pill {
			padding: 8px 12px;
		}
	}
	.toolbtn b {
		font-size: 14px;
	}
	.toolbtn small {
		font-size: 11px;
		font-weight: 600;
		opacity: 0.6;
		line-height: 1.15;
	}
	.toolbtn kbd {
		position: absolute;
		right: 8px;
		top: 6px;
		font-size: 10px;
		font-weight: 800;
		opacity: 0.45;
	}
	.toolbtn.sel {
		background: #ffe14d;
		border-color: #16131f;
		translate: 0 -4px;
	}
	.toolbtn.want {
		border-color: #ffe14d;
		animation: bob 0.9s ease-in-out infinite;
	}
	.tag {
		display: flex;
		align-items: center;
		gap: 6px;
		background: #16131f;
		color: #fff;
		font-size: 13px;
		font-weight: 700;
		padding: 5px 10px;
		border-radius: 10px;
		white-space: nowrap;
		will-change: transform;
	}
	.tag.hint {
		background: #ffe14d;
		color: #16131f;
		outline: 3px solid #16131f;
		animation: bob 0.9s ease-in-out infinite;
	}
	.room {
		background: rgba(255, 255, 255, 0.78);
		color: #16131f;
		font-size: 12px;
		font-weight: 800;
		padding: 2px 8px;
		border-radius: 8px;
		white-space: nowrap;
		will-change: transform;
	}
	.volt {
		font-family: ui-monospace, monospace;
		font-size: 18px;
		font-weight: 900;
		padding: 4px 10px;
		border-radius: 10px;
		color: #fff;
		margin-top: -34px;
		box-shadow: 0 4px 0 rgba(22, 19, 31, 0.25);
		will-change: transform;
	}
	.volt.live {
		background: #e0243f;
	}
	.volt.dead {
		background: #1f9d55;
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
	@keyframes glow {
		50% {
			background: #fff7c2;
		}
	}
	@keyframes ring {
		0% {
			opacity: 0;
			transform: translateX(-12px) rotate(-2deg);
		}
		40% {
			transform: rotate(1.5deg);
		}
		70% {
			transform: rotate(-1deg);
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
		.toolbtn.want,
		.sw.want,
		.call,
		.say,
		.result {
			animation: none;
		}
	}
</style>
