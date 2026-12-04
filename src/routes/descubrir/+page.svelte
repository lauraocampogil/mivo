<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { professions, type Locale, type Trait } from '#lib/data/professions.ts';
	import { getSimulation } from '#lib/data/simulations.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const locale = getLocale() as Locale;

	const traitLabel: Record<Trait, () => string> = {
		people: m.trait_people,
		hands: m.trait_hands,
		ideas: m.trait_ideas,
		create: m.trait_create
	};
	const likeLines = [m.mivo_like_1, m.mivo_like_2, m.mivo_like_3];
	const skipLines = [m.mivo_skip_1, m.mivo_skip_2, m.mivo_skip_3];
	const pick = (lines: (() => string)[]) => lines[Math.floor(Math.random() * lines.length)]();

	const current = $derived(progress.remaining[0]);
	const done = $derived(professions.length - progress.remaining.length);

	let mivoLine = $state<string>(m.mivo_start());
	let mivoMood = $state<Mood>('burlon');

	// swipe
	let dx = $state(0);
	let dragging = $state(false);
	let leaving = $state<0 | 1 | -1>(0);
	let startX = 0;

	function decide(dir: 1 | -1) {
		if (!current || leaving) return;
		const id = current.id;
		leaving = dir;
		mivoLine = dir === 1 ? pick(likeLines) : pick(skipLines);
		mivoMood = dir === 1 ? 'contento' : 'burlon';
		setTimeout(() => {
			if (dir === 1) progress.like(id);
			else progress.skip(id);
			leaving = 0;
			dx = 0;
		}, 220);
	}

	function onDown(e: PointerEvent) {
		if (leaving || (e.target as HTMLElement).closest('a, button')) return;
		dragging = true;
		startX = e.clientX;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}
	function onMove(e: PointerEvent) {
		if (dragging) dx = e.clientX - startX;
	}
	function onUp() {
		if (!dragging) return;
		dragging = false;
		if (dx > 90) decide(1);
		else if (dx < -90) decide(-1);
		else dx = 0;
	}
	function onKey(e: KeyboardEvent) {
		if (e.key === 'ArrowRight') decide(1);
		if (e.key === 'ArrowLeft') decide(-1);
	}

	const cardTransform = $derived(
		leaving
			? `translateX(${leaving * 140}%) rotate(${leaving * 18}deg)`
			: `translateX(${dx}px) rotate(${dx / 18}deg)`
	);
</script>

<svelte:window onkeydown={onKey} />

<section class="grid flex-1 gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:gap-12">
	<div class="flex items-end gap-4 md:sticky md:top-8 md:flex-col md:items-start md:self-start">
		<div class="w-24 shrink-0 md:w-64"><Mivo mood={mivoMood} size={256} /></div>
		<p class="card mb-3 flex-1 rounded-3xl rounded-bl-md px-5 py-4 text-base font-semibold leading-snug md:mb-0 md:rounded-bl-3xl md:rounded-tl-md md:text-xl" aria-live="polite">
			{mivoLine}
		</p>
	</div>

	<div class="flex flex-col gap-4">
	{#if current}
		{@const t = current.text[locale]}
		{@const sim = getSimulation(current.id)}
		<p class="text-sm font-semibold text-muted">{m.deck_counter({ done: done + 1, total: professions.length })}</p>

		<article
			class="card relative flex min-h-[460px] touch-pan-y select-none flex-col gap-5 rounded-[32px] p-7 md:p-9"
			style="transform: {cardTransform}; transition: {dragging ? 'none' : 'transform 220ms ease'};"
			onpointerdown={onDown}
			onpointermove={onMove}
			onpointerup={onUp}
			onpointercancel={onUp}
		>
			<div class="flex flex-wrap gap-2">
				{#each current.traits as trait (trait)}
					<span class="chip rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide">{traitLabel[trait]()}</span>
				{/each}
			</div>

			<h2 class="text-4xl font-extrabold leading-tight tracking-tight">{t.name}</h2>
			<p class="text-xl leading-snug text-muted">{t.tagline}</p>

			<div class="flex flex-col gap-2">
				<h3 class="text-xs font-bold uppercase tracking-widest text-sun">{m.deck_day()}</h3>
				<ul class="flex flex-col gap-1.5">
					{#each t.day as line (line)}
						<li class="flex gap-2 text-base leading-snug"><span aria-hidden="true" class="text-sun">•</span>{line}</li>
					{/each}
				</ul>
			</div>

			<div class="mt-auto flex flex-col gap-1">
				<h3 class="text-xs font-bold uppercase tracking-widest text-sun">{m.deck_studies()}</h3>
				<p class="text-base leading-snug">{t.studies}</p>
			</div>

			{#if sim}
				<a href={href(`/simulacion/${sim.id}`)} class="btn-primary self-start rounded-full px-5 py-3 text-sm font-bold">{m.try_sim()} →</a>
			{:else if current.simulation}
				<span class="self-start rounded-full border border-line px-4 py-2 text-xs font-bold uppercase tracking-wide text-muted">{m.sim_soon()}</span>
			{/if}
		</article>

		<div class="grid grid-cols-2 gap-3">
			<button type="button" onclick={() => decide(-1)} class="btn-secondary rounded-full px-4 py-4 text-base font-bold">
				{m.deck_skip()}
			</button>
			<button type="button" onclick={() => decide(1)} class="btn-primary rounded-full px-4 py-4 text-base font-bold">
				{m.deck_like()}
			</button>
		</div>
	{:else}
		<div class="card flex flex-1 flex-col items-center justify-center gap-4 rounded-[32px] p-10 text-center">
			<h2 class="text-3xl font-extrabold tracking-tight">{m.deck_done_title()}</h2>
			<p class="text-lg text-muted">{m.deck_done_sub()}</p>
			<a href={href('/mapa')} class="btn-primary rounded-full px-7 py-4 text-lg font-bold">{m.deck_done_cta()}</a>
			<button type="button" onclick={() => progress.resetDeck()} class="text-sm font-semibold text-muted underline">
				{m.deck_restart()}
			</button>
		</div>
	{/if}
	</div>
</section>
