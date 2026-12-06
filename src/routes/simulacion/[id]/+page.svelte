<script lang="ts">
	import { Timer } from '@lucide/svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import { progress, type Rating } from '#lib/state/progress.svelte.ts';
	import { getProfession, type Locale } from '#lib/data/professions.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const sim = $derived(data.sim);
	const locale = getLocale() as Locale;
	const href = (path: string) => resolve(localizeHref(path) as Path);
	const profession = $derived(getProfession(sim.professionId));

	const scored = $derived(sim.steps.filter((s) => s.kind !== 'intro').length);

	let index = $state(0);
	let phase = $state<'play' | 'feedback' | 'takeover' | 'rate' | 'end'>('play');
	// what you're responsible for: drops on mistakes, someone takes over at 0
	let vital = $state(100);
	let left = $state(0);
	let score = $state(0);
	let lastGood = $state(false);
	let feedback = $state('');

	// per-step answers
	let picked = $state<number | null>(null);
	let order = $state<string[]>([]);
	let selection = $state<string[]>([]);
	let ratings = $state<Record<string, Rating>>({});

	const step = $derived(sim.steps[index]);
	const progressPct = $derived(
		phase === 'rate' || phase === 'end' ? 100 : Math.round((index / sim.steps.length) * 100)
	);

	const mood = $derived<Mood>(
		phase === 'end' ? 'contento' : phase === 'feedback' ? (lastGood ? 'contento' : 'burlon') : step?.kind === 'intro' ? 'burlon' : 'pensativo'
	);
	const mivoLine = $derived(
		phase === 'feedback'
			? lastGood
				? m.mivo_sim_good()
				: m.mivo_sim_bad()
			: phase === 'rate'
				? m.rate_sub()
				: phase === 'end'
					? m.sim_end_good({ score, total: scored })
					: step?.kind === 'intro'
						? m.mivo_sim_intro()
						: m.mivo_sim_think()
	);

	function resolveStep(good: boolean, text: string) {
		lastGood = good;
		if (good) score += 1;
		else vital = Math.max(0, vital - 34);
		feedback = text;
		phase = 'feedback';
	}

	// countdown for timed steps
	$effect(() => {
		if (phase !== 'play' || !step?.timer) return;
		left = step.timer;
		const id = setInterval(() => {
			left -= 1;
			if (left <= 0) {
				clearInterval(id);
				vital = Math.max(0, vital - 6); // running out costs a little more than a wrong answer
				const s = step;
				const why = s.kind === 'choice' ? (s.choices.find((c) => c.good)?.feedback[locale] ?? '') : s.kind === 'order' || s.kind === 'pick' ? s.fail[locale] : '';
				resolveStep(false, `${m.sim_timeout()} ${why}`);
			}
		}, 1000);
		return () => clearInterval(id);
	});
	const vitalColor = $derived(vital > 60 ? '#3FBF5A' : vital > 30 ? '#FFA51C' : '#FF3D6E');

	function next() {
		picked = null;
		order = [];
		selection = [];
		feedback = '';
		if (vital <= 0 && phase !== 'takeover') {
			phase = 'takeover';
		} else if (index < sim.steps.length - 1 && phase !== 'takeover') {
			index += 1;
			phase = 'play';
		} else {
			phase = 'rate';
		}
		if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function choose(i: number) {
		if (step.kind !== 'choice' || phase !== 'play') return;
		picked = i;
		const c = step.choices[i];
		resolveStep(c.good, c.feedback[locale]);
	}

	function toggleOrder(id: string) {
		if (phase !== 'play') return;
		order = order.includes(id) ? order.filter((x) => x !== id) : [...order, id];
	}

	function togglePick(id: string) {
		if (phase !== 'play') return;
		selection = selection.includes(id) ? selection.filter((x) => x !== id) : [...selection, id];
	}

	function check() {
		if (step.kind === 'order') {
			const good = step.answer.every((id, i) => order[i] === id);
			resolveStep(good, good ? step.success[locale] : step.fail[locale]);
		} else if (step.kind === 'pick') {
			const good = step.answer.length === selection.length && step.answer.every((id) => selection.includes(id));
			resolveStep(good, good ? step.success[locale] : step.fail[locale]);
		}
	}

	function saveRatings() {
		progress.saveSim(sim.id, { ...ratings });
		phase = 'end';
		if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	const rateOptions: { key: Rating; label: () => string }[] = [
		{ key: 'love', label: m.rate_love },
		{ key: 'meh', label: m.rate_meh },
		{ key: 'no', label: m.rate_no }
	];
</script>

<svelte:head>
	<title>{profession?.text[locale].name} · Mivo</title>
</svelte:head>

<div class="mb-8 flex flex-col gap-3">
	<div class="flex items-center justify-between text-sm font-semibold text-muted">
		<span>{profession?.text[locale].name}</span>
		{#if phase === 'play' || phase === 'feedback'}
			<span>{m.sim_step({ n: index + 1, total: sim.steps.length })}</span>
		{/if}
	</div>
	<div class="h-2 overflow-hidden rounded-full bg-line">
		<div class="h-full rounded-full bg-sun transition-[width] duration-500" style="width: {progressPct}%"></div>
	</div>
	<div class="surface mt-2 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl px-5 py-3">
		<span class="text-sm font-bold">{sim.stakes.label[locale]}</span>
		<div class="h-3 min-w-40 flex-1 overflow-hidden rounded-full bg-paper" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={vital} aria-label={sim.stakes.label[locale]}>
			<div class="h-full rounded-full transition-all duration-500" style="width:{vital}%;background:{vitalColor}"></div>
		</div>
		{#if phase === 'play' && step?.timer}
			<span class="timer rounded-full px-3 py-1 text-base font-bold tabular-nums {left <= 8 ? 'urgent' : ''}" aria-live="off"><Timer size={15} class="mr-1 inline -translate-y-px" strokeWidth={2.5} />0:{String(Math.max(0, left)).padStart(2, '0')}</span>
		{/if}
	</div>
</div>

<section class="grid flex-1 gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12">
	<div class="flex items-end gap-4 md:sticky md:top-8 md:flex-col md:items-start md:self-start">
		<div class="w-24 shrink-0 md:w-64"><Mivo mood={phase === 'takeover' ? 'pensativo' : mood} hat={sim.hat} size={256} /></div>
		<p class="card mb-3 flex-1 rounded-3xl rounded-bl-md px-5 py-4 text-base font-semibold leading-snug md:mb-0 md:rounded-bl-3xl md:rounded-tl-md md:text-lg" aria-live="polite">
			{mivoLine}
		</p>
	</div>

	<div class="card flex flex-col gap-6 rounded-3xl p-7 md:p-9">
		{#if phase === 'play' || phase === 'feedback'}
			<div class="flex flex-col gap-2">
				<span class="font-display text-sm font-bold text-muted">{step.time}</span>
				<h1 class="text-2xl font-bold md:text-3xl">{step.title[locale]}</h1>
				<p class="text-lg leading-snug text-muted">{step.text[locale]}</p>
			</div>

			{#if step.kind === 'intro'}
				<button type="button" onclick={next} class="btn-primary self-start rounded-full px-5 py-2.5 text-base font-bold">{m.sim_start()}</button>
			{:else if step.kind === 'choice'}
				<div class="flex flex-col gap-3">
					{#each step.choices as choice, i (i)}
						{@const st = phase === 'feedback' ? (choice.good ? 'good' : picked === i ? 'bad' : 'idle') : 'idle'}
						<button
							type="button"
							onclick={() => choose(i)}
							disabled={phase === 'feedback'}
							class="rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition
								{st === 'good' ? 'border-emerald-600 bg-emerald-50' : st === 'bad' ? 'border-rose-600 bg-rose-50' : 'border-line bg-white hover:border-ink'}
								{phase === 'feedback' && st === 'idle' ? 'opacity-50' : ''}"
						>{choice.text[locale]}</button>
					{/each}
				</div>
			{:else if step.kind === 'order'}
				<div class="flex flex-col gap-3">
					{#each step.items as item (item.id)}
						{@const pos = order.indexOf(item.id)}
						<button
							type="button"
							onclick={() => toggleOrder(item.id)}
							disabled={phase === 'feedback'}
							aria-pressed={pos >= 0}
							class="flex items-center gap-4 rounded-2xl border-2 px-4 py-3 text-left transition {pos >= 0 ? 'border-ink bg-paper' : 'border-line bg-white hover:border-ink'}"
						>
							<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-extrabold {pos >= 0 ? 'bg-ink text-white' : 'bg-paper text-muted'}">{pos >= 0 ? pos + 1 : '·'}</span>
							<span class="flex flex-col">
								<span class="font-bold">{item.label[locale]}</span>
								<span class="text-muted">{item.detail[locale]}</span>
							</span>
						</button>
					{/each}
					{#if phase === 'play'}
						<div class="flex flex-wrap items-center gap-3">
							<button type="button" onclick={check} disabled={order.length < step.items.length} class="btn-primary rounded-full px-5 py-2.5 text-[15px] font-bold disabled:opacity-40">{m.sim_check()}</button>
							<button type="button" onclick={() => (order = [])} class="text-sm font-semibold text-muted underline">{m.sim_reset()}</button>
						</div>
					{/if}
				</div>
			{:else if step.kind === 'pick'}
				<div class="flex flex-col gap-3">
					<div class="grid gap-3 sm:grid-cols-2">
						{#each step.items as item (item.id)}
							{@const on = selection.includes(item.id)}
							{@const right = step.answer.includes(item.id)}
							<button
								type="button"
								onclick={() => togglePick(item.id)}
								disabled={phase === 'feedback'}
								aria-pressed={on}
								class="flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition
									{phase === 'feedback' ? (right ? 'border-emerald-600 bg-emerald-50' : on ? 'border-rose-600 bg-rose-50' : 'border-line opacity-50') : on ? 'border-ink bg-paper' : 'border-line bg-white hover:border-ink'}"
							>
								<span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 {on ? 'border-ink bg-ink text-white' : 'border-line'}" aria-hidden="true">{on ? '✓' : ''}</span>
								{item.label[locale]}
							</button>
						{/each}
					</div>
					{#if phase === 'play'}
						<button type="button" onclick={check} disabled={selection.length === 0} class="btn-primary self-start rounded-full px-5 py-2.5 text-[15px] font-bold disabled:opacity-40">{m.sim_check()}</button>
					{/if}
				</div>
			{/if}

			{#if phase === 'feedback'}
				<div class="rounded-2xl px-5 py-4 {lastGood ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}" role="status">
					<p class="text-base font-semibold leading-snug">{feedback}</p>
				</div>
				<button type="button" onclick={next} class="btn-primary self-start rounded-full px-5 py-2.5 text-base font-bold">{m.sim_next()}</button>
			{/if}
		{:else if phase === 'takeover'}
			<div class="flex flex-col gap-3">
				<h1 class="text-2xl font-bold md:text-3xl">{m.sim_takeover_title()}</h1>
				<p class="text-lg leading-relaxed">{sim.stakes.takeover[locale]}</p>
			</div>
			<button type="button" onclick={next} class="btn-primary self-start rounded-full px-5 py-2.5 text-base font-bold">{m.sim_next()}</button>
		{:else if phase === 'rate'}
			<div class="flex flex-col gap-2">
				<h1 class="text-2xl font-bold md:text-3xl">{m.rate_title()}</h1>
				<p class="text-lg text-muted">{m.rate_sub()}</p>
			</div>
			<div class="flex flex-col gap-5">
				{#each sim.parts as part (part.id)}
					<fieldset class="flex flex-col gap-2">
						<legend class="mb-2 text-base font-bold">{part.label[locale]}</legend>
						<div class="grid grid-cols-3 gap-2">
							{#each rateOptions as opt (opt.key)}
								<button
									type="button"
									onclick={() => (ratings[part.id] = opt.key)}
									aria-pressed={ratings[part.id] === opt.key}
									class="rounded-2xl border-2 px-3 py-3 text-sm font-bold transition {ratings[part.id] === opt.key ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'}"
								>{opt.label()}</button>
							{/each}
						</div>
					</fieldset>
				{/each}
			</div>
			<button
				type="button"
				onclick={saveRatings}
				disabled={Object.keys(ratings).length < sim.parts.length}
				class="btn-primary self-start rounded-full px-5 py-2.5 text-base font-bold disabled:opacity-40"
			>{m.rate_save()}</button>
		{:else}
			<div class="flex flex-col gap-2">
				<h1 class="text-3xl font-bold md:text-4xl">{m.sim_end_title()}</h1>
				<p class="text-xl font-semibold">{m.sim_end_good({ score, total: scored })}</p>
			</div>
			<div class="flex flex-col gap-1">
				<h2 class="font-semibold">{m.sim_reality()}</h2>
				<p class="text-base leading-snug">{sim.reality[locale]}</p>
			</div>
			{#if profession}
				<div class="flex flex-col gap-1">
					<h2 class="font-semibold">{m.sim_studies()}</h2>
					<p class="text-base leading-snug">{profession.text[locale].studies}</p>
					<a href={href(`/metier/${profession.id}`) + '#etudes'} class="mt-1 font-bold underline underline-offset-4">{m.job_studies_title()} →</a>
				</div>
			{/if}
			<div class="flex flex-col gap-3 sm:flex-row">
				<a href={href('/mapa')} class="btn-primary rounded-full px-5 py-2.5 text-center text-base font-bold">{m.sim_to_map()}</a>
				<a href={href('/descubrir')} class="btn-secondary rounded-full px-5 py-2.5 text-center text-base font-bold">{m.sim_more()}</a>
			</div>
		{/if}
	</div>
</section>

<style>
	.timer {
		background: #ffe14d;
		color: #16131f;
	}
	.timer.urgent {
		background: #ff3d6e;
		color: #fff;
		animation: pulse 1s ease-in-out infinite;
	}
	@keyframes pulse {
		50% {
			transform: scale(1.08);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.timer.urgent {
			animation: none;
		}
	}
</style>
