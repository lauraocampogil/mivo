<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo from '#lib/components/Mivo.svelte';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { professions, type Locale, type Trait } from '#lib/data/professions.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const locale = getLocale() as Locale;

	const traits: { key: Trait; label: () => string }[] = [
		{ key: 'people', label: m.trait_people },
		{ key: 'hands', label: m.trait_hands },
		{ key: 'ideas', label: m.trait_ideas },
		{ key: 'create', label: m.trait_create }
	];

	const liked = $derived(professions.filter((p) => progress.data.liked.includes(p.id)));
	const empty = $derived(progress.data.liked.length + progress.data.skipped.length === 0);
	const scores = $derived(progress.traitScores);
</script>

<section class="flex flex-1 flex-col gap-6">
	<div class="flex flex-col items-center gap-3 text-center">
		<Mivo mood={empty ? 'pensativo' : 'contento'} aura={progress.data.aura} size={150} />
		<h1 class="text-iridescent text-4xl font-extrabold tracking-tight">{m.map_title()}</h1>
		<p class="text-base text-muted">{empty ? m.map_empty() : m.map_sub()}</p>
	</div>

	{#if empty}
		<a href={href('/descubrir')} class="btn-primary rounded-full px-6 py-4 text-center text-lg font-bold">{m.home_cta()}</a>
	{:else}
		<div class="glass flex flex-col gap-4 rounded-[28px] p-6">
			<h2 class="text-xs font-bold uppercase tracking-widest text-accent">{m.map_traits()}</h2>
			{#each traits as t (t.key)}
				<div class="flex flex-col gap-1.5">
					<div class="flex justify-between text-[15px] font-bold">
						<span>{t.label()}</span><span>{scores[t.key]}%</span>
					</div>
					<div class="h-3 overflow-hidden rounded-full bg-white/60">
						<div
							class="h-full rounded-full"
							style="width: {scores[t.key]}%; background: linear-gradient(90deg, #2f6bff, #8b3dff, #ff2d95);"
						></div>
					</div>
				</div>
			{/each}
		</div>

		<div class="glass flex flex-col gap-3 rounded-[28px] p-6">
			<h2 class="text-xs font-bold uppercase tracking-widest text-accent">{m.map_liked()}</h2>
			{#if liked.length}
				<ul class="flex flex-col gap-2">
					{#each liked as p (p.id)}
						<li class="flex flex-col rounded-2xl bg-white/60 px-4 py-3">
							<span class="font-bold">{p.text[locale].name}</span>
							<span class="text-sm text-muted">{p.text[locale].studies}</span>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="text-muted">{m.map_none_liked()}</p>
			{/if}
		</div>

		<a href={href('/descubrir')} class="glass rounded-full px-6 py-4 text-center text-lg font-bold">{m.map_discover_more()}</a>
	{/if}
</section>
