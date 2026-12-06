<script lang="ts">
	// Fin de partie : « Ça t'a plu ? ». Ton Mivo vient de ce que tu aimes, pas de ton score.
	// Il apparaît après 3 métiers notés, et il s'affine à chaque nouveau métier.
	import { Heart, Meh, ThumbsDown, Users, Hammer, Brain, Palette, Check, ArrowRight } from '@lucide/svelte';
	import { onMount } from 'svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { getProfession, type Locale, type Trait } from '#lib/data/professions.ts';
	import { progress, type Rating } from '#lib/state/progress.svelte.ts';
	import { stickerSvg } from '#lib/creature.ts';
	import { games } from '#lib/data/simulations.ts';

	let { job, score, good }: { job: string; score: number; good: boolean } = $props();
	const locale = getLocale() as Locale;
	const href = (path: string) => resolve(localizeHref(path) as Path);
	const T = {
		fr: {
			q: 'Ce métier, ça t’a plu ?',
			love: 'J’adore',
			meh: 'Bof',
			no: 'Pas pour moi',
			why: 'Qu’est-ce qui t’a plu ?',
			why_s: 'Choisis tout ce qui compte pour toi.',
			people: 'Aider, parler aux gens',
			hands: 'Faire avec mes mains',
			ideas: 'Résoudre un problème',
			create: 'Créer quelque chose',
			ok: 'Valider',
			skip: 'Passer',
			good: 'Et tu t’es bien débrouillé·e : tu as des facilités.',
			building: 'Ton Mivo se dessine…',
			building_s: '{n}/3 métiers notés. Encore {k} et il apparaît.',
			none: 'Pas encore de coup de cœur. C’est normal : essaie d’autres métiers.',
			yours: 'Ton Mivo',
			because: 'Parce que tu as aimé {jobs}.',
			refine: 'Il s’affine à chaque métier que tu notes.',
			next: 'À essayer ensuite',
			thanks: 'Noté !'
		},
		nl: {
			q: 'Vond je dit beroep leuk?',
			love: 'Super',
			meh: 'Gaat wel',
			no: 'Niet voor mij',
			why: 'Wat vond je leuk?',
			why_s: 'Kies alles wat voor jou telt.',
			people: 'Mensen helpen, praten',
			hands: 'Met mijn handen werken',
			ideas: 'Een probleem oplossen',
			create: 'Iets creëren',
			ok: 'Bevestigen',
			skip: 'Overslaan',
			good: 'En je deed het goed: je hebt er aanleg voor.',
			building: 'Je Mivo krijgt vorm…',
			building_s: '{n}/3 beroepen beoordeeld. Nog {k} en hij verschijnt.',
			none: 'Nog geen favoriet. Normaal: probeer andere beroepen.',
			yours: 'Jouw Mivo',
			because: 'Omdat je {jobs} leuk vond.',
			refine: 'Hij wordt scherper met elk beroep dat je beoordeelt.',
			next: 'Probeer hierna',
			thanks: 'Genoteerd!'
		},
		en: {
			q: 'Did you like this job?',
			love: 'Loved it',
			meh: 'Meh',
			no: 'Not for me',
			why: 'What did you like?',
			why_s: 'Pick everything that matters to you.',
			people: 'Helping, talking to people',
			hands: 'Working with my hands',
			ideas: 'Solving a problem',
			create: 'Creating something',
			ok: 'Confirm',
			skip: 'Skip',
			good: 'And you did well: you’ve got a knack for it.',
			building: 'Your Mivo is taking shape…',
			building_s: '{n}/3 jobs rated. {k} more and it appears.',
			none: 'No favourite yet. That’s normal: try other jobs.',
			yours: 'Your Mivo',
			because: 'Because you liked {jobs}.',
			refine: 'It gets sharper with every job you rate.',
			next: 'Try next',
			thanks: 'Noted!'
		}
	}[locale];
	const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
	const name = (id: string) => getProfession(id)?.text[locale].name ?? id;

	// svelte-ignore state_referenced_locally
	let step = $state<'ask' | 'why' | 'done'>(progress.data.ratings?.[job] ? 'done' : 'ask');
	let rating = $state<Rating | null>(null);
	let why = $state<Trait[]>([]);
	const traits: { id: Trait; Icon: typeof Users }[] = [
		{ id: 'people', Icon: Users },
		{ id: 'hands', Icon: Hammer },
		{ id: 'ideas', Icon: Brain },
		{ id: 'create', Icon: Palette }
	];

	onMount(() => progress.recordPlay(job, score));

	function pick(r: Rating) {
		rating = r;
		if (r === 'no') save();
		else step = 'why';
	}
	function save() {
		progress.rate(job, rating ?? 'meh', why);
		step = 'done';
	}

	const mivo = $derived(step === 'done' ? progress.mivoType : null);
	const count = $derived(step === 'done' ? progress.ratedCount : 0);
	/** playable jobs you haven't rated, closest to what you like */
	const nextJobs = $derived.by(() => {
		if (step !== 'done') return [];
		const i = progress.interests();
		return Object.keys(games)
			.filter((id) => !progress.data.ratings?.[id])
			.map((id) => ({ id, s: (getProfession(id)?.traits ?? []).reduce((n, t) => n + i[t], 0) }))
			.sort((a, b) => b.s - a.s)
			.slice(0, 2);
	});
</script>

<div class="flex w-full flex-col gap-3 rounded-2xl bg-[#EEF0FF] p-4 text-left">
	{#if step === 'ask'}
		<p class="text-center text-lg font-bold">{T.q}</p>
		<div class="grid grid-cols-3 gap-2">
			<button type="button" onclick={() => pick('love')} class="rate"><Heart size={22} strokeWidth={2.5} class="text-[#E0244F]" />{T.love}</button>
			<button type="button" onclick={() => pick('meh')} class="rate"><Meh size={22} strokeWidth={2.5} />{T.meh}</button>
			<button type="button" onclick={() => pick('no')} class="rate"><ThumbsDown size={22} strokeWidth={2.5} />{T.no}</button>
		</div>
	{:else if step === 'why'}
		<p class="text-lg font-bold leading-tight">{T.why}</p>
		<p class="-mt-2 text-[13px] opacity-70">{T.why_s}</p>
		<div class="grid grid-cols-2 gap-2">
			{#each traits as { id, Icon } (id)}
				{@const on = why.includes(id)}
				<button type="button" aria-pressed={on} onclick={() => (why = on ? why.filter((w) => w !== id) : [...why, id])} class="chip {on ? 'on' : ''}">
					{#if on}<Check size={15} strokeWidth={3} />{:else}<Icon size={15} strokeWidth={2.5} />{/if}{T[id]}
				</button>
			{/each}
		</div>
		<div class="flex items-center justify-end gap-3">
			<button type="button" onclick={save} class="text-sm font-semibold underline underline-offset-4 opacity-70">{T.skip}</button>
			<button type="button" onclick={save} class="btn-primary rounded-full px-5 py-2.5 font-bold">{T.ok}</button>
		</div>
	{:else}
		{#if good}<p class="text-[13px] font-semibold opacity-75">{T.thanks} {T.good}</p>{/if}
		{#if mivo}
			<div class="flex items-center gap-3">
				<span class="sticker block w-20 shrink-0">{@html stickerSvg(mivo.id, mivo.name)}</span>
				<span class="flex flex-col">
					<small class="font-bold uppercase tracking-wide opacity-60">{T.yours}</small>
					<b class="text-xl">{mivo.name}</b>
					<span class="text-[13px] leading-snug opacity-80">{mivo.text[locale].title}.</span>
					{#if progress.loved.length}<span class="text-[13px] leading-snug opacity-80">{fill(T.because, { jobs: progress.loved.slice(0, 3).map(name).join(', ') })} {T.refine}</span>{/if}
				</span>
			</div>
		{:else if count >= 3}
			<p class="text-[14px] font-semibold">{T.none}</p>
		{:else}
			<div class="flex items-center gap-3">
				<span class="sticker block w-16 shrink-0 opacity-40 grayscale">{@html stickerSvg('mivo-pensativo-ninguno', 'Mivo')}</span>
				<span class="flex flex-col">
					<b class="text-lg">{T.building}</b>
					<span class="text-[13px] opacity-75">{fill(T.building_s, { n: count, k: 3 - count })}</span>
					<span class="mt-1 flex gap-1">{#each [0, 1, 2] as i (i)}<span class="h-2 w-8 rounded-full {i < count ? 'bg-blue' : 'bg-white'}"></span>{/each}</span>
				</span>
			</div>
		{/if}
		{#if nextJobs.length}
			<p class="mt-1 text-xs font-bold uppercase tracking-wide opacity-60">{T.next}</p>
			<div class="grid grid-cols-2 gap-2">
				{#each nextJobs as j (j.id)}
					<a href={href(games[j.id])} data-sveltekit-reload class="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2.5 text-[14px] font-bold">{name(j.id)}<ArrowRight size={15} strokeWidth={2.5} /></a>
				{/each}
			</div>
		{/if}
	{/if}
</div>

<style>
	.rate {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		border-radius: 16px;
		background: #fff;
		padding: 12px 6px;
		font-weight: 800;
		font-size: 14px;
		box-shadow: 0 3px 0 rgba(22, 19, 31, 0.15);
		transition: translate 120ms ease;
	}
	.rate:hover {
		translate: 0 -2px;
	}
	.chip {
		display: flex;
		align-items: center;
		gap: 6px;
		border-radius: 12px;
		background: #fff;
		padding: 9px 10px;
		font-weight: 700;
		font-size: 13px;
		text-align: left;
		border: 2px solid transparent;
	}
	.chip.on {
		background: #ffe14d;
		border-color: #16131f;
	}
</style>
