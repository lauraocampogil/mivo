<script lang="ts">
	import { Flame, Gamepad2 } from '@lucide/svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import Words from '#lib/components/Words.svelte';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { itemSvg } from '#lib/accessories.ts';
	import { jobNames, dayNumber, puzzleFor } from '#lib/data/daily.ts';
	import { getProfession, type Locale } from '#lib/data/professions.ts';
	import { getSimulation, playPath } from '#lib/data/simulations.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const locale = getLocale() as Locale;
	const today = dayNumber();
	const puzzle = puzzleFor(today);
	const name = (id: string) => jobNames[id]?.[locale] ?? id;
	const MAX = 5;

	if (!progress.data.daily) progress.data.daily = {};
	if (!progress.data.daily[today]) progress.data.daily[today] = { guesses: [], won: false, done: false };
	const round = $derived(progress.data.daily[today]);
	const shown = $derived(Math.min(MAX, round.guesses.length + (round.done ? 0 : 1)));
	const wrong = $derived([...round.guesses].reverse().find((g) => g && g !== puzzle.id));
	const streak = $derived(progress.streak(today));
	// items unlocked by today's game: today's streak just reached their number and it is a record
	const unlockedToday = $derived(round.done && streak === progress.bestStreak ? progress.newAt(streak) : []);
	const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
	const accName: Record<string, () => string> = {
		pin: m.acc_pin,
		skate: m.acc_skate,
		chain: m.acc_chain,
		crown: m.acc_crown,
		aura: m.acc_aura,
		wings: m.acc_wings
	};

	// autocomplete
	let query = $state('');
	let picked = $state<string | null>(null);
	let note = $state('');
	const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ·]/g, '').toLowerCase();
	const suggestions = $derived(
		query.length < 1
			? []
			: Object.keys(jobNames)
					.filter((id) => fold(name(id)).includes(fold(query)))
					.slice(0, 6)
	);

	/** picking a suggestion is a guess */
	function choose(id: string) {
		play(id);
		document.getElementById('guess')?.focus();
	}
	function play(id: string) {
		if (round.done) return;
		if (id && round.guesses.includes(id)) {
			note = m.d_already();
			return;
		}
		note = '';
		const guesses = [...round.guesses, id];
		const won = id === puzzle.id;
		progress.data.daily[today] = { guesses, won, done: won || guesses.length >= MAX };
		query = '';
		picked = null;
	}
	function submit(e: SubmitEvent) {
		e.preventDefault();
		const id = picked ?? suggestions[0];
		if (id) play(id);
	}

	const foundIn = (n: number) => (n === 1 ? m.d_found_one() : m.d_found_in({ n }));
	const winLines = [m.d_win_1, m.d_win_2, m.d_win_3, m.d_win_4, m.d_win_5];
	const mood = $derived<Mood>(round.done ? (round.won ? 'contento' : 'pensativo') : wrong ? 'burlon' : 'pensativo');
	const profession = getProfession(puzzle.id);
	const sim = getSimulation(puzzle.id);

	// share
	let copied = $state(false);
	const grid = $derived(
		Array.from({ length: MAX }, (_, i) => {
			const g = round.guesses[i];
			return g === undefined ? '⬜' : g === puzzle.id ? '🟩' : '🟥';
		}).join('')
	);
	async function share() {
		const text = `Mivo · ${m.d_title()} #${today}\n${grid}\n${round.won ? foundIn(round.guesses.length) : m.d_not_found()}${streak > 1 ? ` · 🔥 ${streak}` : ''}\n${location.origin}/jeu`;
		try {
			if (navigator.share) await navigator.share({ text });
			else {
				await navigator.clipboard.writeText(text);
				copied = true;
			}
		} catch {
			/* cancelled */
		}
	}

	// countdown to midnight in Brussels
	let now = $state(Date.now());
	$effect(() => {
		const id = setInterval(() => (now = Date.now()), 30000);
		return () => clearInterval(id);
	});
	const left = $derived.by(() => {
		const b = new Date(new Date(now).toLocaleString('en-US', { timeZone: 'Europe/Brussels' }));
		const mins = 24 * 60 - (b.getHours() * 60 + b.getMinutes());
		return { h: Math.floor(mins / 60), m: mins % 60 };
	});
</script>

<svelte:head><title>{m.d_title()} #{today} · Mivo</title></svelte:head>

<section class="grid gap-10 py-4 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16">
	<div class="flex flex-col gap-7">
		<div class="flex flex-col gap-3">
			<p class="font-semibold opacity-85">#{today}{#if streak > 1}&nbsp;&nbsp;·&nbsp;&nbsp;<Flame size={15} class="inline -translate-y-px" fill="currentColor" /> {m.d_streak({ n: streak })}{/if}</p>
			<h1 class="text-5xl leading-none md:text-[72px]"><Words text={m.d_title()} /></h1>
			<p class="max-w-xl text-lg opacity-90">{m.d_sub()}</p>
			{#if puzzle.host}<p class="font-semibold">{m.d_host({ host: puzzle.host })}</p>{/if}
		</div>

		<ol class="flex flex-col gap-3">
			{#each puzzle.clues.slice(0, shown) as clue, i (i)}
				{@const g = round.guesses[i]}
				<li class="surface clue flex items-start gap-4 rounded-2xl px-5 py-4">
					<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold {g === undefined ? 'bg-sun' : g === puzzle.id ? 'bg-[#3FBF5A] text-white' : 'bg-[#FF3D6E] text-white'}">{i + 1}</span>
					<div class="flex flex-col gap-1">
						<span class="text-lg font-semibold leading-snug">{clue[locale]}</span>
						{#if g}<span class="text-sm text-muted">{g === puzzle.id ? '✓' : '✗'} {name(g)}</span>{/if}
					</div>
				</li>
			{/each}
		</ol>

		{#if !round.done}
			<form class="relative flex flex-col gap-3" onsubmit={submit}>
				<div class="flex flex-col gap-2 sm:flex-row">
					<label class="sr-only" for="guess">{m.d_placeholder()}</label>
					<input
						id="guess"
						bind:value={query}
						oninput={() => (picked = null)}
						autocomplete="off"
						placeholder={m.d_placeholder()}
						class="w-full rounded-full bg-white px-6 py-4 text-lg text-ink-dark outline-none focus:ring-4 focus:ring-sun"
					/>
					<button class="btn-primary whitespace-nowrap rounded-full px-7 py-4 text-lg font-bold" disabled={!picked && !suggestions.length}>{m.d_guess()}</button>
				</div>
				{#if suggestions.length && !picked}
					<ul class="surface absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-2xl shadow-xl sm:right-36">
						{#each suggestions as id (id)}
							<li><button type="button" onclick={() => choose(id)} class="w-full px-5 py-3 text-left font-semibold hover:bg-paper">{name(id)}</button></li>
						{/each}
					</ul>
				{/if}
				<div class="flex items-center gap-4">
					<button type="button" onclick={() => play('')} class="text-[15px] font-semibold underline underline-offset-4 opacity-90">{m.d_skip()} →</button>
					{#if note}<span class="text-sm font-semibold" role="status">{note}</span>
					{:else if wrong}<span class="text-sm font-semibold" role="status">{m.d_wrong({ job: name(wrong) })}</span>{/if}
				</div>
			</form>
		{:else}
			<div class="surface result flex flex-col gap-4 rounded-[28px] p-7">
				<p class="text-3xl tracking-[0.2em]" aria-label={round.won ? foundIn(round.guesses.length) : m.d_not_found()}>{grid}</p>
				<h2 class="text-3xl leading-tight">{round.won ? winLines[round.guesses.length - 1]() : m.d_lost({ job: name(puzzle.id) })}</h2>
				{#if round.won}<p class="text-lg">{name(puzzle.id)} · {foundIn(round.guesses.length)}</p>{/if}
				<div class="flex flex-wrap items-center gap-3">
					<button type="button" onclick={share} class="btn-primary rounded-full px-6 py-3 font-bold">{m.d_share()}</button>
					{#if profession}
						<a href={href(playPath(profession.id) ?? `/metier/${profession.id}`)} class="btn-secondary inline-flex items-center gap-2 rounded-full px-5 py-3 font-bold"><Gamepad2 size={17} strokeWidth={2.5} />{m.d_try()}</a>
					{/if}
				</div>
				{#if copied}<p class="text-sm font-semibold" role="status">{m.d_copied()}</p>{/if}
				<p class="text-sm text-muted">{m.d_next({ h: left.h, m: left.m })}</p>
			</div>
			{#each unlockedToday as item (item.id)}
				<div class="unlock flex items-center gap-4 rounded-[28px] bg-sun p-5 text-ink-dark">
					<span class="block h-14 w-16 shrink-0">{@html itemSvg(item.id, progress.mivoType?.id ?? 'mivo')}</span>
					<p class="flex-1 text-lg font-bold leading-snug">{m.acc_new({ item: lower(accName[item.id]()) })}</p>
					<a href={`${href('/mapa')}#vestiaire`} class="whitespace-nowrap rounded-full bg-ink-dark px-5 py-2.5 font-bold text-white transition hover:-translate-y-0.5">{m.acc_try()} →</a>
				</div>
			{/each}
			{#if !progress.mivoType}
				<a href={href('/test')} class="self-start text-lg font-bold underline underline-offset-4">{m.d_test()} {m.hero_cta()} →</a>
			{/if}
		{/if}
	</div>

	<aside class="hidden flex-col items-center gap-4 self-start lg:sticky lg:top-8 lg:flex">
		<Mivo {mood} size={240} wear={progress.mivoType ? [] : progress.wearing} />
	</aside>
</section>

<style>
	.unlock {
		animation: pop 520ms cubic-bezier(0.3, 1.6, 0.5, 1) 300ms both;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.85) rotate(-2deg);
		}
	}
	.clue,
	.result {
		animation: in 380ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.unlock,
		.clue,
		.result {
			animation: none;
		}
	}
</style>
