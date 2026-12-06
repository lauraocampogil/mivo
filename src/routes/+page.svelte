<script lang="ts">
	import { Gamepad2, Sparkles, GraduationCap } from '@lucide/svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import type { Locale } from '#lib/data/professions.ts';
	import { reveal } from '#lib/motion.ts';
	import MivoCity from '#lib/city/MivoCity.svelte';
	import { text } from '#lib/city/text.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const t = text[getLocale() as Locale];
</script>

<MivoCity />

<!-- How it works: play first, then your Mivo, then where to study -->
<section class="wrap flex flex-col gap-10 py-24 md:py-32">
	<h2 class="text-4xl md:text-5xl" use:reveal>{t.how_title}</h2>
	<ol class="grid gap-6 md:grid-cols-3">
		{#each [[t.how_1_t, t.how_1_s, Gamepad2, '/jouer/controleur-aerien', t.cta], [t.how_2_t, t.how_2_s, Sparkles, '/test', t.how_2_cta], [t.how_3_t, t.how_3_s, GraduationCap, '/descubrir', m.nav_jobs()]] as const as [title, sub, Icon, to, label], i (title)}
			<li class="surface flex flex-col gap-3 rounded-[28px] p-7" use:reveal={{ delay: i * 100 }}>
				<span class="flex items-center gap-3"><span class="grid h-10 w-10 place-items-center rounded-full bg-sun font-display text-ink-dark">{i + 1}</span><Icon size={28} strokeWidth={2.2} class="text-blue" /></span>
				<b class="font-display text-2xl font-normal text-ink-dark">{title}</b>
				<p class="text-[17px] leading-relaxed text-[#3d3a45]">{sub}</p>
				<a href={href(to)} class="mt-auto self-start font-bold underline underline-offset-4">{label} →</a>
			</li>
		{/each}
	</ol>
</section>

<!-- Daily game teaser -->
<section class="mb-6 px-3 md:px-6">
	<a href={href('/jeu')} class="surface group mx-auto flex max-w-[1232px] flex-col items-start justify-between gap-6 rounded-[36px] px-7 py-8 transition hover:-translate-y-1 md:flex-row md:items-center md:px-14" use:reveal>
		<div class="flex flex-col gap-2">
			<span class="self-start rounded-full bg-sun px-3 py-1 text-sm font-bold">{m.d_teaser_k()}</span>
			<b class="font-display text-3xl font-normal leading-tight md:text-4xl">{m.d_teaser_t()}</b>
			<span class="text-lg text-muted">{m.d_teaser_s()}</span>
		</div>
		<span class="btn-primary shrink-0 rounded-full px-7 py-3.5 text-lg font-bold">{m.d_play()} →</span>
	</a>
</section>
