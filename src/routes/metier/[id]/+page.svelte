<script lang="ts">
	import { Gamepad2 } from '@lucide/svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import { progress } from '#lib/state/progress.svelte.ts';
	import type { Locale, Trait } from '#lib/data/professions.ts';
	import { getSimulation, playPath } from '#lib/data/simulations.ts';
	import { stickerSvg } from '#lib/creature.ts';
	import { reveal } from '#lib/motion.ts';
	import { schools, type SchoolKind } from '#lib/data/schools.ts';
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

	const list = $derived(schools[p.id] ?? []);
	const kindLabel: Record<SchoolKind, () => string> = {
		he: m.school_kind_he,
		hogeschool: m.school_kind_hogeschool,
		arts: m.school_kind_arts,
		alternance: m.school_kind_alternance,
		private: m.school_kind_private,
		employer: m.school_kind_employer
	};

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
				{#if sim}<a href={href(playPath(p.id) ?? `/simulacion/${sim.id}`)} class="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-base font-bold"><Gamepad2 size={18} strokeWidth={2.5} />{m.job_try()}</a>{/if}
				<a href="#etudes" class="rounded-full border-2 border-white/40 px-5 py-3 font-bold hover:border-white">{m.job_studies_title()} ↓</a>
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

		<div id="etudes" class="surface flex flex-col gap-5 rounded-[28px] p-7" use:reveal>
			<h2 class="text-2xl">{m.job_studies_title()}</h2>
			<div class="rounded-2xl bg-paper px-5 py-4">
				<p class="text-sm font-bold text-muted">{m.school_path()}</p>
				<p class="text-lg leading-relaxed">{t.studies}</p>
			</div>
			{#if list.length}
				<ul class="grid gap-3 sm:grid-cols-2">
					{#each list as s (s.name + s.programme)}
						<li class="flex flex-col gap-2 rounded-2xl border border-line px-5 py-4">
							<span class="self-start rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-xs font-bold text-blue">{kindLabel[s.kind]()}</span>
							<b class="leading-snug">{s.name}</b>
							<span class="text-[15px] leading-snug">{s.programme}</span>
							<span class="mt-auto flex items-center justify-between gap-3 text-sm text-muted">
								{#if s.city}<span>{s.city}</span>{/if}
								{#if s.url}<a href={s.url} target="_blank" rel="noopener" class="font-bold text-ink underline underline-offset-4">{m.school_site()} ↗</a>{/if}
							</span>
						</li>
					{/each}
				</ul>
			{/if}
			<p class="text-sm text-muted">{m.school_check()}</p>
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
