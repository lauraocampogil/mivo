<script lang="ts">
	// Page « Le jeu de votre métier » : l'offre pour les employeurs, les secteurs et les écoles.
	import { Play, Users, Megaphone, Smartphone, Gamepad2, QrCode, MapPin, BarChart3, Check, ArrowRight } from '@lucide/svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { joinWaitlist } from '#lib/waitlist.ts';
	import { reveal } from '#lib/motion.ts';
	import { games } from '#lib/data/simulations.ts';
	import { getProfession, type Locale } from '#lib/data/professions.ts';

	const locale = getLocale() as Locale;
	const href = (path: string) => resolve(localizeHref(path) as Path);
	const T = {
		fr: {
			kicker: 'Pour les employeurs, les secteurs et les écoles',
			title: 'Le jeu de votre métier.',
			text: 'Les jeunes ne choisissent pas un métier qu’ils ne connaissent pas. On transforme le vôtre en stage d’un jour, jouable en 2 minutes, sur téléphone et ordinateur. Réaliste, avec vos vraies règles.',
			try: 'Essayer un exemple',
			why: 'Pourquoi un jeu ?',
			p1: 'Votre métier est mal connu', p1s: 'Beaucoup de jeunes n’ont jamais vu de près ce que fait un·e électricien·ne, un·e infirmier·ère ou un·e technicien·ne.',
			p2: 'Les brochures n’accrochent plus', p2s: 'Une affiche se regarde 3 secondes. Un jeu se joue, se rejoue, et s’envoie aux potes.',
			p3: 'Ils vivent sur leur téléphone', p3s: 'Le jeu va où ils sont : en classe, au salon, sur les réseaux.',
			get: 'Ce que vous recevez',
			g1: 'Une simulation de votre métier', g1s: 'Construite avec vos équipes : vos vrais gestes, vos vraies règles de sécurité, vos vrais imprévus.',
			g2: 'Votre lien et votre QR code', g2s: 'Pour les salons, les journées portes ouvertes, votre site carrière et vos réseaux.',
			g3: 'Une place dans Mivo City', g3s: 'Votre métier rejoint la ville, à côté des autres. Les joueurs le découvrent en se baladant.',
			g4: 'Des chiffres clairs', g4s: 'Parties jouées, temps passé, qui a aimé le métier. Anonymes, sans pub, sans revente de données.',
			how: 'Comment ça se passe',
			h1: 'Une demi-journée avec vous', h1s: 'On observe le métier sur le terrain et on note ce qui le rend unique.',
			h2: 'On construit le jeu', h2s: 'Vous le testez avec vos équipes à chaque étape, jusqu’à ce qu’il sonne juste.',
			h3: 'Vous l’utilisez partout', h3s: 'En ligne, au salon, en classe. Et il reste dans Mivo City.',
			examples: 'Déjà jouables',
			examples_s: 'Chaque jeu est un stage d’un jour, construit sur un vrai cas du métier. Essayez-les.',
			cta: 'Recevoir une proposition',
			cta_s: 'Laissez votre e-mail et votre organisation : on revient vers vous avec une idée de jeu pour votre métier.',
			org: 'Votre organisation',
			email: 'Votre e-mail pro',
			send: 'Envoyer',
			thanks: 'Merci ! On vous écrit très vite.'
		},
		nl: {
			kicker: 'Voor werkgevers, sectoren en scholen',
			title: 'De game van jouw beroep.',
			text: 'Jongeren kiezen geen beroep dat ze niet kennen. Wij maken van het jouwe een snuperstage, speelbaar in 2 minuten, op gsm en computer. Realistisch, met jullie echte regels.',
			try: 'Probeer een voorbeeld',
			why: 'Waarom een game?',
			p1: 'Jouw beroep is onbekend', p1s: 'Veel jongeren zagen nooit van dichtbij wat een elektricien, verpleegkundige of technicus doet.',
			p2: 'Brochures werken niet meer', p2s: 'Naar een affiche kijk je 3 seconden. Een game speel je, speel je opnieuw en stuur je door.',
			p3: 'Ze leven op hun gsm', p3s: 'De game gaat waar zij zijn: in de klas, op de beurs, op sociale media.',
			get: 'Wat je krijgt',
			g1: 'Een simulatie van jouw beroep', g1s: 'Gebouwd met jullie teams: echte handelingen, echte veiligheidsregels, echte onverwachte situaties.',
			g2: 'Je eigen link en QR-code', g2s: 'Voor beurzen, opendeurdagen, je jobsite en sociale media.',
			g3: 'Een plek in Mivo City', g3s: 'Jouw beroep komt in de stad, naast de andere. Spelers ontdekken het al wandelend.',
			g4: 'Duidelijke cijfers', g4s: 'Gespeelde games, speeltijd, wie het beroep leuk vond. Anoniem, zonder reclame, zonder verkoop van data.',
			how: 'Hoe het werkt',
			h1: 'Een halve dag bij jullie', h1s: 'We bekijken het beroep op het terrein en noteren wat het uniek maakt.',
			h2: 'We bouwen de game', h2s: 'Je test hem met je teams bij elke stap, tot hij juist aanvoelt.',
			h3: 'Je gebruikt hem overal', h3s: 'Online, op de beurs, in de klas. En hij blijft in Mivo City.',
			examples: 'Nu al speelbaar',
			examples_s: 'Elke game is een snuperstage, gebouwd op een echt geval uit het beroep. Probeer ze.',
			cta: 'Een voorstel ontvangen',
			cta_s: 'Laat je e-mail en organisatie achter: we komen terug met een idee voor de game van jouw beroep.',
			org: 'Je organisatie',
			email: 'Je zakelijke e-mail',
			send: 'Versturen',
			thanks: 'Bedankt! We mailen je snel.'
		},
		en: {
			kicker: 'For employers, industries and schools',
			title: 'The game of your job.',
			text: 'Young people don’t choose a job they don’t know. We turn yours into a one-day internship, playable in 2 minutes, on phone and computer. Realistic, with your real rules.',
			try: 'Try an example',
			why: 'Why a game?',
			p1: 'Your job is little known', p1s: 'Many young people have never seen up close what an electrician, a nurse or a technician does.',
			p2: 'Brochures don’t land anymore', p2s: 'A poster gets 3 seconds. A game gets played, replayed and sent to friends.',
			p3: 'They live on their phones', p3s: 'The game goes where they are: in class, at fairs, on social media.',
			get: 'What you get',
			g1: 'A simulation of your job', g1s: 'Built with your teams: real tasks, real safety rules, real surprises.',
			g2: 'Your own link and QR code', g2s: 'For fairs, open days, your careers site and social media.',
			g3: 'A place in Mivo City', g3s: 'Your job joins the city, next to the others. Players discover it while exploring.',
			g4: 'Clear numbers', g4s: 'Games played, time spent, who liked the job. Anonymous, no ads, no data resale.',
			how: 'How it works',
			h1: 'Half a day with you', h1s: 'We watch the job on site and note what makes it unique.',
			h2: 'We build the game', h2s: 'You test it with your teams at every step, until it feels right.',
			h3: 'You use it everywhere', h3s: 'Online, at fairs, in class. And it stays in Mivo City.',
			examples: 'Already playable',
			examples_s: 'Each game is a one-day internship, built on a real case from the job. Try them.',
			cta: 'Get a proposal',
			cta_s: 'Leave your email and organisation: we’ll come back with a game idea for your job.',
			org: 'Your organisation',
			email: 'Your work email',
			send: 'Send',
			thanks: 'Thanks! We’ll write to you soon.'
		}
	}[locale];

	let email = $state('');
	let org = $state('');
	let sent = $state(false);
	async function send(e: SubmitEvent) {
		e.preventDefault();
		await joinWaitlist(email, `pros · ${org.trim()}`.slice(0, 120));
		sent = true;
	}
	const name = (id: string) => getProfession(id)?.text[locale].name ?? id;
</script>

<svelte:head><title>{T.title} · Mivo</title></svelte:head>

<section class="grid items-center gap-10 py-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
	<div class="flex flex-col gap-6">
		<p class="font-semibold opacity-85">{T.kicker}</p>
		<h1 class="text-5xl leading-[0.98] md:text-[72px]">{T.title}</h1>
		<p class="max-w-[600px] text-xl leading-relaxed opacity-90">{T.text}</p>
		<div class="flex flex-wrap items-center gap-3">
			<a href="#contact" class="btn-primary rounded-full px-7 py-4 text-lg font-bold">{T.cta} →</a>
			<a href={href('/jouer/electricien')} class="inline-flex items-center gap-2 rounded-full bg-white/15 px-6 py-4 font-bold"><Play size={17} strokeWidth={2.5} fill="currentColor" />{T.try}</a>
		</div>
	</div>
	<div class="surface flex flex-col gap-3 rounded-[28px] p-6 md:p-8" use:reveal>
		{#each [[T.h1, T.h1s, Users], [T.h2, T.h2s, Gamepad2], [T.h3, T.h3s, Megaphone]] as const as [h, s, Icon], i (h)}
			<div class="flex gap-4 rounded-2xl bg-paper p-4">
				<span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue text-white"><Icon size={22} strokeWidth={2.3} /></span>
				<span class="flex flex-col"><small class="font-bold uppercase tracking-wide opacity-50">{T.how} · {i + 1}</small><b class="text-lg leading-tight">{h}</b><span class="text-[15px] leading-snug opacity-75">{s}</span></span>
			</div>
		{/each}
	</div>
</section>

<section class="flex flex-col gap-6 py-10" use:reveal>
	<h2 class="text-4xl">{T.why}</h2>
	<div class="grid gap-4 md:grid-cols-3">
		{#each [[T.p1, T.p1s], [T.p2, T.p2s], [T.p3, T.p3s]] as [h, s] (h)}
			<div class="rounded-[24px] bg-white/10 p-6"><b class="text-xl">{h}</b><p class="mt-2 leading-relaxed opacity-85">{s}</p></div>
		{/each}
	</div>
</section>

<section class="flex flex-col gap-6 py-10" use:reveal>
	<h2 class="text-4xl">{T.get}</h2>
	<div class="grid gap-4 md:grid-cols-2">
		{#each [[T.g1, T.g1s, Gamepad2], [T.g2, T.g2s, QrCode], [T.g3, T.g3s, MapPin], [T.g4, T.g4s, BarChart3]] as const as [h, s, Icon] (h)}
			<div class="surface flex gap-4 rounded-[24px] p-6">
				<Icon size={28} strokeWidth={2.2} class="shrink-0 text-blue" />
				<span><b class="text-xl">{h}</b><p class="mt-1 leading-relaxed text-muted">{s}</p></span>
			</div>
		{/each}
	</div>
</section>

<section class="flex flex-col gap-4 py-10" use:reveal>
	<h2 class="text-4xl">{T.examples}</h2>
	<p class="max-w-2xl text-lg opacity-85">{T.examples_s}</p>
	<div class="grid grid-cols-2 gap-3 md:grid-cols-4">
		{#each Object.entries(games) as [id, path] (id)}
			<a href={href(path)} class="flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-4 font-bold text-ink-dark transition-transform hover:-translate-y-0.5">
				<span class="flex items-center gap-2"><Smartphone size={16} strokeWidth={2.5} class="text-blue" />{name(id)}</span><ArrowRight size={16} strokeWidth={2.5} />
			</a>
		{/each}
	</div>
</section>

<section id="contact" class="my-10 scroll-mt-24 rounded-[32px] bg-sun p-6 text-ink-dark md:p-10" use:reveal>
	<h2 class="text-4xl">{T.cta}</h2>
	<p class="mt-2 max-w-xl text-lg">{T.cta_s}</p>
	{#if sent}
		<p class="mt-6 flex items-center gap-2 text-lg font-bold"><Check size={22} strokeWidth={3} />{T.thanks}</p>
	{:else}
		<form class="mt-6 flex flex-col gap-3 md:flex-row" onsubmit={send}>
			<label class="sr-only" for="org">{T.org}</label>
			<input id="org" required bind:value={org} placeholder={T.org} class="w-full rounded-full bg-white px-5 py-3.5 outline-none focus:ring-2 focus:ring-ink-dark md:w-[260px]" />
			<label class="sr-only" for="pemail">{T.email}</label>
			<input id="pemail" type="email" required bind:value={email} placeholder={T.email} class="w-full rounded-full bg-white px-5 py-3.5 outline-none focus:ring-2 focus:ring-ink-dark md:w-[300px]" />
			<button class="whitespace-nowrap rounded-full bg-ink-dark px-7 py-3.5 font-bold text-white">{T.send}</button>
		</form>
	{/if}
</section>
