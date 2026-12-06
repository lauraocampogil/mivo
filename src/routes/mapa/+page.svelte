<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import { progress, type Rating } from '#lib/state/progress.svelte.ts';
	import { professions, getProfession, type Locale, type Trait } from '#lib/data/professions.ts';
	import { typeFromScores, mivoTypes } from '#lib/data/types.ts';
	import { getSimulation, playPath } from '#lib/data/simulations.ts';
	import { makeCard, shareCard } from '#lib/share.ts';
	import { stickerSvg, tint } from '#lib/creature.ts';
	import { reveal } from '#lib/motion.ts';
	import Words from '#lib/components/Words.svelte';
	import SaveCard from '#lib/components/SaveCard.svelte';
	import Wardrobe from '#lib/components/Wardrobe.svelte';
	import { account } from '#lib/state/account.svelte.ts';
	import { accountsEnabled } from '#lib/supabase.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const locale = getLocale() as Locale;

	const traits: { key: Trait; label: () => string }[] = [
		{ key: 'people', label: m.trait_people },
		{ key: 'hands', label: m.trait_hands },
		{ key: 'ideas', label: m.trait_ideas },
		{ key: 'create', label: m.trait_create }
	];
	const forces: Record<Trait, (() => string)[]> = {
		people: [m.f_people_1, m.f_people_2, m.f_people_3],
		hands: [m.f_hands_1, m.f_hands_2, m.f_hands_3],
		ideas: [m.f_ideas_1, m.f_ideas_2, m.f_ideas_3],
		create: [m.f_create_1, m.f_create_2, m.f_create_3]
	};
	const tired: Record<Trait, (() => string)[]> = {
		people: [m.t_people_1, m.t_people_2],
		hands: [m.t_hands_1, m.t_hands_2],
		ideas: [m.t_ideas_1, m.t_ideas_2],
		create: [m.t_create_1, m.t_create_2]
	};
	const ratingLabel: Record<Rating, () => string> = { love: m.rate_love, meh: m.rate_meh, no: m.rate_no };

	const type = $derived(progress.mivoType);
	const scores = $derived(progress.traitScores);
	const ranked = $derived((Object.keys(scores) as Trait[]).sort((a, b) => scores[b] - scores[a]));
	const myForces = $derived([forces[ranked[0]][0], forces[ranked[0]][1], forces[ranked[1]][0]]);
	const myTired = $derived([tired[ranked[0]][0], tired[ranked[1]][0]]);
	// the duo: the Mivo strongest where you are weakest
	const duo = $derived.by(() => {
		if (!type) return null;
		const inv = Object.fromEntries((Object.keys(scores) as Trait[]).map((t) => [t, 100 - scores[t]])) as Record<Trait, number>;
		const d = typeFromScores(inv);
		return d.id === type.id ? mivoTypes.find((x) => x.id !== type.id && !x.traits.some((t) => type.traits.includes(t)))! : d;
	});
	const topJobs = $derived([...professions].sort((a, b) => progress.match(b) - progress.match(a)).slice(0, 3));
	const liked = $derived(professions.filter((p) => progress.data.liked.includes(p.id)));
	const simsDone = $derived(Object.entries(progress.data.sims));

	let status = $state('');
	let busy = $state(false);
	async function share() {
		if (!type || busy) return;
		busy = true;
		status = '';
		try {
			const blob = await makeCard(type, {
				kicker: m.type_kicker(),
				title: type.text[locale].title,
				jobsLabel: m.type_jobs(),
				jobs: topJobs.map((p) => p.text[locale].name),
				hook: m.share_hook()
			});
			const result = await shareCard(blob, `mivo-${type.id}.png`, m.share_hook());
			status = result === 'downloaded' ? m.share_done() : result === 'failed' ? m.share_fail() : '';
		} catch {
			status = m.share_fail();
		} finally {
			busy = false;
		}
	}
	const emailResult = () =>
		type
			? account.emailResult({
					locale,
					name: type.name,
					title: type.text[locale].title,
					desc: type.text[locale].desc,
					jobs: topJobs.map((p) => p.text[locale].name),
					link: location.origin
				})
			: Promise.resolve(false);
	const mailto = $derived(
		type
			? `mailto:?subject=${encodeURIComponent(`Mivo : ${type.name}`)}&body=${encodeURIComponent(`${m.type_kicker()} ${type.name} — ${type.text[locale].title}\n\n${type.text[locale].desc}\n\n${location.href}`)}`
			: ''
	);
</script>

<svelte:head><title>{type ? `${type.name} · ` : ''}Mivo</title></svelte:head>

{#if type}
	<section class="surface grid overflow-hidden rounded-[36px] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
		<div class="flex items-center justify-center p-10 md:p-14" style="background: {tint(type.color, 0.35)}">
			<span class="sticker unveil w-56 md:w-72">{@html stickerSvg(type.id, type.name, progress.wearing)}</span>
		</div>
		<div class="flex flex-col gap-5 p-7 md:p-12">
			<p class="font-semibold text-muted">{m.type_you_are()}</p>
			<h1 class="font-name! text-7xl leading-none md:text-8xl"><Words text={type.name} delay={500} /></h1>
			<p class="text-xl font-bold md:text-2xl">{type.text[locale].title}</p>
			<p class="max-w-lg text-lg leading-relaxed text-[#3d3a45]">{type.text[locale].desc}</p>
			<div class="mt-2 flex flex-wrap items-center gap-3">
				<button type="button" onclick={share} disabled={busy} class="btn-primary rounded-full px-5 py-3 text-[15px] font-bold disabled:opacity-50">{m.share_btn()}</button>
				{#if !accountsEnabled}<a href={mailto} class="btn-secondary rounded-full px-5 py-3 text-[15px] font-bold">{m.res_email()}</a>{/if}
			</div>
			{#if status}<p class="text-sm font-semibold" role="status">{status}</p>{/if}
		</div>
	</section>

	<section class="mt-6 grid gap-6 md:grid-cols-3">
		<div class="surface flex flex-col gap-5 rounded-[28px] p-7" use:reveal>
			<h2 class="text-2xl">{m.res_traits()}</h2>
			{#each traits as t (t.key)}
				<div class="flex flex-col gap-1.5">
					<div class="flex justify-between font-semibold"><span>{t.label()}</span><span>{scores[t.key]} %</span></div>
					<div class="h-3 overflow-hidden rounded-full bg-paper"><div class="bar h-full rounded-full" style="width:{scores[t.key]}%;background:{type.color}"></div></div>
				</div>
			{/each}
		</div>
		<div class="surface flex flex-col gap-4 rounded-[28px] p-7" use:reveal={{ delay: 100 }}>
			<h2 class="text-2xl">{m.res_forces()}</h2>
			<ul class="flex flex-col gap-3 text-lg">{#each myForces as f (f)}<li class="flex gap-3"><span aria-hidden="true">✦</span>{f()}</li>{/each}</ul>
			<h2 class="mt-3 text-2xl">{m.res_tired()}</h2>
			<ul class="flex flex-col gap-3 text-lg">{#each myTired as f (f)}<li class="flex gap-3 text-muted"><span aria-hidden="true">–</span>{f()}</li>{/each}</ul>
		</div>
		{#if duo}
			<div class="surface flex flex-col items-start gap-4 rounded-[28px] p-7" use:reveal={{ delay: 200 }}>
				<h2 class="text-2xl">{m.res_duo()}</h2>
				<div class="flex items-center gap-4">
					<span class="sticker w-24">{@html stickerSvg(duo.id, duo.name)}</span>
					<div><span class="font-name block text-3xl">{duo.name}</span><span class="text-muted">{duo.text[locale].title}</span></div>
				</div>
				<p class="text-lg leading-relaxed">{m.res_duo_text({ name: duo.name })}</p>
			</div>
		{/if}
	</section>

	<section class="surface mt-6 flex flex-col gap-6 rounded-[36px] p-7 md:p-12" use:reveal>
		<h2 class="text-3xl md:text-4xl">{m.type_jobs()}</h2>
		<ul class="grid gap-3 md:grid-cols-3">
			{#each topJobs as p (p.id)}
				<li class="flex flex-col gap-1 rounded-2xl bg-paper px-5 py-4">
					<span class="text-sm font-bold" style="color:{type.color === '#FFFFFF' ? '#2B35F0' : '#16131F'}">{progress.match(p)} % compatible</span>
					<span class="text-lg font-semibold">{p.text[locale].name}</span>
					<span class="text-[15px] leading-snug text-muted">{p.text[locale].tagline}</span>
				</li>
			{/each}
		</ul>
		<div class="flex flex-wrap items-center gap-4">
			<a href={href('/descubrir')} class="btn-primary rounded-full px-6 py-3 text-base font-bold">{m.res_next()} →</a>
			<a href={href('/test')} class="text-[15px] font-semibold text-muted underline underline-offset-4">{m.res_redo()}</a>
		</div>
	</section>

	<Wardrobe id={type.id} name={type.name} color={type.color} />

	{#if accountsEnabled}<section class="mt-6"><SaveCard onEmailResult={emailResult} /></section>{/if}

	{#if liked.length || simsDone.length}
		<section class="mt-6 grid gap-6 md:grid-cols-2">
			{#if liked.length}
				<div class="surface flex flex-col gap-4 rounded-[28px] p-7">
					<h2 class="text-2xl">{m.map_liked()}</h2>
					<ul class="flex flex-col gap-2">
						{#each liked as p (p.id)}
							{@const sim = getSimulation(p.id)}
							<li class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3">
								<span class="font-semibold">{p.text[locale].name}</span>
								{#if sim}<a href={href(playPath(p.id) ?? `/simulacion/${sim.id}`)} class="btn-primary rounded-full px-4 py-2 text-sm font-bold">{m.try_sim()}</a>{/if}
							</li>
						{/each}
					</ul>
				</div>
			{/if}
			{#if simsDone.length}
				<div class="surface flex flex-col gap-4 rounded-[28px] p-7">
					<h2 class="text-2xl">{m.map_sims()}</h2>
					{#each simsDone as [simId, ratings] (simId)}
						{@const sim = getSimulation(simId)}
						{#if sim}
							<div class="flex flex-col gap-2">
								<h3 class="font-semibold">{getProfession(sim.professionId)?.text[locale].name}</h3>
								{#each sim.parts as part (part.id)}
									<p class="flex justify-between gap-3 rounded-xl bg-paper px-4 py-2 text-[15px]"><span class="text-muted">{part.label[locale]}</span><b>{ratings[part.id] ? ratingLabel[ratings[part.id]]() : '—'}</b></p>
								{/each}
							</div>
						{/if}
					{/each}
				</div>
			{/if}
		</section>
	{/if}
{:else}
	<section class="surface flex flex-col items-center gap-5 rounded-[36px] px-6 py-16 text-center">
		<span class="sticker w-40">{@html stickerSvg('mivo-pensativo-ninguno')}</span>
		<h1 class="text-4xl md:text-5xl">{m.res_none_title()}</h1>
		<p class="max-w-md text-lg text-muted">{m.res_none_text()}</p>
		<a href={href('/test')} class="btn-primary rounded-full px-6 py-3 text-base font-bold">{m.hero_cta()} →</a>
	</section>
	<Wardrobe id="mivo-contento-ninguno" name="Mivo" color="#2B35F0" />
{/if}

<style>
	.unveil {
		animation: unveil 1200ms ease both;
	}
	@keyframes unveil {
		0% {
			filter: brightness(0);
			transform: scale(0.6) rotate(-6deg);
			opacity: 0;
		}
		35% {
			filter: brightness(0);
			transform: scale(1.05);
			opacity: 1;
		}
		60% {
			filter: brightness(0);
			transform: scale(1);
		}
		100% {
			filter: none;
		}
	}
	.bar {
		animation: grow 900ms 300ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
		transform-origin: left;
	}
	@keyframes grow {
		from {
			transform: scaleX(0);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.unveil,
		.bar {
			animation: none;
		}
	}
</style>
