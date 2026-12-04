<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { professions, type Locale, type Trait } from '#lib/data/professions.ts';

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
		if (leaving) return;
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

<section class="flex flex-1 flex-col gap-4">
	<div class="flex items-end gap-3">
		<Mivo mood={mivoMood} aura={progress.data.aura} size={84} />
		<p class="glass mb-3 flex-1 rounded-3xl rounded-bl-md px-4 py-3 text-[15px] font-semibold leading-snug" aria-live="polite">
			{mivoLine}
		</p>
	</div>

	{#if current}
		{@const t = current.text[locale]}
		<p class="text-center text-sm font-semibold text-muted">{m.deck_counter({ done: done + 1, total: professions.length })}</p>

		<article
			class="glass relative flex flex-1 touch-pan-y select-none flex-col gap-4 rounded-[32px] p-6"
			style="transform: {cardTransform}; transition: {dragging ? 'none' : 'transform 220ms ease'};"
			onpointerdown={onDown}
			onpointermove={onMove}
			onpointerup={onUp}
			onpointercancel={onUp}
		>
			<div class="flex flex-wrap gap-2">
				{#each current.traits as trait (trait)}
					<span class="rounded-full bg-white/70 px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent">{traitLabel[trait]()}</span>
				{/each}
				{#if current.simulation}
					<span class="rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">{m.deck_sim_badge()}</span>
				{/if}
			</div>

			<h2 class="text-3xl font-extrabold leading-tight tracking-tight">{t.name}</h2>
			<p class="text-lg leading-snug text-muted">{t.tagline}</p>

			<div class="flex flex-col gap-2">
				<h3 class="text-xs font-bold uppercase tracking-widest text-accent">{m.deck_day()}</h3>
				<ul class="flex flex-col gap-1.5">
					{#each t.day as line (line)}
						<li class="flex gap-2 text-[15px] leading-snug"><span aria-hidden="true" class="text-accent">•</span>{line}</li>
					{/each}
				</ul>
			</div>

			<div class="mt-auto flex flex-col gap-1">
				<h3 class="text-xs font-bold uppercase tracking-widest text-accent">{m.deck_studies()}</h3>
				<p class="text-[15px] leading-snug">{t.studies}</p>
			</div>
		</article>

		<div class="grid grid-cols-2 gap-3">
			<button type="button" onclick={() => decide(-1)} class="glass rounded-full px-4 py-4 text-base font-bold">
				{m.deck_skip()}
			</button>
			<button type="button" onclick={() => decide(1)} class="btn-primary rounded-full px-4 py-4 text-base font-bold">
				{m.deck_like()}
			</button>
		</div>
	{:else}
		<div class="flex flex-1 flex-col items-center justify-center gap-4 text-center">
			<h2 class="text-3xl font-extrabold tracking-tight">{m.deck_done_title()}</h2>
			<p class="text-lg text-muted">{m.deck_done_sub()}</p>
			<a href={href('/mapa')} class="btn-primary w-full rounded-full px-6 py-4 text-lg font-bold">{m.deck_done_cta()}</a>
			<button type="button" onclick={() => progress.reset()} class="text-sm font-semibold text-muted underline">
				{m.deck_restart()}
			</button>
		</div>
	{/if}
</section>
