<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { getProfession, type Locale } from '#lib/data/professions.ts';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { Navigation, DoorOpen, Lock, X, MousePointerClick } from '@lucide/svelte';
	import { text, BUILDINGS } from './text.ts';
	import type { WalkCity } from './walk.ts';
	import { DOORS } from './walk.ts';

	const locale = getLocale() as Locale;
	const t = text[locale];
	const href = (path: string) => resolve(localizeHref(path) as Path);

	let canvas: HTMLCanvasElement | undefined = $state();
	let ready = $state(false);
	let door = $state<string | null>(null);
	let talk = $state<{ id: string; x: number; y: number } | null>(null);
	let arrow = $state(0);
	let me = $state({ x: -999, y: -999 });
	let soonMsg = $state(false);
	let hintGone = $state(false);
	let city: WalkCity | null = null;

	const job = (id: string) => getProfession(BUILDINGS[id].job)?.text[locale].name ?? '';
	const isOpen = (id: string) => !!BUILDINGS[id].href;

	onMount(() => {
		let raf = 0;
		let alive = true;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const onResize = () => city?.resize();
		const onKey = (e: KeyboardEvent, down: boolean) => {
			if (!city) return;
			if (down && (e.key === 'Enter' || e.key === 'e' || e.key === 'E') && door) {
				enter(door);
				return;
			}
			if (city.setKey(e.code, down)) {
				e.preventDefault();
				hintGone = true;
			}
		};
		const kd = (e: KeyboardEvent) => onKey(e, true);
		const ku = (e: KeyboardEvent) => onKey(e, false);
		(async () => {
			const { WalkCity } = await import('./walk.ts');
			if (!alive || !canvas) return;
			city = new WalkCity(canvas, progress.mivoType?.id ?? 'mivo-contento-ninguno');
			for (const id of Object.keys(BUILDINGS)) if (isOpen(id)) city.open.add(id);
			ready = true;
			let last = performance.now();
			const loop = (now: number) => {
				const dt = Math.min(0.1, (now - last) / 1000);
				last = now;
				city!.frame(dt, reduced);
				const d = city!.nearDoor();
				if (d !== door) {
					door = d;
					soonMsg = false;
				}
				me = city!.project(city!.pos.x, 5.4, city!.pos.z);
				const w = city!.nearWalker();
				if (w && !d) {
					const s = city!.project(w.spr.position.x, w.spr.position.y + 2.6, w.spr.position.z);
					talk = { id: w.id, x: s.x, y: s.y };
				} else talk = null;
				// the compass points to the open airport
				const a = DOORS.airport;
				const dx = a.x - city!.pos.x;
				const dz = a.z - city!.pos.z;
				arrow = (Math.atan2(dx - dz, -(dx + dz)) * 180) / Math.PI;
				raf = requestAnimationFrame(loop);
			};
			raf = requestAnimationFrame(loop);
		})();
		window.addEventListener('resize', onResize);
		window.addEventListener('keydown', kd);
		window.addEventListener('keyup', ku);
		return () => {
			alive = false;
			cancelAnimationFrame(raf);
			window.removeEventListener('resize', onResize);
			window.removeEventListener('keydown', kd);
			window.removeEventListener('keyup', ku);
			city?.dispose();
		};
	});

	function enter(id: string) {
		const to = BUILDINGS[id].href;
		if (!to) {
			soonMsg = true;
			return;
		}
		goto(href(to));
	}

	function onPointer(e: PointerEvent) {
		if (!city) return;
		hintGone = true;
		// clicking a building walks you to its door
		const b = city.hover(e.clientX, e.clientY);
		if (b) city.walkToDoor(b);
		else city.goTo(e.clientX, e.clientY);
		city.clearHover();
	}
</script>

<div class="relative h-dvh w-full overflow-hidden bg-[#BFE3F5] text-ink-dark">
	<canvas bind:this={canvas} onpointerdown={onPointer} class="absolute inset-0 block h-full w-full touch-none select-none transition-opacity duration-700 {ready ? 'opacity-100' : 'opacity-0'}" aria-label="Mivo City"></canvas>

	<!-- top bar -->
	<div class="absolute inset-x-4 top-4 flex items-center gap-3 md:inset-x-6">
		<a href={href('/')} class="pill"><X size={16} strokeWidth={2.5} />{t.exit}</a>
		<a href={href('/')} class="font-name text-[28px] leading-none">mivo</a>
		<span class="pill ml-auto"><span class="inline-block transition-transform" style="transform: rotate({arrow}deg)"><Navigation size={16} strokeWidth={2.5} fill="currentColor" /></span>{t.goal}</span>
	</div>

	{#if ready}<span class="me pointer-events-none absolute left-0 top-0" style="transform: translate({me.x}px, {me.y}px) translate(-50%, -100%)">{t.you}</span>{/if}

	<!-- someone to talk to -->
	{#if talk}
		{#key talk.id}
			<div class="bubble pointer-events-none absolute left-0 top-0" style="transform: translate({talk.x}px, {talk.y}px) translate(-50%, -100%)">{t[`say_${talk.id}`] ?? t.say_zaza}</div>
		{/key}
	{/if}

	<!-- at a door -->
	{#if door}
		<div class="door absolute bottom-6 left-1/2 flex w-[min(92vw,440px)] -translate-x-1/2 items-center gap-4 rounded-[24px] bg-white p-4 pr-5">
			<span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl {isOpen(door) ? 'bg-[#34D17A] text-white' : 'bg-[#ECEAF2] text-[#6b6878]'}">
				{#if isOpen(door)}<DoorOpen size={24} strokeWidth={2.4} />{:else}<Lock size={22} strokeWidth={2.4} />{/if}
			</span>
			<div class="flex-1">
				<p class="text-xs font-bold uppercase tracking-wide opacity-60">{t[door]}</p>
				<p class="text-lg font-bold leading-tight">{job(door)}</p>
				{#if soonMsg || !isOpen(door)}<p class="text-[13px] text-[#6b6878]">{t.soon_s}</p>{/if}
			</div>
			{#if isOpen(door)}
				<button type="button" onclick={() => enter(door!)} class="btn-primary shrink-0 rounded-full px-5 py-3 font-bold">{t.enter} ↵</button>
			{:else}
				<span class="shrink-0 rounded-full bg-[#ECEAF2] px-4 py-2 text-sm font-bold text-[#6b6878]">{t.soon}</span>
			{/if}
		</div>
	{:else if !hintGone && ready}
		<p class="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white/90 px-5 py-2.5 text-sm font-bold"><MousePointerClick size={16} strokeWidth={2.5} />{t.walk_hint}</p>
	{/if}
</div>

<style>
	.pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: rgba(255, 255, 255, 0.94);
		border-radius: 999px;
		padding: 9px 16px;
		font-weight: 700;
		font-size: 15px;
		box-shadow: 0 4px 0 rgba(22, 19, 31, 0.22);
		white-space: nowrap;
	}
	.me {
		background: #ffe14d;
		border-radius: 999px;
		padding: 2px 10px;
		font-weight: 800;
		font-size: 12px;
		outline: 2px solid #16131f;
		will-change: transform;
	}
	.bubble {
		max-width: 240px;
		background: #fff;
		border-radius: 16px;
		padding: 8px 12px;
		font-weight: 700;
		font-size: 14px;
		line-height: 1.3;
		box-shadow: 0 4px 0 rgba(22, 19, 31, 0.2);
		animation: pop 220ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
		will-change: transform;
	}
	.door {
		box-shadow: 0 6px 0 rgba(22, 19, 31, 0.25);
		animation: up 260ms cubic-bezier(0.3, 1.4, 0.5, 1) both;
	}
	@keyframes pop {
		from {
			opacity: 0;
			scale: 0.8;
		}
	}
	@keyframes up {
		from {
			opacity: 0;
			translate: 0 16px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bubble,
		.door {
			animation: none;
		}
	}
</style>
