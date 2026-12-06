<script lang="ts">
	import { Plane, Play, MousePointerClick, Footprints } from '@lucide/svelte';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import { getProfession, type Locale } from '#lib/data/professions.ts';
	import Words from '#lib/components/Words.svelte';
	import { text, BUILDINGS } from './text.ts';
	import { progress } from '#lib/state/progress.svelte.ts';
	import type { City } from './world.ts';

	const locale = getLocale() as Locale;
	const t = text[locale];
	const href = (path: string) => resolve(localizeHref(path) as Path);

	let canvas: HTMLCanvasElement | undefined = $state();
	let hovered = $state<string | null>(null);
	let card = $state({ x: 0, y: 0 });
	let pin = $state({ x: -999, y: -999 });
	let nudge = $state(0);
	let ready = $state(false);
	let city: City | null = null;

	const job = (id: string) => getProfession(BUILDINGS[id].job)?.text[locale].name ?? '';
	const isOpen = (id: string) => !!BUILDINGS[id].href;
	const ORDER = ['airport', 'site', 'bakery', 'hospital', 'workshop', 'studio', 'school', 'office'];
	/** the next building to play: the first one you haven't played yet */
	const next = $derived(ORDER.find((id) => !progress.playedIds.includes(BUILDINGS[id].job)) ?? 'airport');
	const fillT = (str: string, v: Record<string, string>) => str.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

	onMount(() => {
		let raf = 0;
		let alive = true;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const onResize = () => city?.resize();
		(async () => {
			const { City } = await import('./world.ts');
			if (!alive || !canvas) return;
			city = new City(canvas);
			for (const id of Object.keys(BUILDINGS)) if (isOpen(id)) city.open.add(id);
			ready = true;
			let last = performance.now();
			const loop = (now: number) => {
				const dt = Math.min(0.1, (now - last) / 1000);
				last = now;
				city!.frame(dt, reduced);
				pin = city!.labelPos(next);
				if (hovered) card = city!.labelPos(hovered);
				raf = requestAnimationFrame(loop);
			};
			raf = requestAnimationFrame(loop);
		})();
		window.addEventListener('resize', onResize);
		return () => {
			alive = false;
			cancelAnimationFrame(raf);
			window.removeEventListener('resize', onResize);
			city?.dispose();
		};
	});

	function onMove(e: PointerEvent) {
		if (!city) return;
		hovered = city.hover(e.clientX, e.clientY);
	}

	function enter(id: string) {
		const to = BUILDINGS[id].href;
		if (!to) {
			// a little shake on the "soon" card
			nudge++;
			return;
		}
		city?.diveInto(id);
		setTimeout(() => goto(href(to)), 650);
	}

	function onClick(e: PointerEvent) {
		if (!city) return;
		const id = city.hover(e.clientX, e.clientY);
		hovered = id;
		if (id) enter(id);
	}
</script>

<section class="city relative h-[100svh] min-h-[620px] w-full overflow-hidden">
	<canvas
		bind:this={canvas}
		onpointermove={onMove}
		onpointerleave={() => {
			hovered = null;
			city?.clearHover();
		}}
		onpointerdown={onClick}
		class="absolute inset-0 block h-full w-full touch-manipulation transition-opacity duration-700 {ready ? 'opacity-100' : 'opacity-0'} {hovered ? 'cursor-pointer' : ''}"
		aria-label="Mivo City"
	></canvas>

	<!-- headline in the sky -->
	<div class="pointer-events-none absolute inset-x-0 top-0 px-5 pt-28 md:px-14 md:pt-36">
		<div class="pointer-events-auto max-w-[540px]">
			<h1 class="text-[44px] leading-[1.02] text-ink-dark md:text-[68px]"><Words text={m.hero_q()} /></h1>
			<p class="fade mt-4 max-w-[480px] text-lg leading-relaxed text-[#2b2834] md:text-xl" style="animation-delay:600ms">{t.sub}</p>
			<div class="fade mt-7 flex flex-col items-start gap-3" style="animation-delay:800ms">
				<a href={href('/jouer/ville')} class="go inline-flex items-center gap-2.5 rounded-full bg-blue px-7 py-4 text-lg font-bold text-white"><Footprints size={20} strokeWidth={2.5} />{t.enter_city} →</a>
				<button type="button" onclick={() => enter(next)} class="inline-flex items-center gap-2 text-[15px] font-bold text-[#2b2834] underline underline-offset-4"><Play size={15} strokeWidth={2.5} fill="currentColor" />{fillT(t.play_job, { job: job(next) })}</button>
			</div>
		</div>
	</div>

	<!-- the open building always calls you -->
	{#if ready && hovered !== next}
		<button type="button" onclick={() => enter(next)} class="beckon absolute left-0 top-0" style="transform: translate({pin.x}px, {pin.y}px) translate(-50%, -100%)">
			{job(next)} · <Play size={14} strokeWidth={3} fill="currentColor" />{t.play}
		</button>
	{/if}

	<!-- hover card -->
	{#if hovered}
		{#key hovered + nudge}
			<div class="card pointer-events-none absolute left-0 top-0 {nudge && !isOpen(hovered) ? 'shake' : ''}" style="transform: translate({card.x}px, {card.y}px) translate(-50%, -100%)">
				<p class="text-xs font-bold uppercase tracking-wide opacity-60">{t[hovered]}</p>
				<p class="text-lg font-bold leading-tight">{job(hovered)}</p>
				{#if isOpen(hovered)}
					<span class="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#1F9D55] px-3 py-1 text-sm font-bold text-white"><Play size={12} strokeWidth={3} fill="currentColor" />{t.play}</span>
				{:else}
					<span class="mt-1 inline-block rounded-full bg-[#ECEAF2] px-3 py-1 text-sm font-bold text-[#6b6878]">{t.soon}</span>
					<p class="mt-1 text-[13px] text-[#6b6878]">{t.soon_s}</p>
				{/if}
			</div>
		{/key}
	{/if}

	<div class="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-blue"></div>

	{#if ready && !hovered}
		<p class="hint pointer-events-none absolute bottom-8 right-6 inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-bold text-ink-dark"><MousePointerClick size={16} strokeWidth={2.5} />{t.hint}</p>
	{/if}
</section>

<style>
	.city {
		background: linear-gradient(#bfe3f5, #d8eef9 55%, #bfe3f5);
	}
	.go {
		box-shadow: 0 6px 0 #16131f;
		transition: transform 120ms, box-shadow 120ms;
	}
	.go:hover {
		transform: translateY(2px);
		box-shadow: 0 4px 0 #16131f;
	}
	.beckon {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: #ffe14d;
		color: #16131f;
		font-weight: 800;
		font-size: 15px;
		padding: 8px 14px;
		border-radius: 14px;
		outline: 3px solid #16131f;
		box-shadow: 0 5px 0 rgba(22, 19, 31, 0.3);
		animation: bob 1.4s ease-in-out infinite;
		will-change: transform;
	}
	.card {
		min-width: 190px;
		background: #fff;
		color: #16131f;
		border-radius: 18px;
		padding: 12px 16px;
		box-shadow: 0 6px 0 rgba(22, 19, 31, 0.22);
		animation: pop 220ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
		will-change: transform;
	}
	.shake {
		animation: shake 360ms ease both;
	}
	.hint {
		animation: fadein 600ms 2s both;
	}
	.fade {
		animation: rise 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	@keyframes bob {
		50% {
			translate: 0 -6px;
		}
	}
	@keyframes pop {
		from {
			opacity: 0;
			scale: 0.85;
		}
	}
	@keyframes shake {
		25% {
			translate: -6px 0;
		}
		50% {
			translate: 6px 0;
		}
		75% {
			translate: -3px 0;
		}
	}
	@keyframes fadein {
		from {
			opacity: 0;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.beckon,
		.card,
		.shake,
		.hint,
		.fade {
			animation: none;
		}
	}
</style>
