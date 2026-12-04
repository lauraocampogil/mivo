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
	import { getLocale } from '#lib/paraglide/runtime.js';
	const locale = getLocale() as Locale;
</script>

<section class="grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
	<div class="flex flex-col gap-6 text-center md:text-left">
		<h1 class="text-4xl font-bold leading-[1.05] md:text-6xl">{m.hero_title()}</h1>
		<p class="text-xl leading-snug text-muted md:max-w-md">
			<span class="font-bold text-ink">{m.home_hello()}</span>
			{m.home_sub()}
		</p>
		<div class="flex flex-col gap-3 sm:flex-row md:justify-start sm:justify-center">
			<a href={href('/descubrir')} class="btn-primary rounded-full px-7 py-4 text-lg font-bold">{m.home_cta()}</a>
			<a href={href('/simulacion/infirmier')} class="btn-secondary rounded-full px-7 py-4 text-lg font-bold">{m.try_sim()}</a>
			{#if hasProgress}
				<a href={href('/mapa')} class="btn-secondary rounded-full px-7 py-4 text-lg font-bold">{m.home_map()}</a>
			{/if}
		</div>
	</div>
	<div class="order-first flex justify-center md:order-none">
		<div class="w-52 md:w-auto"><Mivo mood="burlon" size={360} /></div>
	</div>
</section>

<section class="mt-20 flex flex-col gap-6">
	<h2 class="text-2xl font-bold md:text-3xl">{m.home_jobs_title()}</h2>
	<ul class="flex flex-wrap gap-2">
		{#each professions as p (p.id)}
			<li class="tag rounded-full bg-white px-4 py-2 text-base font-medium">{p.text[locale].name}</li>
		{/each}
	</ul>
	<p class="max-w-xl text-muted">{m.home_jobs_sub()}</p>
</section>
