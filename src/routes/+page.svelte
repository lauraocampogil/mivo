<script lang="ts">
	import { joinWaitlist } from '#lib/waitlist.ts';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { mivoTypes, getMivoType } from '#lib/data/types.ts';
	import { getProfession, type Locale } from '#lib/data/professions.ts';
	import { simulations } from '#lib/data/simulations.ts';
	import { statements } from '#lib/data/test.ts';
	import { stickerSvg, tint } from '#lib/creature.ts';
	import { reveal } from '#lib/motion.ts';
	import Words from '#lib/components/Words.svelte';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const locale = getLocale() as Locale;

	const myType = $derived(progress.mivoType);
	// where each Mivo is stuck around the headline (percent of the hero, px width, tilt)
	const scattered = [
		{ id: 'lumi', x: 5, y: 10, w: 132, r: -10 },
		{ id: 'brik', x: 2, y: 44, w: 116, r: 8 },
		{ id: 'pixa', x: 11, y: 72, w: 112, r: -6 },
		{ id: 'zeno', x: 22, y: 2, w: 84, r: 7 },
		{ id: 'mello', x: 24, y: 82, w: 96, r: -4 },
		{ id: 'tavi', x: 70, y: 3, w: 90, r: -8 },
		{ id: 'volt', x: 85, y: 9, w: 128, r: 10 },
		{ id: 'kobo', x: 88, y: 43, w: 112, r: -6 },
		{ id: 'nova', x: 80, y: 70, w: 112, r: 8 },
		{ id: 'zaza', x: 66, y: 83, w: 96, r: 5 }
	];
	const volt = getMivoType('volt')!;
	const job = getProfession('electricien')!;
	const simStep = simulations[0].steps.find((s) => s.kind === 'choice')!;

	let email = $state('');
	let sent = $state(false);
	async function notify(e: SubmitEvent) {
		e.preventDefault();
		await joinWaitlist(email, 'home');
		sent = true;
	}
</script>

<!-- Hero: the 10 Mivo stuck around the question, like stickers on a laptop -->
<section class="hero relative overflow-hidden">
	<div class="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
		{#each scattered as s, i (s.id)}
			<span class="sticker pop absolute" style="left:{s.x}%;top:{s.y}%;width:{s.w}px;--r:{s.r}deg;animation-delay:{300 + i * 70}ms, {i * 0.37}s">
				{@html stickerSvg(s.id, s.id)}
			</span>
		{/each}
	</div>
	<div class="wrap relative flex min-h-[calc(100dvh-104px)] flex-col items-center justify-center gap-7 pb-20 pt-6 text-center md:gap-8">
		<div class="flex items-end gap-1 md:hidden" aria-hidden="true">
			{#each ['lumi', 'volt', 'pixa', 'brik', 'nova'] as id, i (id)}<span class="sticker pop w-14" style="--r:{i % 2 ? 8 : -8}deg;animation-delay:{i * 80}ms, 0s">{@html stickerSvg(id, id)}</span>{/each}
		</div>
		<p class="fade text-base font-semibold opacity-85 md:text-lg">{m.hero_eyebrow()}</p>
		<h1 class="max-w-[1000px] text-[50px] leading-[0.96] md:text-[100px]">
			<Words text={m.hero_q()} delay={150} />
		</h1>
		<p class="fade max-w-[560px] text-lg leading-relaxed opacity-90 md:text-xl" style="animation-delay:500ms">{m.hero_sub()}</p>
		<div class="fade flex flex-col items-center gap-3" style="animation-delay:650ms">
			<a href={href(myType ? '/mapa' : '/test')} class="btn-primary cta rounded-full px-8 py-4 text-lg font-bold">{myType ? m.res_see() : m.hero_cta()} →</a>
			<span class="text-[15px] opacity-80">{m.hero_meta()}</span>
		</div>
	</div>
</section>

<!-- Daily game teaser -->
<section class="px-3 md:px-6">
	<a href={href('/jeu')} class="surface group mx-auto flex max-w-[1232px] flex-col items-start justify-between gap-6 rounded-[36px] px-7 py-8 transition hover:-translate-y-1 md:flex-row md:items-center md:px-14" use:reveal>
		<div class="flex flex-col gap-2">
			<span class="self-start rounded-full bg-sun px-3 py-1 text-sm font-bold">{m.d_teaser_k()}</span>
			<b class="font-display text-3xl font-normal leading-tight md:text-4xl">{m.d_teaser_t()}</b>
			<span class="text-lg text-muted">{m.d_teaser_s()}</span>
		</div>
		<span class="btn-primary shrink-0 rounded-full px-7 py-3.5 text-lg font-bold">{m.d_play()} →</span>
	</a>
</section>

<!-- One path -->
<section class="wrap flex flex-col gap-14 py-24 md:py-32">
	<h2 class="text-center text-4xl leading-none md:text-[56px]" use:reveal>{m.path_title()}</h2>
	<ol class="grid gap-10 md:grid-cols-4 md:gap-6">
		<li class="flex flex-col gap-5" use:reveal>
			<div class="preview justify-center">
				<p class="surface rounded-xl px-3 py-2.5 text-[13px] font-semibold leading-snug">{statements[1].text()}</p>
				<div class="flex items-center justify-center gap-2">
					{#each [22, 18, 14, 18, 22] as d, i (i)}<span class="rounded-full border-[2.5px]" style="width:{d}px;height:{d}px;border-color:{i < 2 ? '#FF6A2B' : i > 2 ? '#fff' : 'rgba(255,255,255,.5)'};background:{i === 4 ? '#fff' : 'transparent'}"></span>{/each}
				</div>
			</div>
			<div><b class="block text-lg">{m.path_1_t()}</b><span class="opacity-80">{m.path_1_s()}</span></div>
		</li>
		<li class="flex flex-col gap-5" use:reveal={{ delay: 100 }}>
			<div class="preview items-center justify-center" style="background:{tint(volt.color, 0.45)}">
				<span class="sticker w-24">{@html stickerSvg('volt', volt.name)}</span>
				<span class="font-name text-2xl text-ink-dark">{volt.name}</span>
			</div>
			<div><b class="block text-lg">{m.path_2_t()}</b><span class="opacity-80">{m.path_2_s()}</span></div>
		</li>
		<li class="flex flex-col gap-5" use:reveal={{ delay: 200 }}>
			<div class="preview justify-center">
				{#each [{ p: job, pct: 94 }, { p: getProfession('menuisier')!, pct: 81 }] as { p, pct } (p.id)}
					<div class="surface flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-semibold"><span>{p.text[locale].name}</span><span class="text-blue">{pct} %</span></div>
				{/each}
			</div>
			<div><b class="block text-lg">{m.path_3_t()}</b><span class="opacity-80">{m.path_3_s()}</span></div>
		</li>
		<li class="flex flex-col gap-5" use:reveal={{ delay: 300 }}>
			<div class="preview justify-center">
				<div class="flex items-center justify-between text-[13px] font-bold"><span>{getProfession('infirmier')!.text[locale].name}</span><span class="rounded-full bg-sun px-2.5 py-1 text-ink-dark">0:24</span></div>
				<p class="surface rounded-xl px-3 py-2.5 text-[13px] font-semibold leading-snug">{simStep.text[locale]}</p>
				<div class="h-2 overflow-hidden rounded-full bg-white/25"><div class="h-full w-2/3 rounded-full bg-[#6FD94A]"></div></div>
			</div>
			<div><b class="block text-lg">{m.path_4_t()}</b><span class="opacity-80">{m.path_4_s()}</span></div>
		</li>
	</ol>
	<a href={href('/test')} class="btn-primary self-center rounded-full px-6 py-3.5 text-base font-bold" use:reveal>{m.hero_cta()} →</a>
</section>

<!-- Reveal -->
<section class="px-3 md:px-6">
	<div class="surface mx-auto flex max-w-[1232px] flex-col gap-20 rounded-[44px] px-6 py-20 md:px-24 md:py-28">
		<div class="grid items-center gap-14 md:grid-cols-2 md:gap-20" use:reveal>
			<div class="flex flex-col gap-6">
				<p class="font-semibold text-muted">{m.reveal_kicker()}</p>
				<h2 class="text-4xl leading-[1.02] md:text-[56px]">{m.reveal_title()}</h2>
				<p class="max-w-[440px] text-lg leading-relaxed text-[#3d3a45] md:text-[19px]">{m.reveal_text()}</p>
				<a href={href(myType ? '/mapa' : '/test')} class="btn-primary self-start rounded-full px-5 py-3 text-[15px] font-bold">{myType ? m.res_see() : m.hero_cta()}</a>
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
		<div class="flex flex-col items-center gap-6" use:reveal>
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
	{#each [[m.trust_1_t, m.trust_1_s], [m.trust_2_t, m.trust_2_s], [m.trust_3_t, m.trust_3_s]] as [t, s], i (t)}
		<div class="flex flex-col gap-2" use:reveal={{ delay: i * 100 }}><b class="font-display text-2xl font-normal">{t()}</b><span class="leading-relaxed opacity-85">{s()}</span></div>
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
	.fade {
		animation: fade 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.pop {
		rotate: var(--r);
		animation:
			stick 520ms cubic-bezier(0.3, 1.6, 0.5, 1) both,
			drift 6s ease-in-out infinite;
	}
	@keyframes stick {
		from {
			opacity: 0;
			scale: 0.3;
		}
	}
	@keyframes drift {
		0%,
		100% {
			translate: 0 0;
		}
		50% {
			translate: 0 -10px;
		}
	}
	.cta {
		box-shadow: 0 6px 0 #c9a800;
	}
	.cta:hover {
		transform: translateY(2px);
		box-shadow: 0 4px 0 #c9a800;
	}
	@media (prefers-reduced-motion: reduce) {
		.pop {
			animation: none;
		}
	}
	@keyframes fade {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.fade {
			animation: none;
		}
	}
	.preview {
		display: flex;
		flex-direction: column;
		gap: 12px;
		aspect-ratio: 5 / 4;
		padding: 22px;
		border-radius: 28px;
		background: rgba(0, 0, 0, 0.14);
		border: 1.5px solid rgba(255, 255, 255, 0.18);
		overflow: hidden;
	}
</style>
