<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo from '#lib/components/Mivo.svelte';
	import { progress } from '#lib/state/progress.svelte.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const hasProgress = $derived(progress.data.liked.length + progress.data.skipped.length > 0);
	const steps = [
		{ n: '01', title: m.how_1_t, text: m.how_1_d },
		{ n: '02', title: m.how_2_t, text: m.how_2_d },
		{ n: '03', title: m.how_3_t, text: m.how_3_d }
	];
</script>

<section class="grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
	<div class="flex flex-col gap-6 text-center md:text-left">
		<h1 class="text-5xl font-extrabold leading-[0.95] tracking-tight md:text-7xl">{m.hero_title()}</h1>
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

<section class="mt-20 flex flex-col gap-8">
	<h2 class="text-3xl font-extrabold tracking-tight md:text-4xl">{m.how_title()}</h2>
	<div class="grid gap-4 md:grid-cols-3">
		{#each steps as step (step.n)}
			<div class="card flex flex-col gap-3 rounded-3xl p-7">
				<span class="text-sunset text-3xl font-extrabold">{step.n}</span>
				<h3 class="text-xl font-bold">{step.title()}</h3>
				<p class="leading-snug text-muted">{step.text()}</p>
			</div>
		{/each}
	</div>
</section>
