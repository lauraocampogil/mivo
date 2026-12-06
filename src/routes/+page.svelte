<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo from '#lib/components/Mivo.svelte';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { mivoTypes, getMivoType } from '#lib/data/types.ts';
	import { getProfession, type Locale, type Trait } from '#lib/data/professions.ts';
	import { simulations } from '#lib/data/simulations.ts';
	import { questions } from '#lib/data/quiz.ts';
	import { stickerSvg, tint } from '#lib/creature.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const locale = getLocale() as Locale;

	function start(trait: Trait | null) {
		progress.answer(0, trait);
		goto(href('/test'));
	}

	const myType = $derived(progress.mivoType);
	const volt = getMivoType('volt')!;
	const job = getProfession('electricien')!;
	const simStep = simulations[0].steps.find((s) => s.kind === 'choice')!;

	let email = $state('');
	let sent = $state(false);
	function notify(e: SubmitEvent) {
		e.preventDefault();
		// TODO: brancher sur Supabase (table schools_waitlist). En attendant : mail pré-rempli.
		window.location.href = `mailto:hello@mivo.be?subject=Mivo%20%C3%A9coles&body=${encodeURIComponent(email)}`;
		sent = true;
	}
</script>

<!-- Hero -->
<section class="wrap grid min-h-[calc(100dvh-104px)] items-center gap-10 pb-16 md:grid-cols-[minmax(0,1fr)_300px] md:gap-16">
	<div class="flex flex-col gap-7 md:gap-8">
		<p class="text-base font-semibold opacity-85 md:text-lg">{m.hero_eyebrow()}</p>
		<h1 class="max-w-[720px] text-[52px] leading-[0.98] md:text-[92px]">{m.hero_q()}</h1>
		<div class="flex max-w-[660px] flex-wrap gap-2.5">
			{#each questions[0].answers as a (a.trait)}
				<button type="button" class="chip rounded-full px-[18px] py-3 text-base font-semibold" onclick={() => start(a.trait)}>{a.label()}</button>
			{/each}
		</div>
		<p class="text-[15px] opacity-80">
			<button type="button" class="font-semibold underline underline-offset-4" onclick={() => start(null)}>{m.hero_unsure()}</button>
			&nbsp;·&nbsp; {m.hero_reassure()}
		</p>
	</div>
	<div class="order-first flex flex-col items-center gap-4 md:order-none">
		<p class="surface max-w-[240px] rounded-[20px] rounded-bl-md px-4 py-3 text-base font-semibold leading-snug">
			{myType ? m.hero_back() : m.hero_bubble()}
		</p>
		<div class="w-40 md:w-[260px]"><Mivo mood="burlon" size={260} /></div>
	</div>
</section>

<!-- How it works -->
<section class="wrap flex flex-col items-center gap-14 py-24 md:py-32">
	<div class="flex flex-col gap-3 text-center">
		<h2 class="text-4xl leading-none md:text-[56px]">{m.how_title()}</h2>
		<p class="text-lg opacity-85 md:text-xl">{m.how_sub()}</p>
	</div>
	<div class="grid w-full gap-10 md:grid-cols-3 md:gap-8">
		<!-- 1. questions -->
		<div class="flex flex-col gap-5">
			<div class="preview">
				<div class="flex gap-1">{#each [0, 1, 2, 3] as i (i)}<span class="h-1.5 flex-1 rounded-full {i < 2 ? 'bg-sun' : 'bg-white/30'}"></span>{/each}</div>
				<p class="font-display text-[22px] leading-tight">{questions[1].title()}</p>
				<div class="grid grid-cols-2 gap-2">
					{#each questions[1].answers as a, i (a.trait)}
						<span class="rounded-xl px-3 py-2 text-[13px] font-semibold {i === 0 ? 'bg-sun text-ink-dark' : 'bg-white text-ink-dark'}">{a.label()}</span>
					{/each}
				</div>
			</div>
			<div><b class="block text-lg">{m.how_1_t()}</b><span class="opacity-80">{m.how_1_s()}</span></div>
		</div>
		<!-- 2. swipe -->
		<div class="flex flex-col gap-5">
			<div class="preview items-center justify-center">
				<div class="surface w-[78%] -rotate-3 rounded-2xl p-4 shadow-xl">
					<b class="block text-lg">{job.text[locale].name}</b>
					<span class="block text-[13px] leading-snug text-muted">{job.text[locale].tagline}</span>
				</div>
				<div class="flex gap-2 text-[13px] font-bold">
					<span class="rounded-full bg-white/15 px-4 py-1.5">{m.deck_skip()}</span>
					<span class="rounded-full bg-sun px-4 py-1.5 text-ink-dark">{m.deck_like()}</span>
				</div>
			</div>
			<div><b class="block text-lg">{m.how_2_t()}</b><span class="opacity-80">{m.how_2_s()}</span></div>
		</div>
		<!-- 3. simulation -->
		<div class="flex flex-col gap-5">
			<div class="preview">
				<div class="flex items-end gap-2">
					<span class="sticker w-12 shrink-0">{@html stickerSvg('mivo-pensativo-enfermero')}</span>
					<p class="surface rounded-2xl rounded-bl-sm px-3 py-2 text-[13px] font-semibold leading-snug">{simStep.text[locale]}</p>
				</div>
				{#if simStep.kind === 'choice'}
					{#each simStep.choices.slice(0, 2) as c (c.text.fr)}
						<span class="rounded-xl bg-white px-3 py-2 text-[13px] font-semibold text-ink-dark">{c.text[locale]}</span>
					{/each}
				{/if}
			</div>
			<div><b class="block text-lg">{m.how_3_t()}</b><span class="opacity-80">{m.how_3_s()}</span></div>
		</div>
	</div>
</section>

<!-- Reveal -->
<section class="px-3 md:px-6">
	<div class="surface mx-auto flex max-w-[1232px] flex-col gap-20 rounded-[44px] px-6 py-20 md:px-24 md:py-28">
		<div class="grid items-center gap-14 md:grid-cols-2 md:gap-20">
			<div class="flex flex-col gap-6">
				<p class="font-semibold text-muted">{m.reveal_kicker()}</p>
				<h2 class="text-4xl leading-[1.02] md:text-[56px]">{m.reveal_title()}</h2>
				<p class="max-w-[440px] text-lg leading-relaxed text-[#3d3a45] md:text-[19px]">{m.reveal_text()}</p>
				<button type="button" class="btn-primary self-start rounded-full px-5 py-3 text-[15px] font-bold" onclick={() => (myType ? goto(href('/mapa')) : start(null))}>{m.nav_cta()}</button>
			</div>
			<div class="flex justify-center">
				<div class="flex aspect-[9/16] w-[300px] flex-col items-center justify-between rounded-[32px] px-5 pb-6 pt-8" style="background:{tint(volt.color, 0.45)}">
					<div class="flex flex-col items-center"><span class="font-semibold">{m.type_kicker()}</span><span class="font-name text-6xl leading-none">{volt.name}</span></div>
					<span class="sticker w-[200px]">{@html stickerSvg('volt', volt.name)}</span>
					<span class="text-center text-[17px] font-bold">{volt.text[locale].title}</span>
					<span class="rounded-full bg-ink-dark px-4 py-2.5 text-sm font-bold text-white">{m.share_hook()}</span>
				</div>
			</div>
		</div>
		<div class="flex flex-col items-center gap-6">
			<p class="font-semibold text-muted">{m.reveal_strip()}</p>
			<ul class="grid w-full grid-cols-5 gap-y-4 md:grid-cols-10">
				{#each mivoTypes as t (t.id)}
					<li class="flex flex-col items-center gap-1">
						<span class="sticker w-16 md:w-[88px]">{@html stickerSvg(t.id, t.name)}</span>
						<span class="font-name text-base">{t.name}</span>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</section>

<!-- Trust -->
<section class="wrap grid gap-10 py-24 md:grid-cols-3 md:gap-14 md:py-32">
	{#each [[m.trust_1_t, m.trust_1_s], [m.trust_2_t, m.trust_2_s], [m.trust_3_t, m.trust_3_s]] as [t, s] (t)}
		<div class="flex flex-col gap-2"><b class="font-display text-2xl font-normal">{t()}</b><span class="leading-relaxed opacity-85">{s()}</span></div>
	{/each}
</section>

<!-- Schools -->
<section class="px-3 md:px-6">
	<div class="mx-auto grid max-w-[1232px] items-center gap-10 rounded-[44px] bg-sun px-6 py-14 text-ink-dark md:grid-cols-[minmax(0,1fr)_auto] md:px-24 md:py-[72px]">
		<div class="flex flex-col gap-4">
			<h2 class="text-3xl leading-tight md:text-[40px]">{m.schools_title()}</h2>
			<p class="max-w-[520px] text-lg leading-relaxed">{m.schools_text()}</p>
			{#if sent}
				<p class="font-semibold">{m.schools_thanks()}</p>
			{:else}
				<form class="mt-1 flex flex-col gap-2.5 sm:flex-row" onsubmit={notify}>
					<label class="sr-only" for="school-email">Email</label>
					<input id="school-email" type="email" required bind:value={email} placeholder={m.schools_placeholder()} class="w-full rounded-full bg-white px-5 py-3 text-[15px] outline-none focus:ring-2 focus:ring-ink-dark sm:w-[300px]" />
					<button class="rounded-full bg-ink-dark px-5 py-3 text-[15px] font-bold text-white">{m.schools_cta()}</button>
				</form>
			{/if}
		</div>
		<div class="hidden items-end md:flex">
			<span class="sticker w-[150px]">{@html stickerSvg('tavi', 'Tavi')}</span>
			<span class="sticker w-[130px]">{@html stickerSvg('kobo', 'Kobo')}</span>
		</div>
	</div>
</section>

<style>
	.preview {
		display: flex;
		flex-direction: column;
		gap: 12px;
		aspect-ratio: 16 / 11;
		padding: 22px;
		border-radius: 28px;
		background: rgba(0, 0, 0, 0.14);
		border: 1.5px solid rgba(255, 255, 255, 0.18);
		overflow: hidden;
	}
</style>
