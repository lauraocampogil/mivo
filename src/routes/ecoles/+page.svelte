<script lang="ts">
	import { Timer, Play } from '@lucide/svelte';
	import { joinWaitlist } from '#lib/waitlist.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { stickerSvg } from '#lib/creature.ts';
	import { reveal } from '#lib/motion.ts';
	import Words from '#lib/components/Words.svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref } from '#lib/paraglide/runtime.js';

	const href = (path: string) => resolve(localizeHref(path) as Path);

	let email = $state('');
	let sent = $state(false);
	async function notify(e: SubmitEvent) {
		e.preventDefault();
		await joinWaitlist(email, 'ecoles');
		sent = true;
	}
	const steps = [
		[m.live_s1_t, m.live_s1_s],
		[m.live_s2_t, m.live_s2_s],
		[m.live_s3_t, m.live_s3_s],
		[m.live_s4_t, m.live_s4_s]
	];
	// a fake class map for the mock-up
	const classMap = [
		{ id: 'volt', n: 6 },
		{ id: 'lumi', n: 5 },
		{ id: 'pixa', n: 4 },
		{ id: 'zeno', n: 3 },
		{ id: 'mello', n: 3 },
		{ id: 'zaza', n: 2 }
	];
</script>

<svelte:head><title>Mivo Live · {m.nav_schools()}</title></svelte:head>

<section id="live" class="grid scroll-mt-24 items-center gap-12 py-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
	<div class="flex flex-col gap-6">
		<p class="font-semibold opacity-85">{m.live_kicker()}</p>
		<h1 class="text-5xl leading-[0.98] md:text-[68px]"><Words text={m.live_title()} /></h1>
		<p class="max-w-[560px] text-xl leading-relaxed opacity-90">{m.live_text()}</p>
		<a href={href('/jouer/live')} class="btn-primary inline-flex items-center gap-2 self-start rounded-full px-7 py-4 text-lg font-bold"><Play size={18} strokeWidth={2.5} fill="currentColor" />{m.live_try()}</a>
		{#if sent}
			<p class="font-semibold">{m.schools_thanks()}</p>
		{:else}
			<form class="flex flex-col gap-2.5 sm:flex-row" onsubmit={notify}>
				<label class="sr-only" for="email">Email</label>
				<input id="email" type="email" required bind:value={email} placeholder={m.schools_placeholder()} class="w-full rounded-full bg-white px-5 py-3.5 text-[15px] text-ink-dark outline-none focus:ring-2 focus:ring-sun sm:w-[320px]" />
				<button class="btn-primary whitespace-nowrap rounded-full px-6 py-3.5 text-[15px] font-bold">{m.schools_cta()}</button>
			</form>
		{/if}
		<p class="text-sm opacity-75">{m.live_soon()}</p>
	</div>

	<!-- mock-up: the projected screen + a phone -->
	<div class="relative" aria-hidden="true">
		<div class="board rounded-[28px] border-[6px] border-ink-dark bg-white p-6 text-ink-dark shadow-2xl md:p-8">
			<div class="flex items-center justify-between">
				<span class="font-name text-3xl text-blue">mivo <span class="font-sans text-base font-bold text-ink-dark">Live</span></span>
				<span class="flex items-center gap-1.5 rounded-full bg-sun px-4 py-1.5 text-sm font-bold"><Timer size={15} strokeWidth={2.5} />0:12</span>
			</div>
			<p class="mt-5 text-sm font-semibold text-muted">{m.live_join()}</p>
			<p class="font-display text-5xl tracking-[0.15em] md:text-6xl">482 913</p>
			<p class="mt-5 rounded-2xl bg-paper px-5 py-4 text-lg font-semibold leading-snug">{m.live_q()}</p>
			<div class="mt-5 flex items-end gap-2">
				{#each classMap as c (c.id)}
					<div class="flex flex-1 flex-col items-center gap-1">
						<span class="sticker w-10">{@html stickerSvg(c.id, c.id)}</span>
						<div class="bar w-full rounded-t-lg bg-blue" style="height:{c.n * 14}px"></div>
						<span class="text-xs font-bold">{c.n}</span>
					</div>
				{/each}
			</div>
			<p class="mt-3 text-right text-sm font-semibold text-muted">{m.live_players({ n: 23 })}</p>
		</div>
		<div class="phone absolute -bottom-10 -left-4 hidden w-40 rounded-[26px] border-[5px] border-ink-dark bg-blue p-3 text-white shadow-xl sm:block md:-left-10">
			<p class="text-center text-xs font-bold opacity-80">482 913</p>
			<span class="sticker mx-auto mt-1 block w-16">{@html stickerSvg('volt', 'Volt')}</span>
			<div class="mt-2 flex flex-col gap-1.5 text-[11px] font-bold text-ink-dark">
				<span class="rounded-lg bg-white px-2 py-1.5">Infirmier·ère</span>
				<span class="rounded-lg bg-sun px-2 py-1.5">Boulanger·ère</span>
				<span class="rounded-lg bg-white px-2 py-1.5">Comptable</span>
			</div>
		</div>
	</div>
</section>

<section class="mt-24 grid gap-6 md:grid-cols-4">
	{#each steps as [t, sub], i (i)}
		<div class="surface flex flex-col gap-2 rounded-[28px] p-6" use:reveal={{ delay: i * 90 }}>
			<span class="flex h-10 w-10 items-center justify-center rounded-full bg-sun font-bold">{i + 1}</span>
			<b class="text-lg">{t()}</b>
			<span class="leading-snug text-muted">{sub()}</span>
		</div>
	{/each}
</section>
<p class="mt-6 text-center text-sm opacity-75">{m.live_privacy()}</p>

<style>
	.board {
		rotate: 1.5deg;
	}
	.phone {
		rotate: -6deg;
	}
	.bar {
		animation: grow 900ms 400ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
		transform-origin: bottom;
	}
	@keyframes grow {
		from {
			transform: scaleY(0);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			animation: none;
		}
	}
</style>
