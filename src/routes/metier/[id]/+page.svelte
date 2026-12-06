<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import { progress } from '#lib/state/progress.svelte.ts';
	import type { Locale, Trait } from '#lib/data/professions.ts';
	import { getSimulation } from '#lib/data/simulations.ts';
	import { stickerSvg } from '#lib/creature.ts';
	import { reveal } from '#lib/motion.ts';
	import Words from '#lib/components/Words.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const p = $derived(data.profession);
	const t = $derived(p.text[getLocale() as Locale]);
	const href = (path: string) => resolve(localizeHref(path) as Path);
	const sim = $derived(getSimulation(p.id));
	const type = $derived(progress.mivoType);
	const saved = $derived(progress.data.liked.includes(p.id));
	const traitLabel: Record<Trait, () => string> = { people: m.trait_people, hands: m.trait_hands, ideas: m.trait_ideas, create: m.trait_create };

	function toggle() {
		if (saved) progress.data.liked = progress.data.liked.filter((x) => x !== p.id);
		else progress.like(p.id);
	}
</script>

<svelte:head><title>{t.name} · Mivo</title></svelte:head>

<a href={href('/descubrir')} class="mb-6 self-start text-[15px] font-semibold underline underline-offset-4 opacity-85">← {m.job_back()}</a>

<section class="grid gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
	<div class="flex flex-col gap-6">
		<div class="flex flex-col gap-4">
			{#if type}<span class="self-start rounded-full bg-white px-3 py-1 text-sm font-bold text-ink-dark">{m.jobs_compat({ n: progress.match(p) })}</span>{/if}
			<h1 class="text-5xl leading-none md:text-[72px]"><Words text={t.name} /></h1>
			<p class="max-w-2xl text-xl leading-relaxed opacity-90">{t.tagline}</p>
			<div class="flex flex-wrap gap-3 pt-2">
				{#if sim}<a href={href(`/simulacion/${sim.id}`)} class="btn-primary rounded-full px-6 py-3 text-base font-bold">⏱ {m.job_try()}</a>{/if}
				<button type="button" onclick={toggle} aria-pressed={saved} class="rounded-full border-2 border-white/40 px-5 py-3 font-bold hover:border-white">{saved ? '♥ ' + m.jobs_saved() : '♡ ' + m.jobs_save()}</button>
			</div>
		</div>

		<div class="surface flex flex-col gap-4 rounded-[28px] p-7" use:reveal>
			<h2 class="text-2xl">{m.deck_day()}</h2>
			<ol class="flex flex-col gap-3">
				{#each t.day as line, i (line)}
					<li class="flex items-start gap-4 text-lg"><span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper text-sm font-bold">{i + 1}</span>{line}</li>
				{/each}
			</ol>
		</div>

		<div class="surface flex flex-col gap-3 rounded-[28px] p-7" use:reveal>
			<h2 class="text-2xl">{m.job_studies_title()}</h2>
			<p class="text-lg leading-relaxed">{t.studies}</p>
			<p class="text-[15px] text-muted">{m.job_studies_soon()}</p>
		</div>
	</div>

	<aside class="flex flex-col gap-6">
		{#if type}
			<div class="surface flex flex-col items-start gap-4 rounded-[28px] p-7" use:reveal>
				<h2 class="text-2xl">{m.job_why()}</h2>
				<div class="flex items-center gap-3">
					<span class="sticker w-16">{@html stickerSvg(type.id, type.name)}</span>
					<span class="font-name text-2xl">{type.name}</span>
				</div>
				<ul class="flex w-full flex-col gap-2">
					{#each p.traits as tr (tr)}
						<li class="flex justify-between rounded-xl bg-paper px-4 py-2.5"><span>{traitLabel[tr]()}</span><b>{progress.traitScores[tr]} %</b></li>
					{/each}
				</ul>
			</div>
		{:else}
			<div class="surface flex flex-col items-start gap-4 rounded-[28px] p-7">
				<p class="text-lg">{m.jobs_no_test()}</p>
				<a href={href('/test')} class="btn-primary rounded-full px-5 py-3 font-bold">{m.hero_cta()} →</a>
			</div>
		{/if}
	</aside>
</section>
