<script lang="ts">
	import { Gamepad2 } from '@lucide/svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { professions, type Locale, type Trait } from '#lib/data/professions.ts';
	import { getSimulation } from '#lib/data/simulations.ts';
	import { stickerSvg } from '#lib/creature.ts';
	import { reveal } from '#lib/motion.ts';
	import Words from '#lib/components/Words.svelte';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const locale = getLocale() as Locale;
	const traitLabel: Record<Trait, () => string> = { people: m.trait_people, hands: m.trait_hands, ideas: m.trait_ideas, create: m.trait_create };

	const type = $derived(progress.mivoType);
	const list = $derived(type ? [...professions].sort((a, b) => progress.match(b) - progress.match(a)) : professions);

	function toggle(id: string) {
		if (progress.data.liked.includes(id)) progress.data.liked = progress.data.liked.filter((x) => x !== id);
		else progress.like(id);
	}
</script>

<svelte:head><title>{m.jobs_title()} · Mivo</title></svelte:head>

<section class="flex flex-col gap-10 py-4">
	<div class="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
		<div class="flex flex-col gap-3">
			<h1 class="text-5xl leading-none md:text-[72px]"><Words text={m.jobs_title()} /></h1>
			<p class="max-w-xl text-lg opacity-90">{type ? m.jobs_sub() : m.jobs_no_test()}</p>
		</div>
		{#if type}
			<a href={href('/mapa')} class="flex items-center gap-3 rounded-full bg-white py-1.5 pl-1.5 pr-5 font-bold text-ink-dark">
				<span class="sticker w-11">{@html stickerSvg(type.id, type.name)}</span>{type.name}
			</a>
		{:else}
			<a href={href('/test')} class="btn-primary rounded-full px-6 py-3 font-bold">{m.hero_cta()} →</a>
		{/if}
	</div>

	<ol class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
		{#each list as p, i (p.id)}
			{@const sim = getSimulation(p.id)}
			{@const saved = progress.data.liked.includes(p.id)}
			<li class="surface group relative flex flex-col gap-4 rounded-[28px] p-6 transition hover:-translate-y-1" use:reveal={{ delay: (i % 3) * 80 }}>
				<div class="flex items-start justify-between gap-3">
					{#if type}
						<span class="rounded-full px-3 py-1 text-sm font-bold" style="background:{progress.match(p) >= 70 ? '#E2F8D6' : progress.match(p) >= 50 ? '#FFF4D6' : '#F4F2EE'}">{m.jobs_compat({ n: progress.match(p) })}</span>
					{:else}<span></span>{/if}
					<button type="button" onclick={() => toggle(p.id)} aria-pressed={saved} class="relative z-10 rounded-full border-2 px-3 py-1 text-sm font-bold transition {saved ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'}">
						{saved ? '♥ ' + m.jobs_saved() : '♡ ' + m.jobs_save()}
					</button>
				</div>
				<h2 class="font-sans! text-2xl font-bold">{p.text[locale].name}</h2>
				<p class="leading-snug text-muted">{p.text[locale].tagline}</p>
				<div class="mt-auto flex flex-wrap items-center gap-2 pt-2 text-sm">
					{#each p.traits as t (t)}<span class="tag rounded-full px-2.5 py-1">{traitLabel[t]()}</span>{/each}
					{#if sim}<span class="inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-1 font-bold"><Gamepad2 size={13} strokeWidth={2.5} />{m.jobs_has_sim()}</span>{/if}
				</div>
				<a href={href(`/metier/${p.id}`)} class="font-bold underline-offset-4 after:absolute after:inset-0 group-hover:underline">{m.job_open()} →</a>
			</li>
		{/each}
	</ol>
</section>
