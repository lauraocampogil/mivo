<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo from '#lib/components/Mivo.svelte';
	import { progress, type Rating } from '#lib/state/progress.svelte.ts';
	import { professions, getProfession, type Locale, type Trait } from '#lib/data/professions.ts';
	import { getSimulation } from '#lib/data/simulations.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const locale = getLocale() as Locale;

	const traits: { key: Trait; label: () => string }[] = [
		{ key: 'people', label: m.trait_people },
		{ key: 'hands', label: m.trait_hands },
		{ key: 'ideas', label: m.trait_ideas },
		{ key: 'create', label: m.trait_create }
	];
	const ratingLabel: Record<Rating, () => string> = { love: m.rate_love, meh: m.rate_meh, no: m.rate_no };

	const liked = $derived(professions.filter((p) => progress.data.liked.includes(p.id)));
	const simsDone = $derived(Object.entries(progress.data.sims));
	const empty = $derived(progress.data.liked.length + progress.data.skipped.length === 0 && simsDone.length === 0);
	const scores = $derived(progress.traitScores);
</script>

<section class="flex flex-col gap-10">
	<div class="flex flex-col items-center gap-6 text-center md:flex-row md:text-left">
		<Mivo mood={empty ? 'pensativo' : 'contento'} size={170} />
		<div class="flex flex-col gap-2">
			<h1 class="text-sunset text-5xl font-extrabold tracking-tight md:text-6xl">{m.map_title()}</h1>
			<p class="text-lg text-muted">{empty ? m.map_empty() : m.map_sub()}</p>
		</div>
	</div>

	{#if empty}
		<a href={href('/descubrir')} class="btn-primary self-center rounded-full px-7 py-4 text-lg font-bold md:self-start">{m.home_cta()}</a>
	{:else}
		<div class="grid gap-5 md:grid-cols-2">
			<div class="card flex flex-col gap-5 rounded-[28px] p-7">
				<h2 class="text-xs font-bold uppercase tracking-widest text-sun">{m.map_traits()}</h2>
				{#each traits as t (t.key)}
					<div class="flex flex-col gap-1.5">
						<div class="flex justify-between text-base font-bold">
							<span>{t.label()}</span><span>{scores[t.key]}%</span>
						</div>
						<div class="h-3 overflow-hidden rounded-full bg-paper">
							<div class="h-full rounded-full" style="width: {scores[t.key]}%; background: linear-gradient(90deg, #ff2d95, #ff7a3d, #ffad0a);"></div>
						</div>
					</div>
				{/each}
			</div>

			<div class="card flex flex-col gap-4 rounded-[28px] p-7">
				<h2 class="text-xs font-bold uppercase tracking-widest text-sun">{m.map_liked()}</h2>
				{#if liked.length}
					<ul class="flex flex-col gap-2">
						{#each liked as p (p.id)}
							{@const sim = getSimulation(p.id)}
							<li class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3">
								<span class="flex flex-col">
									<span class="font-bold">{p.text[locale].name}</span>
									<span class="text-sm text-muted">{p.text[locale].studies}</span>
								</span>
								{#if sim}
									<a href={href(`/simulacion/${sim.id}`)} class="btn-primary rounded-full px-4 py-2 text-sm font-bold">{m.try_sim()}</a>
								{/if}
							</li>
						{/each}
					</ul>
				{:else}
					<p class="text-muted">{m.map_none_liked()}</p>
				{/if}
			</div>

			{#if simsDone.length}
				<div class="card flex flex-col gap-4 rounded-[28px] p-7 md:col-span-2">
					<h2 class="text-xs font-bold uppercase tracking-widest text-sun">{m.map_sims()}</h2>
					{#each simsDone as [simId, ratings] (simId)}
						{@const sim = getSimulation(simId)}
						{#if sim}
							<div class="flex flex-col gap-3">
								<h3 class="text-xl font-bold">{getProfession(sim.professionId)?.text[locale].name}</h3>
								<div class="grid gap-2 sm:grid-cols-3">
									{#each sim.parts as part (part.id)}
										<div class="rounded-2xl bg-paper px-4 py-3">
											<p class="text-sm text-muted">{part.label[locale]}</p>
											<p class="font-bold">{ratings[part.id] ? ratingLabel[ratings[part.id]]() : '—'}</p>
										</div>
									{/each}
								</div>
							</div>
						{/if}
					{/each}
				</div>
			{/if}
		</div>

		<a href={href('/descubrir')} class="btn-secondary self-center rounded-full px-7 py-4 text-lg font-bold md:self-start">{m.map_discover_more()}</a>
	{/if}
</section>
