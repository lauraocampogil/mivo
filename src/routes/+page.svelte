<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo from '#lib/components/Mivo.svelte';
	import { progress } from '#lib/state/progress.svelte.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const hasProgress = $derived(progress.data.liked.length + progress.data.skipped.length > 0);
	import { professions, type Locale } from '#lib/data/professions.ts';
	import { mivoTypes } from '#lib/data/types.ts';
	import Creature from '#lib/components/Creature.svelte';
	import { getLocale } from '#lib/paraglide/runtime.js';
	const locale = getLocale() as Locale;
</script>

<section class="grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
	<div class="flex flex-col gap-6 text-center md:text-left">
		<h1 class="text-5xl leading-[1.02] md:text-7xl">{m.hero_title()}</h1>
		<p class="text-xl leading-snug text-muted md:max-w-md">
			<span class="font-bold text-ink">{m.home_hello()}</span>
			{m.home_sub()}
		</p>
		<div class="flex flex-col gap-3 sm:flex-row md:justify-start sm:justify-center">
			<a href={href('/descubrir')} class="btn-primary rounded-full px-5 py-2.5 text-base font-bold">{m.home_cta()}</a>
			<a href={href('/simulacion/infirmier')} class="btn-secondary rounded-full px-5 py-2.5 text-base font-bold">{m.try_sim()}</a>
			{#if hasProgress}
				<a href={href('/mapa')} class="btn-secondary rounded-full px-5 py-2.5 text-base font-bold">{m.home_map()}</a>
			{/if}
		</div>
	</div>
	<div class="order-first flex justify-center md:order-none">
		<div class="w-52 md:w-auto"><Mivo mood="burlon" size={360} /></div>
	</div>
</section>

<section class="mt-20 flex flex-col gap-6">
	<div class="flex flex-col gap-2">
		<h2 class="text-3xl md:text-4xl">{m.home_types_title()}</h2>
		<p class="max-w-xl text-muted">{m.home_types_sub()}</p>
	</div>
	<ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
		{#each mivoTypes as t (t.id)}
			<li class="card flex flex-col items-center gap-2 rounded-2xl p-4 text-center">
				<Creature type={t} size={96} />
				<span class="font-display text-xl">{t.name}</span>
				<span class="text-sm leading-snug text-muted">{t.text[locale].title}</span>
			</li>
		{/each}
	</ul>
	<a href={href('/descubrir')} class="btn-primary self-start rounded-full px-5 py-2.5 text-base font-bold">{m.deck_done_cta()}</a>
</section>

<section class="mt-16 flex flex-col gap-4">
	<h2 class="text-2xl md:text-3xl">{m.home_jobs_title()}</h2>
	<ul class="flex flex-wrap gap-2">
		{#each professions as p (p.id)}
			<li class="tag rounded-full px-3 py-1.5 text-[15px] font-medium">{p.text[locale].name}</li>
		{/each}
	</ul>
	<p class="max-w-xl text-muted">{m.home_jobs_sub()}</p>
</section>
