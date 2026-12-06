<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { localizeHref } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { statements, SCALE, PER_PAGE, PAGES } from '#lib/data/test.ts';
	import { stickerSvg } from '#lib/creature.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);

	const firstOpen = statements.findIndex((_, i) => progress.data.test[i] === undefined);
	let page = $state(firstOpen < 0 ? PAGES - 1 : Math.floor(firstOpen / PER_PAGE));
	let tried = $state(false);
	let retaking = $state(false);

	const items = $derived(statements.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE).map((s, k) => ({ ...s, index: page * PER_PAGE + k })));
	const complete = $derived(items.every((it) => progress.data.test[it.index] !== undefined));
	const lines = [m.test_mivo_1, m.test_mivo_2, m.test_mivo_3, m.test_mivo_4, m.test_mivo_5, m.test_mivo_6];
	const moods: Mood[] = ['normal', 'pensativo', 'burlon', 'contento', 'pensativo', 'contento'];
	const done = $derived(Object.keys(progress.data.test).length);

	function next() {
		if (!complete) {
			tried = true;
			return;
		}
		tried = false;
		if (page < PAGES - 1) {
			page += 1;
			window.scrollTo({ top: 0, behavior: 'smooth' });
		} else {
			progress.finishTest();
			goto(href('/mapa'));
		}
	}
	function back() {
		if (page > 0) page -= 1;
	}
	function retake() {
		progress.restart();
		page = 0;
		retaking = true;
	}
</script>

<svelte:head><title>{m.nav_test()} · Mivo</title></svelte:head>

{#if progress.mivoType && !retaking}
	{@const t = progress.mivoType}
	<section class="surface flex flex-col items-center gap-5 rounded-[36px] px-6 py-14 text-center md:py-20">
		<span class="sticker w-40">{@html stickerSvg(t.id, t.name)}</span>
		<p class="font-semibold text-muted">{m.nav_your_mivo()}</p>
		<h1 class="font-name! text-6xl leading-none">{t.name}</h1>
		<div class="flex flex-wrap justify-center gap-3">
			<a href={href('/mapa')} class="btn-primary rounded-full px-5 py-3 text-[15px] font-bold">{m.res_see()} →</a>
			<button type="button" onclick={retake} class="btn-secondary rounded-full px-5 py-3 text-[15px] font-bold">{m.res_redo()}</button>
		</div>
	</section>
{:else}
	<section class="grid flex-1 gap-10 py-4 md:grid-cols-[minmax(0,1fr)_240px] md:gap-16">
		<div class="flex flex-col gap-8">
			<div class="flex flex-col gap-3">
				<div class="flex items-center justify-between text-sm font-semibold">
					<span class="opacity-85">{m.test_page({ n: page + 1, total: PAGES })}</span>
					<span class="opacity-70">{done}/{statements.length}</span>
				</div>
				<div class="h-2 overflow-hidden rounded-full bg-white/25" aria-hidden="true">
					<div class="h-full rounded-full bg-sun transition-[width] duration-500" style="width: {(done / statements.length) * 100}%"></div>
				</div>
			</div>

			{#key page}
				<ol class="flex flex-col gap-4">
					{#each items as it, k (it.index)}
						{@const v = progress.data.test[it.index]}
						<li class="surface statement flex flex-col gap-5 rounded-3xl px-6 py-6 md:px-8 {tried && v === undefined ? 'ring-4 ring-sun' : ''}" style="animation-delay: {k * 70}ms">
							<p id="s{it.index}" class="text-lg font-semibold leading-snug md:text-xl">{it.text()}</p>
							<div class="flex items-center gap-3 md:gap-5" role="radiogroup" aria-labelledby="s{it.index}">
								<span class="hidden w-28 text-right text-sm font-semibold text-muted sm:block">{m.test_scale_low()}</span>
								<div class="flex flex-1 items-center justify-between gap-2 sm:flex-none sm:gap-4">
									{#each SCALE as value (value)}
										{@const size = [44, 36, 28, 36, 44][value + 2]}
										<button
											type="button"
											role="radio"
											aria-checked={v === value}
											aria-label={value === -2 ? m.test_scale_low() : value === 2 ? m.test_scale_high() : String(value)}
											onclick={() => progress.answer(it.index, value)}
											class="dot shrink-0 rounded-full border-[3px] transition {v === value ? 'scale-110' : 'hover:scale-110'}"
											style="width:{size}px;height:{size}px;border-color:{value < 0 ? '#FF6A2B' : value > 0 ? '#2B35F0' : '#B8B4BE'};background:{v === value ? (value < 0 ? '#FF6A2B' : value > 0 ? '#2B35F0' : '#B8B4BE') : 'transparent'}"
										></button>
									{/each}
								</div>
								<span class="hidden w-28 text-sm font-semibold text-muted sm:block">{m.test_scale_high()}</span>
							</div>
							<div class="flex justify-between text-xs font-semibold text-muted sm:hidden">
								<span>{m.test_scale_low()}</span><span>{m.test_scale_high()}</span>
							</div>
						</li>
					{/each}
				</ol>
			{/key}

			<div class="flex items-center gap-4">
				{#if page > 0}
					<button type="button" onclick={back} class="text-[15px] font-semibold underline underline-offset-4 opacity-85">← {m.quiz_back()}</button>
				{/if}
				<button type="button" onclick={next} class="btn-primary ml-auto rounded-full px-6 py-3 text-base font-bold">
					{page < PAGES - 1 ? m.test_next() : m.test_finish()} →
				</button>
			</div>
			{#if tried && !complete}<p class="text-right text-sm font-semibold" role="status">{m.test_missing()}</p>{/if}
		</div>

		<aside class="hidden flex-col items-center gap-4 self-start md:sticky md:top-8 md:flex">
			{#key page}<p class="surface bubble rounded-[20px] rounded-bl-md px-4 py-3 text-center text-[15px] font-semibold">{lines[page]()}</p>{/key}
			<Mivo mood={moods[page]} size={220} />
		</aside>
	</section>
{/if}

<style>
	.statement,
	.bubble {
		animation: in 420ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.statement,
		.bubble {
			animation: none;
		}
	}
</style>
