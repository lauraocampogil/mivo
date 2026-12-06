<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import { professions, type Locale } from '#lib/data/professions.ts';
	import { getSimulation, playPath } from '#lib/data/simulations.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const locale = getLocale() as Locale;
	const list = [...professions].sort((a, b) => Number(!!getSimulation(b.id)) - Number(!!getSimulation(a.id)));
</script>

<svelte:head><title>{m.sims_title()} · Mivo</title></svelte:head>

<section class="flex flex-col gap-10 py-6">
	<div class="flex flex-col gap-3">
		<h1 class="text-5xl leading-none md:text-[64px]">{m.sims_title()}</h1>
		<p class="max-w-xl text-lg opacity-85">{m.sims_sub()}</p>
	</div>
	<ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each list as p (p.id)}
			{@const sim = getSimulation(p.id)}
			<li class="surface flex flex-col gap-3 rounded-3xl p-6 {sim ? '' : 'opacity-70'}">
				<b class="text-xl">{p.text[locale].name}</b>
				<span class="text-[15px] leading-snug text-muted">{p.text[locale].tagline}</span>
				{#if sim}
					<a href={href(playPath(sim.professionId) ?? `/simulacion/${sim.id}`)} class="btn-primary mt-auto self-start rounded-full px-4 py-2 text-sm font-bold">{m.sims_start()} →</a>
				{:else}
					<span class="tag mt-auto self-start rounded-full px-3 py-1.5 text-sm text-muted">{m.sims_soon()}</span>
				{/if}
			</li>
		{/each}
	</ul>
</section>
