<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { localizeHref } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { questions, QUIZ_LENGTH } from '#lib/data/quiz.ts';
	import type { Trait } from '#lib/data/professions.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);

	// next unanswered question (the home page answers the first one)
	let step = $state(Math.min(progress.data.quiz.length, QUIZ_LENGTH - 1));
	const q = $derived(questions[step]);
	const moods: Mood[] = ['normal', 'pensativo', 'burlon', 'contento'];

	function pick(trait: Trait | null) {
		progress.answer(step, trait);
		if (step < QUIZ_LENGTH - 1) step += 1;
		else goto(href('/descubrir'));
	}
	function back() {
		if (step > 0) step -= 1;
		else goto(href('/'));
	}
</script>

<svelte:head><title>Mivo · {m.nav_cta()}</title></svelte:head>

<section class="grid flex-1 items-center gap-10 py-6 md:grid-cols-[minmax(0,1fr)_260px] md:gap-20">
	<div class="flex flex-col gap-8">
		<div class="flex items-center gap-4">
			<button type="button" onclick={back} class="text-[15px] font-semibold underline underline-offset-4 opacity-85">← {m.quiz_back()}</button>
			<div class="flex max-w-xs flex-1 gap-1.5" aria-hidden="true">
				{#each questions as _, i (i)}<span class="h-1.5 flex-1 rounded-full {i <= step ? 'bg-sun' : 'bg-white/30'}"></span>{/each}
			</div>
			<span class="text-sm font-semibold opacity-80">{m.quiz_step({ n: step + 1 })}</span>
		</div>

		{#key step}
			<h1 class="question max-w-[760px] text-[40px] leading-[1.02] md:text-[64px]">{q.title()}</h1>
			<div class="question grid max-w-[760px] gap-3 sm:grid-cols-2">
				{#each q.answers as a (a.trait)}
					<button
						type="button"
						onclick={() => pick(a.trait)}
						class="chip rounded-2xl px-5 py-4 text-left text-lg font-semibold {progress.data.quiz[step] === a.trait ? 'bg-sun!' : ''}"
					>{a.label()}</button>
				{/each}
			</div>
		{/key}
		{#if step === 0}
			<button type="button" class="self-start text-[15px] font-semibold underline underline-offset-4" onclick={() => pick(null)}>{m.hero_unsure()}</button>
		{/if}
	</div>
	<div class="hidden justify-center md:flex"><Mivo mood={moods[step]} size={240} /></div>
</section>

<style>
	.question {
		animation: in 260ms ease both;
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.question {
			animation: none;
		}
	}
</style>
