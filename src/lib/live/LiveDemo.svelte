<script lang="ts">
	import { onMount } from 'svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import type { Locale } from '#lib/data/professions.ts';
	import { puzzles, jobNames } from '#lib/data/daily.ts';
	import { mivoTypes } from '#lib/data/types.ts';
	import { stickerSvg } from '#lib/creature.ts';
	import { Triangle, Diamond, Circle, Square, X, Users, Trophy, Check, Timer } from '@lucide/svelte';
	import { text, fill } from './text.ts';

	const locale = getLocale() as Locale;
	const t = text[locale];
	const href = (path: string) => resolve(localizeHref(path) as Path);

	const ROUNDS = 3;
	const CLUE_EVERY = 5; // seconds between clues
	const ROUND_TIME = 25;
	const NAMES = ['Inès', 'Lucas', 'Noah', 'Emma', 'Yanis', 'Lina', 'Adam', 'Sara', 'Milan', 'Zoé', 'Rayan', 'Julie', 'Bilal', 'Louise'];
	const COLORS = ['#E0243F', '#2B35F0', '#F2A10C', '#1F9D55'];
	const SHAPES = [Triangle, Diamond, Circle, Square];

	type Player = { name: string; mivo: string; score: number; last: number; you?: boolean; prev: number };
	type Round = { id: string; clues: string[]; options: string[]; answer: number };

	let phase = $state<'lobby' | 'round' | 'reveal' | 'podium' | 'map'>('lobby');
	let players = $state<Player[]>([]);
	let rounds: Round[] = [];
	let r = $state(0);
	let time = $state(0);
	let picked = $state<number | null>(null);
	let pickedAt = 0;
	let botAnswers = $state<{ who: number; choice: number; at: number }[]>([]);
	let tick: ReturnType<typeof setInterval> | null = null;
	const me = `${['Comète', 'Pixel', 'Nuage', 'Turbo', 'Mango'][Math.floor(Math.random() * 5)]}${Math.floor(Math.random() * 90 + 10)}`;

	const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(([, v]) => v);

	function setup() {
		const picks = shuffle(puzzles).slice(0, ROUNDS);
		const ids = Object.keys(jobNames);
		rounds = picks.map((p) => {
			const wrong = shuffle(ids.filter((i) => i !== p.id)).slice(0, 3);
			const options = shuffle([p.id, ...wrong]);
			return { id: p.id, clues: p.clues.map((c) => c[locale]), options, answer: options.indexOf(p.id) };
		});
		players = [{ name: me, mivo: shuffle(mivoTypes)[0].id, score: 0, last: 0, prev: 0, you: true }];
		r = 0;
		phase = 'lobby';
		// classmates join one by one
		NAMES.forEach((name, i) =>
			setTimeout(() => {
				if (phase === 'lobby') players = [...players, { name, mivo: mivoTypes[(i * 3) % mivoTypes.length].id, score: 0, last: 0, prev: 0 }];
			}, 500 + i * 380 + Math.random() * 250)
		);
	}

	onMount(() => {
		setup();
		return () => tick && clearInterval(tick);
	});

	const round = $derived(rounds[r]);
	const cluesShown = $derived(Math.min(5, 1 + Math.floor(time / CLUE_EVERY)));
	const answered = $derived(botAnswers.length + (picked !== null ? 1 : 0));

	function startRound() {
		phase = 'round';
		time = 0;
		picked = null;
		players = players.map((p) => ({ ...p, last: 0, prev: p.score }));
		// each classmate answers at some point, more often right as clues come
		botAnswers = [];
		const bots = players.map((p, i) => ({ p, i })).filter(({ p }) => !p.you);
		for (const { i } of bots) {
			const at = 3 + Math.random() * (ROUND_TIME - 6);
			const clueAt = 1 + Math.floor(at / CLUE_EVERY);
			const right = Math.random() < 0.25 + clueAt * 0.13;
			const choice = right ? round.answer : (round.answer + 1 + Math.floor(Math.random() * 3)) % 4;
			setTimeout(() => {
				if (phase === 'round') botAnswers = [...botAnswers, { who: i, choice, at }];
			}, at * 1000);
		}
		tick && clearInterval(tick);
		tick = setInterval(() => {
			time += 0.1;
			if (time >= ROUND_TIME || answered >= players.length) reveal();
		}, 100);
	}

	/** fewer clues and a faster answer: more points (like the real thing) */
	const points = (at: number) => Math.round(1000 - (Math.floor(at / CLUE_EVERY) * 150) - (at % CLUE_EVERY) * 20);

	function pick(i: number) {
		if (phase !== 'round' || picked !== null) return;
		picked = i;
		pickedAt = time;
	}

	function reveal() {
		tick && clearInterval(tick);
		phase = 'reveal';
		players = players.map((p, i) => {
			let gain = 0;
			if (p.you) gain = picked === round.answer ? points(pickedAt) : 0;
			else {
				const a = botAnswers.find((b) => b.who === i);
				gain = a && a.choice === round.answer ? points(a.at) : 0;
			}
			return { ...p, last: gain, score: p.score + gain };
		});
	}

	function next() {
		if (r + 1 < ROUNDS) {
			r++;
			startRound();
		} else phase = 'podium';
	}

	const ranked = $derived([...players].sort((a, b) => b.score - a.score));
	const myRank = $derived(ranked.findIndex((p) => p.you) + 1);
	const counts = $derived([0, 1, 2, 3].map((c) => botAnswers.filter((b) => b.choice === c).length + (picked === c ? 1 : 0)));
	const classMap = $derived(
		mivoTypes
			.map((m) => ({ m, n: players.filter((p) => p.mivo === m.id).length }))
			.filter((x) => x.n)
			.sort((a, b) => b.n - a.n)
	);
	const name = (id: string) => jobNames[id]?.[locale] ?? id;
</script>

<div class="flex min-h-dvh flex-col gap-4 bg-blue px-4 py-4 text-white md:px-6">
	<div class="flex items-center gap-3">
		<a href={href('/ecoles')} class="pill"><X size={16} strokeWidth={2.5} />{t.back}</a>
		<span class="font-name text-[28px] leading-none">mivo</span>
		<span class="rounded-full bg-sun px-3 py-1 text-sm font-bold text-ink-dark">{t.title} · {t.demo}</span>
	</div>

	<div class="grid flex-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
		<!-- the projected board -->
		<section class="board surface flex flex-col overflow-hidden rounded-[28px] text-ink-dark">
			<div class="flex items-center justify-between border-b-2 border-line px-6 py-3 text-sm font-bold uppercase tracking-wide text-muted">
				<span>{t.board}</span>
				{#if phase === 'round' || phase === 'reveal'}<span>{fill(t.round, { n: r + 1, total: ROUNDS })}</span>{/if}
				<span class="flex items-center gap-1.5"><Users size={15} strokeWidth={2.5} />{players.length}</span>
			</div>

			{#if phase === 'lobby'}
				<div class="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
					<p class="text-xl font-semibold text-muted">{t.join_on}</p>
					<p class="font-display text-7xl tracking-[0.12em] md:text-8xl">482 913</p>
					<p class="font-bold">{players.length === 1 ? t.joined_one : fill(t.joined, { n: players.length })}</p>
					<div class="flex max-w-3xl flex-wrap justify-center gap-2">
						{#each players as p (p.name)}
							<span class="chip-in flex items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-[15px] font-bold {p.you ? 'bg-sun outline-2 outline-ink-dark' : 'bg-paper'}"><span class="sticker w-7">{@html stickerSvg(p.mivo, p.mivo)}</span>{p.name}</span>
						{/each}
					</div>
					<button type="button" onclick={startRound} disabled={players.length < 5} class="btn-primary rounded-full px-8 py-4 text-lg font-bold disabled:opacity-40">{t.start} →</button>
					<p class="text-sm text-muted">{t.start_s}</p>
				</div>
			{:else if phase === 'round' || phase === 'reveal'}
				<div class="flex flex-1 flex-col gap-5 p-6 md:p-8">
					<div class="h-3 overflow-hidden rounded-full bg-paper"><div class="h-full rounded-full bg-blue transition-[width] duration-100 ease-linear" style="width:{Math.max(0, 100 - (time / ROUND_TIME) * 100)}%"></div></div>
					<div class="flex items-center justify-between">
						<h2 class="text-3xl md:text-4xl">{t.guess}</h2>
						<span class="flex items-center gap-1.5 rounded-full bg-paper px-4 py-2 font-bold"><Timer size={16} strokeWidth={2.5} />{Math.max(0, Math.ceil(ROUND_TIME - time))}</span>
					</div>
					<ol class="flex flex-col gap-2">
						{#each round.clues.slice(0, phase === 'reveal' ? 5 : cluesShown) as c, i (i)}
							<li class="clue flex gap-3 rounded-2xl bg-paper px-4 py-3 text-lg font-semibold"><span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sun text-sm font-bold">{i + 1}</span>{c}</li>
						{/each}
					</ol>
					<div class="mt-auto grid grid-cols-2 gap-3">
						{#each round.options as o, i (o)}
							{@const Shape = SHAPES[i]}
							<div class="relative flex items-center gap-3 overflow-hidden rounded-2xl px-4 py-4 text-lg font-bold text-white transition {phase === 'reveal' && i !== round.answer ? 'opacity-30' : ''}" style="background:{COLORS[i]}">
								<Shape size={22} strokeWidth={2.5} fill="currentColor" />
								<span class="flex-1">{name(o)}</span>
								{#if phase === 'reveal'}<span class="rounded-full bg-white/25 px-2.5 py-0.5 text-sm">{counts[i]}</span>{/if}
								{#if phase === 'reveal' && i === round.answer}<Check size={24} strokeWidth={3} />{/if}
							</div>
						{/each}
					</div>
					{#if phase === 'round'}
						<p class="text-center font-bold text-muted">{answered === 1 ? t.answer_one : fill(t.answers, { n: answered })}</p>
					{:else}
						<div class="flex flex-col gap-3 rounded-2xl bg-paper p-4">
							<p class="flex items-center gap-2 font-bold"><Trophy size={18} strokeWidth={2.5} />{t.ranking}</p>
							{#each ranked.slice(0, 5) as p, i (p.name)}
								<div class="rank flex items-center gap-3 rounded-xl px-3 py-2 {p.you ? 'bg-sun' : 'bg-white'}">
									<b class="w-5">{i + 1}</b><span class="sticker w-7">{@html stickerSvg(p.mivo, p.mivo)}</span><b class="flex-1">{p.name}</b>
									{#if p.last}<span class="text-sm font-bold text-[#1F9D55]">+{p.last}</span>{/if}
									<span class="w-14 text-right font-display">{p.score}</span>
								</div>
							{/each}
							<button type="button" onclick={next} class="btn-primary self-end rounded-full px-6 py-3 font-bold">{r + 1 < ROUNDS ? t.next : t.end} →</button>
						</div>
					{/if}
				</div>
			{:else if phase === 'podium'}
				<div class="flex flex-1 flex-col items-center justify-center gap-6 p-8">
					<h2 class="text-4xl">{t.podium}</h2>
					<div class="flex items-end gap-4">
						{#each [1, 0, 2] as k (k)}
							{@const p = ranked[k]}
							{#if p}
								<div class="flex flex-col items-center gap-2">
									<span class="sticker w-20">{@html stickerSvg(p.mivo, p.mivo)}</span>
									<b>{p.name}</b>
									<div class="grid w-28 place-items-center rounded-t-2xl font-display text-3xl text-white {k === 0 ? 'h-40 bg-[#F2A10C]' : k === 1 ? 'h-28 bg-[#9AA0B4]' : 'h-20 bg-[#C77B48]'}">{k + 1}</div>
								</div>
							{/if}
						{/each}
					</div>
					<p class="text-xl font-bold">{myRank === 1 ? fill(t.your_rank_1, { total: players.length }) : fill(t.your_rank, { rank: myRank, total: players.length })}</p>
					<button type="button" onclick={() => (phase = 'map')} class="btn-primary rounded-full px-7 py-3.5 font-bold">{t.map} →</button>
				</div>
			{:else}
				<div class="flex flex-1 flex-col gap-5 p-8">
					<div><h2 class="text-4xl">{t.map}</h2><p class="mt-1 text-muted">{t.map_s}</p></div>
					<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
						{#each classMap as { m, n } (m.id)}
							<div class="flex flex-col items-center gap-1 rounded-2xl bg-paper p-3">
								<span class="sticker w-16">{@html stickerSvg(m.id, m.name)}</span>
								<b class="font-name! text-xl">{m.name}</b>
								<span class="font-bold text-muted">× {n}</span>
							</div>
						{/each}
					</div>
					<div class="rounded-2xl bg-sun p-5">
						<p class="font-bold">{t.talk}</p>
						<ul class="mt-2 flex flex-col gap-1 text-[17px]"><li>· {t.talk_1}</li><li>· {t.talk_2}</li><li>· {t.talk_3}</li></ul>
					</div>
					<div class="flex flex-wrap gap-3">
						<button type="button" onclick={setup} class="btn-secondary rounded-full px-6 py-3 font-bold">{t.again}</button>
						<a href={`${href('/ecoles')}#live`} class="btn-primary rounded-full px-6 py-3 font-bold">{t.want} →</a>
					</div>
					<p class="text-sm text-muted">{t.privacy}</p>
				</div>
			{/if}
		</section>

		<!-- your phone, as a student -->
		<aside class="flex flex-col items-center gap-3">
			<p class="text-sm font-bold uppercase tracking-wide opacity-80">{t.phone}</p>
			<div class="phone surface flex w-[300px] flex-col overflow-hidden rounded-[40px] border-[10px] border-ink-dark text-ink-dark">
				<div class="flex items-center justify-between bg-white px-4 py-3 text-sm font-bold"><span class="font-name text-lg">mivo</span><span class="rounded-full bg-sun px-2.5 py-0.5">{me}</span></div>
				<div class="flex min-h-[460px] flex-1 flex-col gap-3 bg-paper p-4">
					{#if phase === 'lobby'}
						<div class="m-auto flex flex-col items-center gap-3 text-center">
							<span class="sticker w-24">{@html stickerSvg(players[0]?.mivo ?? 'volt', '')}</span>
							<p class="text-sm font-semibold text-muted">{t.you_are}</p>
							<p class="font-name! text-2xl">{me}</p>
							<p class="font-bold">{t.waiting}</p>
						</div>
					{:else if phase === 'round'}
						<p class="text-center font-bold">{picked === null ? t.phone_pick : t.phone_sent}</p>
						<div class="grid flex-1 grid-cols-2 gap-3">
							{#each round.options as o, i (o)}
								{@const Shape = SHAPES[i]}
								<button type="button" onclick={() => pick(i)} disabled={picked !== null} class="tap flex flex-col items-center justify-center gap-2 rounded-2xl p-2 text-sm font-bold text-white transition {picked !== null && picked !== i ? 'opacity-30' : ''} {picked === i ? 'ring-4 ring-ink-dark' : ''}" style="background:{COLORS[i]}">
									<Shape size={30} strokeWidth={2.5} fill="currentColor" />{name(o)}
								</button>
							{/each}
						</div>
					{:else if phase === 'reveal'}
						{@const mine = players.find((p) => p.you)}
						<div class="m-auto flex flex-col items-center gap-2 text-center">
							<span class="grid h-20 w-20 place-items-center rounded-full text-white {mine?.last ? 'bg-[#1F9D55]' : 'bg-[#E0243F]'}">{#if mine?.last}<Check size={44} strokeWidth={3} />{:else}<X size={44} strokeWidth={3} />{/if}</span>
							<p class="text-2xl font-bold">{mine?.last ? t.right : t.wrong}</p>
							{#if mine?.last}<p class="font-display text-xl text-[#1F9D55]">{fill(t.pts, { n: mine.last })}</p>{:else}<p class="font-semibold text-muted">{fill(t.was, { job: name(round.id) })}</p>{/if}
							<p class="mt-2 font-bold">#{myRank} · {mine?.score}</p>
						</div>
					{:else}
						<div class="m-auto flex flex-col items-center gap-2 text-center">
							<span class="sticker w-28">{@html stickerSvg(players[0]?.mivo ?? 'volt', '')}</span>
							<p class="font-name! text-3xl">{mivoTypes.find((m) => m.id === players[0]?.mivo)?.name}</p>
							<p class="text-xl font-bold">#{myRank} / {players.length}</p>
						</div>
					{/if}
				</div>
			</div>
		</aside>
	</div>
</div>

<style>
	.pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: rgba(255, 255, 255, 0.15);
		border-radius: 999px;
		padding: 9px 16px;
		font-weight: 700;
		font-size: 15px;
	}
	.board {
		box-shadow: 0 8px 0 rgba(22, 19, 31, 0.3);
	}
	.phone {
		box-shadow: 0 10px 0 rgba(22, 19, 31, 0.3);
	}
	.chip-in,
	.clue,
	.rank {
		animation: pop 320ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
	}
	.tap:active {
		transform: scale(0.96);
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.85);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.chip-in,
		.clue,
		.rank {
			animation: none;
		}
	}
</style>
