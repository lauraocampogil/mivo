<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Creature from '#lib/components/Creature.svelte';
	import { progress, LIKES_FOR_TYPE, type Rating } from '#lib/state/progress.svelte.ts';
	import { professions, getProfession, type Locale, type Trait } from '#lib/data/professions.ts';
	import { getSimulation } from '#lib/data/simulations.ts';
	import { makeCard, shareCard } from '#lib/share.ts';
	import { tint } from '#lib/creature.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const locale = getLocale() as Locale;

	const traits: { key: Trait; label: () => string }[] = [
		{ key: 'people', label: m.trait_people },
		{ key: 'hands', label: m.trait_hands },
		{ key: 'ideas', label: m.trait_ideas },
		{ key: 'create', label: m.trait_create }
	];
	const ratingLabel: Record<Rating, () => string> = { love: m.rate_love, meh: m.rate_meh, no: m.rate_no };

	const type = $derived(progress.mivoType);
	const liked = $derived(professions.filter((p) => progress.data.liked.includes(p.id)));
	const simsDone = $derived(Object.entries(progress.data.sims));
	const scores = $derived(progress.traitScores);
	const missing = $derived(Math.max(0, LIKES_FOR_TYPE - progress.data.liked.length));

	const matches = $derived.by(() => {
		if (!type) return [];
		const full = professions.filter((p) => type.traits.every((t) => p.traits.includes(t)));
		const some = professions.filter((p) => !full.includes(p) && p.traits.some((t) => type.traits.includes(t)));
		return [...full, ...some].slice(0, 3);
	});

	let status = $state('');
	let busy = $state(false);

	async function share() {
		if (!type || busy) return;
		busy = true;
		status = '';
		try {
			const blob = await makeCard(type, {
				kicker: m.type_kicker(),
				title: type.text[locale].title,
				jobsLabel: m.type_jobs(),
				jobs: matches.map((p) => p.text[locale].name),
				hook: m.share_hook()
			});
			const result = await shareCard(blob, `mivo-${type.id}.png`, m.share_hook());
			status = result === 'downloaded' ? m.share_done() : result === 'failed' ? m.share_fail() : '';
		} catch {
			status = m.share_fail();
		} finally {
			busy = false;
		}
	}
</script>

<section class="flex flex-col gap-8">
	{#if type}
		<div class="card grid overflow-hidden rounded-3xl md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
			<div class="flex items-center justify-center p-10" style="background: {tint(type.color, 0.35)}">
				{#key type.id}<Creature {type} size={240} bounce />{/key}
			</div>
			<div class="flex flex-col gap-4 p-7 md:p-10">
				<p class="font-semibold text-muted">{m.type_you_are()}</p>
				<h1 class="font-name! text-6xl leading-none md:text-8xl">{type.name}</h1>
				<p class="text-xl font-semibold">{type.text[locale].title}</p>
				<p class="leading-snug text-muted">{type.text[locale].desc}</p>
				<div class="flex flex-col gap-2">
					<p class="font-semibold">{m.type_jobs()}</p>
					<ul class="flex flex-wrap gap-2">
						{#each matches as p (p.id)}
							<li class="tag rounded-full px-3 py-1.5 text-[15px] font-medium">{p.text[locale].name}</li>
						{/each}
					</ul>
				</div>
				<div class="mt-2 flex flex-wrap items-center gap-3">
					<button type="button" onclick={share} disabled={busy} class="btn-primary rounded-full px-5 py-2.5 text-base font-bold disabled:opacity-50">
						{m.share_btn()}
					</button>
					<button type="button" onclick={() => progress.restart()} class="text-sm font-semibold text-muted underline">{m.type_retry()}</button>
				</div>
				{#if status}<p class="text-sm font-semibold" role="status">{status}</p>{/if}
			</div>
		</div>
	{:else}
		<div class="card flex flex-col items-start gap-4 rounded-3xl p-7 md:p-10">
			<h1 class="text-4xl md:text-5xl">{m.map_title()}</h1>
			<p class="text-lg text-muted">{m.type_need_more({ n: missing })}</p>
			<a href={href(progress.quizDone ? '/descubrir' : '/test')} class="btn-primary rounded-full px-5 py-2.5 text-base font-bold">{m.nav_cta()}</a>
		</div>
	{/if}

	{#if liked.length || simsDone.length}
		<div class="grid gap-5 md:grid-cols-2">
			<div class="card flex flex-col gap-5 rounded-3xl p-7">
				<h2 class="text-xl">{m.map_traits()}</h2>
				{#each traits as t (t.key)}
					<div class="flex flex-col gap-1.5">
						<div class="flex justify-between text-base font-semibold">
							<span>{t.label()}</span><span>{scores[t.key]}%</span>
						</div>
						<div class="h-3 overflow-hidden rounded-full bg-[#F4F2EE]">
							<div class="h-full rounded-full bg-sun" style="width: {scores[t.key]}%"></div>
						</div>
					</div>
				{/each}
			</div>

			<div class="card flex flex-col gap-4 rounded-3xl p-7">
				<h2 class="text-xl">{m.map_liked()}</h2>
				{#if liked.length}
					<ul class="flex flex-col gap-2">
						{#each liked as p (p.id)}
							{@const sim = getSimulation(p.id)}
							<li class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F4F2EE] px-4 py-3">
								<span class="flex flex-col">
									<span class="font-semibold">{p.text[locale].name}</span>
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
				<div class="card flex flex-col gap-4 rounded-3xl p-7 md:col-span-2">
					<h2 class="text-xl">{m.map_sims()}</h2>
					{#each simsDone as [simId, ratings] (simId)}
						{@const sim = getSimulation(simId)}
						{#if sim}
							<div class="flex flex-col gap-3">
								<h3 class="text-lg font-semibold">{getProfession(sim.professionId)?.text[locale].name}</h3>
								<div class="grid gap-2 sm:grid-cols-3">
									{#each sim.parts as part (part.id)}
										<div class="rounded-2xl bg-[#F4F2EE] px-4 py-3">
											<p class="text-sm text-muted">{part.label[locale]}</p>
											<p class="font-semibold">{ratings[part.id] ? ratingLabel[ratings[part.id]]() : '—'}</p>
										</div>
									{/each}
								</div>
							</div>
						{/if}
					{/each}
				</div>
			{/if}
		</div>
	{/if}
</section>
