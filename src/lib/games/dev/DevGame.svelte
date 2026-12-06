<script lang="ts">
	// Développeur·euse : le vrai écran d'un·e dev. Un ticket arrive, tu reproduis le bug dans l'app,
	// tu trouves la ligne fautive, tu choisis la correction, tu lances les tests, tu envoies en production.
	import { Timer, Star, Play, Pause, ArrowLeft, Bug as BugIcon, Check, X, Terminal, GitBranch, Rocket, ShieldAlert, MapPin, Briefcase, Swords, FileCode, Smartphone } from '@lucide/svelte';
	import { onMount } from 'svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import type { Locale } from '#lib/data/professions.ts';
	import Mivo, { type Mood } from '#lib/components/Mivo.svelte';
	import ShareSheet from '#lib/components/ShareSheet.svelte';
	import MivoReveal from '#lib/components/MivoReveal.svelte';
	import { bugs as allBugs, type Bug } from './bugs.ts';

	const locale = getLocale() as Locale;
	const href = (path: string) => resolve(localizeHref(path) as Path);
	const fill = (s: string, v: Record<string, string | number> = {}) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
	const T = {
		fr: {
			kicker: 'Développeur·euse',
			title: 'Des bugs en prod. À toi.',
			intro: 'Des utilisateurs signalent des bugs dans l’app. Tu fais comme une vraie dev : tu reproduis le bug, tu trouves la ligne fautive dans le code, tu la corriges, tu lances les tests, et tu envoies en production.',
			rule: 'Jamais en production sans tests. Même quand ça presse.',
			s1: 'Reproduis', s1s: 'Clique dans l’app pour voir le bug de tes yeux.',
			s2: 'Trouve la ligne', s2s: 'Lis le code, clique la ligne fautive.',
			s3: 'Corrige', s3s: 'Choisis la bonne correction.',
			s4: 'Teste et envoie', s4s: 'Tests au vert, puis git push.',
			start: 'Ouvrir son ordi',
			helps: 'Mivo te dit toujours quoi faire.',
			points: 'Les points',
			p_done: 'Bug corrigé et en ligne', p_fast: 'En moins de 40 secondes', p_line: 'Mauvaise ligne', p_fix: 'Correction qui casse les tests', p_push: 'Envoyer sans tests',
			ticket: 'Ticket',
			from: 'Signalé par {user}',
			app: 'L’app',
			reproduced: 'Bug reproduit',
			fixed: 'Corrigé',
			run: 'Lancer les tests',
			push: 'git push',
			running: 'Tests en cours…',
			deploying: 'Mise en production…',
			pick: 'Quelle correction ?',
			n_repro: 'Lis le ticket, puis clique « {try} » dans l’app pour voir le bug.',
			n_find: 'Bug reproduit ! Trouve la ligne fautive dans {file}.',
			n_fix: 'C’est cette ligne. Choisis la bonne correction.',
			n_test: 'Correction écrite. Lance les tests avant d’envoyer.',
			n_push: 'Tests au vert ! Envoie en production : git push.',
			n_wait: 'Le prochain ticket arrive…',
			b_line: 'Pas cette ligne. {look}',
			b_blind: 'Reproduis d’abord le bug : sinon tu cherches à l’aveugle.',
			b_tests: 'Les tests sont rouges ! {why}',
			b_push: 'Stop ! Jamais en production sans tests. Tu aurais pu casser l’app pour des milliers de personnes.',
			g_done: 'En ligne ! {user} est content·e. {learn}',
			g_fast: 'En ligne en un temps record ! {learn}',
			end: 'Fin de la journée !',
			fixedN: 'Bugs corrigés', mistakes: 'Erreurs',
			again: 'Rejouer', real: 'En vrai', job_page: 'Découvrir le métier',
			realText: 'Un·e développeur·euse passe beaucoup de temps à lire du code et à chercher des bugs, pas seulement à en écrire. On l’apprend en bachelier (informatique de gestion, développement d’applications), à l’université, ou en formation intensive (BeCode, Interface3, 19).',
			challenge: 'Un pote te défie : {score} points. Tu fais mieux ?',
			share: 'J’ai fait {score} points en développeur·euse sur Mivo. Tu fais mieux ?',
			rank0: 'Stagiaire', rank1: 'Junior', rank2: 'Dev confirmé·e', rank3: 'Légende du debug'
		},
		nl: {
			kicker: 'Developer',
			title: 'Bugs in productie. Aan jou.',
			intro: 'Gebruikers melden bugs in de app. Jij werkt zoals een echte developer: je reproduceert de bug, vindt de foute lijn in de code, verbetert ze, draait de tests en zet het live.',
			rule: 'Nooit naar productie zonder tests. Ook niet als het dringend is.',
			s1: 'Reproduceer', s1s: 'Klik in de app om de bug zelf te zien.',
			s2: 'Vind de lijn', s2s: 'Lees de code, klik de foute lijn.',
			s3: 'Verbeter', s3s: 'Kies de juiste correctie.',
			s4: 'Test en push', s4s: 'Tests groen, dan git push.',
			start: 'Computer openen',
			helps: 'Mivo zegt je altijd wat je moet doen.',
			points: 'De punten',
			p_done: 'Bug verbeterd en live', p_fast: 'In minder dan 40 seconden', p_line: 'Verkeerde lijn', p_fix: 'Correctie die de tests breekt', p_push: 'Pushen zonder tests',
			ticket: 'Ticket',
			from: 'Gemeld door {user}',
			app: 'De app',
			reproduced: 'Bug gereproduceerd',
			fixed: 'Verbeterd',
			run: 'Tests draaien',
			push: 'git push',
			running: 'Tests lopen…',
			deploying: 'Live zetten…',
			pick: 'Welke correctie?',
			n_repro: 'Lees het ticket en klik « {try} » in de app om de bug te zien.',
			n_find: 'Bug gereproduceerd! Zoek de foute lijn in {file}.',
			n_fix: 'Het is deze lijn. Kies de juiste correctie.',
			n_test: 'Correctie geschreven. Draai de tests voor je pusht.',
			n_push: 'Tests groen! Zet het live: git push.',
			n_wait: 'Het volgende ticket komt eraan…',
			b_line: 'Niet deze lijn. {look}',
			b_blind: 'Reproduceer eerst de bug: anders zoek je blind.',
			b_tests: 'De tests zijn rood! {why}',
			b_push: 'Stop! Nooit naar productie zonder tests. Je had de app voor duizenden mensen kunnen breken.',
			g_done: 'Live! {user} is tevreden. {learn}',
			g_fast: 'Live in recordtijd! {learn}',
			end: 'Einde van de werkdag!',
			fixedN: 'Bugs verbeterd', mistakes: 'Fouten',
			again: 'Opnieuw spelen', real: 'In het echt', job_page: 'Ontdek het beroep',
			realText: 'Een developer leest veel code en zoekt veel bugs, niet alleen code schrijven. Je leert het via een bachelor (toegepaste informatica), aan de universiteit, of via een intensieve opleiding (BeCode, 19).',
			challenge: 'Een vriend daagt je uit: {score} punten. Doe jij beter?',
			share: 'Ik scoorde {score} punten als developer op Mivo. Doe jij beter?',
			rank0: 'Stagiair', rank1: 'Junior', rank2: 'Ervaren dev', rank3: 'Debuglegende'
		},
		en: {
			kicker: 'Developer',
			title: 'Bugs in production. Your move.',
			intro: 'Users report bugs in the app. You work like a real dev: reproduce the bug, find the faulty line in the code, fix it, run the tests and ship it.',
			rule: 'Never to production without tests. Even in a rush.',
			s1: 'Reproduce', s1s: 'Click in the app to see the bug yourself.',
			s2: 'Find the line', s2s: 'Read the code, click the faulty line.',
			s3: 'Fix', s3s: 'Pick the right fix.',
			s4: 'Test and ship', s4s: 'Green tests, then git push.',
			start: 'Open your laptop',
			helps: 'Mivo always tells you what to do.',
			points: 'Points',
			p_done: 'Bug fixed and live', p_fast: 'In under 40 seconds', p_line: 'Wrong line', p_fix: 'Fix that breaks the tests', p_push: 'Shipping without tests',
			ticket: 'Ticket',
			from: 'Reported by {user}',
			app: 'The app',
			reproduced: 'Bug reproduced',
			fixed: 'Fixed',
			run: 'Run the tests',
			push: 'git push',
			running: 'Running tests…',
			deploying: 'Deploying…',
			pick: 'Which fix?',
			n_repro: 'Read the ticket, then click “{try}” in the app to see the bug.',
			n_find: 'Bug reproduced! Find the faulty line in {file}.',
			n_fix: 'That’s the line. Pick the right fix.',
			n_test: 'Fix written. Run the tests before shipping.',
			n_push: 'Tests are green! Ship it: git push.',
			n_wait: 'The next ticket is coming…',
			b_line: 'Not that line. {look}',
			b_blind: 'Reproduce the bug first: otherwise you’re searching blind.',
			b_tests: 'Tests are red! {why}',
			b_push: 'Stop! Never to production without tests. You could have broken the app for thousands of people.',
			g_done: 'Live! {user} is happy. {learn}',
			g_fast: 'Live in record time! {learn}',
			end: 'End of the day!',
			fixedN: 'Bugs fixed', mistakes: 'Mistakes',
			again: 'Play again', real: 'In real life', job_page: 'Discover the job',
			realText: 'A developer spends a lot of time reading code and hunting bugs, not just writing code. You learn it through a bachelor (applied computing), at university, or in an intensive bootcamp (BeCode, Interface3, 19).',
			challenge: 'A friend challenges you: {score} points. Can you beat it?',
			share: 'I scored {score} points as a developer on Mivo. Can you beat that?',
			rank0: 'Intern', rank1: 'Junior', rank2: 'Seasoned dev', rank3: 'Debug legend'
		}
	}[locale];
	const SCORE = { done: 150, fast: 50, line: -10, fix: -30, push: -60 };
	const DURATION = 120;
	const challenge = typeof location !== 'undefined' ? Number(new URL(location.href).searchParams.get('defi')) || 0 : 0;

	type Stage = 'repro' | 'find' | 'fix' | 'test' | 'push' | 'deploy' | 'done';
	let phase = $state<'intro' | 'play' | 'end'>('intro');
	let paused = $state(false);
	let time = $state(0);
	let score = $state(0);
	let fixedN = $state(0);
	let mistakes = $state(0);
	let queue: Bug[] = [];
	let bug = $state<Bug | null>(null);
	let stage = $state<Stage>('repro');
	let chosen = $state<number | null>(null);
	let tests = $state<(boolean | null)[]>([]);
	let testsOk = $state(false);
	let busy = $state(false);
	let log = $state<{ text: string; kind: 'cmd' | 'ok' | 'bad' | 'info' }[]>([]);
	let started = 0;
	let flash = $state<{ text: string; kind: 'boss' | 'good' | 'info'; until: number } | null>(null);
	let mood = $state<Mood>('pensativo');
	let raf = 0;

	onMount(() => () => cancelAnimationFrame(raf));

	function say(text: string, kind: 'boss' | 'good' | 'info', secs = 4) {
		flash = { text, kind, until: time + secs };
		mood = kind === 'boss' ? 'burlon' : kind === 'good' ? 'contento' : 'pensativo';
	}
	function gain(pts: number) {
		if (pts < 0) mistakes++;
		score = Math.max(0, score + pts);
	}

	function nextBug() {
		if (!queue.length) queue = allBugs(locale).sort(() => Math.random() - 0.5);
		bug = queue.pop()!;
		stage = 'repro';
		chosen = null;
		tests = bug.tests.map(() => null);
		testsOk = false;
		log = [{ text: `$ git pull`, kind: 'cmd' }, { text: 'Already up to date.', kind: 'info' }];
		started = time;
	}

	function start() {
		phase = 'play';
		paused = false;
		time = 0;
		score = 0;
		fixedN = 0;
		mistakes = 0;
		flash = null;
		mood = 'pensativo';
		queue = [];
		nextBug();
		if (import.meta.env.DEV) Object.assign(window, { __dev: { repro, clickLine, choose, runTests, push, get bug() { return bug; }, get stage() { return stage; }, get over() { return phase === 'end'; }, tick: (s: number) => (time += s) } });
		let last = performance.now();
		cancelAnimationFrame(raf);
		const loop = (now: number) => {
			const dt = Math.min(0.1, (now - last) / 1000);
			last = now;
			if (!paused) time += dt;
			if (flash && time > flash.until) {
				flash = null;
				mood = 'pensativo';
			}
			if (time >= DURATION) {
				phase = 'end';
				mood = 'contento';
				return;
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
	}

	// ---------- the dev's moves ----------
	function repro() {
		if (stage !== 'repro' || !bug) return;
		stage = 'find';
		log = [...log, { text: `${bug.user}: ${bug.bad || '…'}`, kind: 'bad' }];
	}

	function clickLine(i: number) {
		if (!bug || busy) return;
		if (stage === 'repro') return say(T.b_blind, 'info');
		if (stage !== 'find') return;
		if (i !== bug.line) {
			gain(SCORE.line);
			return say(fill(T.b_line, { look: bug.look }), 'boss');
		}
		stage = 'fix';
	}

	function choose(i: number) {
		if (!bug || (stage !== 'fix' && stage !== 'test' && stage !== 'push')) return;
		chosen = i;
		tests = bug.tests.map(() => null);
		testsOk = false;
		stage = 'test';
	}

	async function runTests() {
		if (!bug || chosen === null || busy) return;
		busy = true;
		log = [...log, { text: '$ npm test', kind: 'cmd' }];
		const fix = bug.fixes[chosen];
		for (let i = 0; i < bug.tests.length; i++) {
			await new Promise((r) => setTimeout(r, 380));
			const ok = fix.ok || fix.fails !== i;
			tests[i] = ok;
			log = [...log, { text: `${ok ? '✓' : '✗'} ${bug.tests[i]}`, kind: ok ? 'ok' : 'bad' }];
		}
		busy = false;
		if (fix.ok) {
			testsOk = true;
			stage = 'push';
			say(fix.why, 'info', 3);
		} else {
			gain(SCORE.fix);
			say(fill(T.b_tests, { why: fix.why }), 'boss', 5);
			stage = 'fix';
			chosen = null;
		}
	}

	async function push() {
		if (!bug || chosen === null || busy) return;
		if (!testsOk) {
			gain(SCORE.push);
			return say(T.b_push, 'boss', 5);
		}
		busy = true;
		stage = 'deploy';
		log = [...log, { text: `$ git commit -m "fix: ${bug.id}" && git push`, kind: 'cmd' }];
		await new Promise((r) => setTimeout(r, 500));
		log = [...log, { text: 'Build ✓  Deploy ✓', kind: 'ok' }];
		await new Promise((r) => setTimeout(r, 450));
		busy = false;
		stage = 'done';
		fixedN++;
		const fast = time - started < 40;
		gain(SCORE.done + (fast ? SCORE.fast : 0));
		say(fill(fast ? T.g_fast : T.g_done, { user: bug.user, learn: bug.learn }), 'good', 4.5);
		setTimeout(() => {
			if (phase === 'play') nextBug();
		}, 2600);
	}

	function onKey(e: KeyboardEvent) {
		if (phase !== 'play') return;
		if (e.key === ' ' && (e.target as HTMLElement)?.tagName !== 'BUTTON') {
			paused = !paused;
			e.preventDefault();
		}
		if (stage === 'fix' && /^[1-3]$/.test(e.key)) choose(Number(e.key) - 1);
	}

	// ---------- what to show ----------
	const tip = $derived.by(() => {
		if (flash) return flash;
		if (!bug) return { text: T.n_wait, kind: 'info' as const };
		const v = { try: bug.try, file: bug.file };
		const key = { repro: T.n_repro, find: T.n_find, fix: T.n_fix, test: T.n_test, push: T.n_push, deploy: T.deploying, done: T.n_wait }[stage];
		return { text: fill(key, v), kind: 'info' as const };
	});
	const lineText = (i: number) => (bug && i === bug.line && chosen !== null ? '    ' + bug.fixes[chosen].code.trim() : bug!.code[i]);
	/** a tiny highlighter: strings, keywords, numbers, comments */
	function hl(src: string) {
		const esc = src.replace(/&/g, '&amp;').replace(/</g, '&lt;');
		return esc
			.replace(/(\/\/.*)$/g, '<i class="c">$1</i>')
			.replace(/('[^']*')/g, '<i class="s">$1</i>')
			.replace(/\b(function|const|let|for|of|if|return|new)\b/g, '<i class="k">$1</i>')
			.replace(/\b(\d+)\b/g, '<i class="n">$1</i>');
	}
	const appState = $derived(stage === 'done' ? 'good' : stage === 'repro' ? 'idle' : 'bad');
	const rank = $derived(score >= 900 ? T.rank3 : score >= 600 ? T.rank2 : score >= 300 ? T.rank1 : T.rank0);
	const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
	const steps = $derived([
		{ id: 'repro', label: T.s1 },
		{ id: 'find', label: T.s2 },
		{ id: 'fix', label: T.s3 },
		{ id: 'test', label: T.run },
		{ id: 'push', label: T.push }
	]);
	const order: Stage[] = ['repro', 'find', 'fix', 'test', 'push', 'deploy', 'done'];
	const stepState = (id: string) => {
		const a = order.indexOf(stage);
		const b = order.indexOf(id as Stage);
		return b < a ? 'done' : b === a ? 'now' : 'todo';
	};
	const shareUrl = $derived(typeof location !== 'undefined' ? `${location.origin}${href('/jouer/developpeur')}?defi=${score}` : '');
	const songs = ['Intro', 'Bruxelles', 'Nuit blanche', 'Vibes', 'Métro', 'Week-end', 'Soleil', 'Bloque', 'Outro', 'Bonus'];
	const P = {
		fr: { cart: 'Panier', cap: 'Casquette', emptyMsg: 'Ton panier est vide', login: 'Connexion', playlist: 'Ma playlist · {n} sons', agenda: 'Agenda', dentist: 'Dentiste · 14 h', news: 'Actus', n1: 'Match ce soir à 20 h', n2: 'Nouveau single', items: ['Baskets', 'Hoodie', 'Chaussettes'] },
		nl: { cart: 'Mandje', cap: 'Pet', emptyMsg: 'Je mandje is leeg', login: 'Inloggen', playlist: 'Mijn playlist · {n} nummers', agenda: 'Agenda', dentist: 'Tandarts · 14 u', news: 'Nieuws', n1: 'Match vanavond om 20 u', n2: 'Nieuwe single', items: ['Sneakers', 'Hoodie', 'Sokken'] },
		en: { cart: 'Cart', cap: 'Cap', emptyMsg: 'Your cart is empty', login: 'Log in', playlist: 'My playlist · {n} songs', agenda: 'Calendar', dentist: 'Dentist · 2 pm', news: 'News', n1: 'Match tonight at 8 pm', n2: 'New single', items: ['Sneakers', 'Hoodie', 'Socks'] }
	}[locale];
</script>

<svelte:window onkeydown={onKey} />

<div class="relative min-h-dvh w-full bg-[#15121f] text-white">
	<!-- top bar -->
	<div class="sticky top-0 z-20 flex items-center gap-3 bg-[#15121f]/95 px-4 py-3 md:px-6">
		<a href={href('/jouer/ville')} class="pill"><ArrowLeft size={16} strokeWidth={2.5} /><span class="max-sm:hidden">Mivo City</span></a>
		<a href={href('/')} class="font-name text-[28px] leading-none max-sm:hidden">mivo</a>
		{#if phase !== 'intro'}
			<div class="ml-auto flex items-center gap-2">
				<span class="pill"><Timer size={16} strokeWidth={2.5} />{mmss(Math.max(0, DURATION - time))}</span>
				<span class="pill bg-sun!"><Star size={16} strokeWidth={2.5} fill="currentColor" />{score}</span>
				{#if phase === 'play'}<button type="button" onclick={() => (paused = !paused)} class="pill">{#if paused}<Play size={15} strokeWidth={2.5} fill="currentColor" />{:else}<Pause size={15} strokeWidth={2.5} fill="currentColor" />{/if}</button>{/if}
			</div>
		{/if}
	</div>

	{#if phase === 'play' && bug}
		<div class="grid grid-cols-1 gap-3 px-3 pb-36 md:px-6 lg:h-[calc(100dvh-64px)] lg:grid-cols-[300px_minmax(0,1fr)_300px] lg:pb-6">
			<!-- ticket and steps -->
			<aside class="flex min-w-0 flex-col gap-3">
				{#key bug.id}
					<div class="panel ticket p-4">
						<p class="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#ff8fab]"><BugIcon size={15} strokeWidth={2.5} />{T.ticket} #{bug.id}</p>
						<p class="font-semibold leading-snug">« {bug.ticket} »</p>
						<p class="mt-2 text-[13px] opacity-60">{fill(T.from, { user: bug.user })}</p>
					</div>
				{/key}
				<ol class="panel flex flex-col gap-1 p-3 max-lg:hidden">
					{#each steps as s, i (s.id)}
						{@const st = stepState(s.id)}
						<li class="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[14px] {st === 'now' ? 'bg-sun font-bold text-ink-dark' : st === 'done' ? 'opacity-60' : 'opacity-40'}">
							<span class="grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold {st === 'done' ? 'bg-[#34D17A] text-ink-dark' : 'bg-white/15'}">{#if st === 'done'}<Check size={12} strokeWidth={4} />{:else}{i + 1}{/if}</span>
							{s.label}
						</li>
					{/each}
				</ol>
				<div class="tip flex items-center gap-3 rounded-[20px] p-3 text-ink-dark max-lg:fixed max-lg:inset-x-2 max-lg:bottom-2 max-lg:z-30 {tip.kind === 'boss' ? 'bg-[#FFE3E8]' : tip.kind === 'good' ? 'bg-[#E3F9EA]' : 'bg-white'}">
					<span class="w-12 shrink-0"><Mivo {mood} size={48} float={false} /></span>
					{#key tip.text}<p class="say text-[15px] font-bold leading-snug">{tip.text}</p>{/key}
				</div>
			</aside>

			<!-- code editor + terminal -->
			<section class="flex min-h-0 min-w-0 flex-col gap-3 max-lg:order-last">
				<div class="panel flex min-h-0 flex-1 flex-col overflow-hidden">
					<div class="flex items-center gap-2 border-b border-white/10 px-4 py-2.5 text-[13px]">
						<FileCode size={15} strokeWidth={2.5} class="text-[#7cd6ff]" /><b>{bug.file}</b>
						<span class="ml-auto flex items-center gap-1.5 opacity-60"><GitBranch size={14} strokeWidth={2.5} />fix/{bug.id}</span>
					</div>
					<div class="code flex-1 overflow-auto py-3 font-mono text-[14px] leading-[1.9] md:text-[15px]">
						{#each bug.code as _, i (i)}
							{@const isBug = i === bug.line}
							<button type="button" onclick={() => clickLine(i)} class="line {stage === 'find' ? 'pickable' : ''} {isBug && stage !== 'repro' && stage !== 'find' ? (chosen === null ? 'found' : stage === 'done' || testsOk ? 'green' : 'edited') : ''}">
								<span class="num">{i + 1}</span><span class="src">{@html hl(lineText(i))}</span>
							</button>
							{#if isBug && stage === 'fix'}
								<div class="fixes mx-4 my-2 flex flex-col gap-1.5 rounded-xl bg-white p-2 text-ink-dark">
									<p class="px-2 pt-1 font-sans text-xs font-bold uppercase tracking-wide opacity-60">{T.pick}</p>
									{#each bug.fixes as f, k (k)}
										<button type="button" onclick={() => choose(k)} class="flex items-center gap-3 rounded-lg bg-paper px-3 py-2 text-left font-mono text-[13px] hover:bg-sun">
											<kbd class="grid h-5 w-5 shrink-0 place-items-center rounded bg-white font-sans text-[11px] font-bold">{k + 1}</kbd>{f.code}
										</button>
									{/each}
								</div>
							{/if}
						{/each}
					</div>
				</div>
				<div class="panel flex flex-col">
					<div class="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-2.5">
						<Terminal size={15} strokeWidth={2.5} class="text-[#9be29b]" /><b class="text-[13px]">Terminal</b>
						<div class="ml-auto flex gap-2">
							<button type="button" onclick={runTests} disabled={chosen === null || busy || stage === 'done'} class="act {stage === 'test' ? 'want' : ''}"><Play size={14} strokeWidth={2.5} fill="currentColor" />{busy && stage === 'test' ? T.running : T.run}</button>
							<button type="button" onclick={push} disabled={chosen === null || busy || stage === 'done'} class="act {stage === 'push' ? 'want' : ''}"><Rocket size={14} strokeWidth={2.5} />{T.push}</button>
						</div>
					</div>
					<div class="h-[132px] overflow-auto px-4 py-2 font-mono text-[13px] leading-relaxed">
						{#each log as l, i (i)}
							<p class={l.kind === 'cmd' ? 'text-[#7cd6ff]' : l.kind === 'ok' ? 'text-[#9be29b]' : l.kind === 'bad' ? 'text-[#ff8fab]' : 'opacity-60'}>{l.text}</p>
						{/each}
					</div>
				</div>
			</section>

			<!-- the app, on a phone -->
			<aside class="flex min-w-0 flex-col items-center gap-2">
				<p class="flex items-center gap-2 self-start text-xs font-bold uppercase tracking-wide opacity-60"><Smartphone size={14} strokeWidth={2.5} />{T.app}</p>
				<div class="phone {appState === 'bad' ? 'bad' : appState === 'good' ? 'good' : ''} {bug.preview === 'dark' && appState !== 'idle' ? 'dark' : ''}">
					<div class="notch"></div>
					{#if appState === 'bad'}<span class="badge bad"><BugIcon size={12} strokeWidth={3} />{T.reproduced}</span>{/if}
					{#if appState === 'good'}<span class="badge good"><Check size={12} strokeWidth={3} />{T.fixed}</span>{/if}
					<div class="screen">
						{#if bug.preview === 'cart'}
							<p class="h">{P.cart}</p>
							<p class="row"><span>T-shirt × 2</span><b>20 €</b></p>
							<p class="row"><span>{P.cap} × 2</span><b>10 €</b></p>
							<p class="row total"><span>Total</span><b class={appState === 'bad' ? 'red' : ''}>{appState === 'idle' ? '…' : appState === 'bad' ? bug.bad : bug.good}</b></p>
						{:else if bug.preview === 'empty'}
							<p class="h">{P.cart} ({appState === 'bad' ? 0 : 3})</p>
							{#if appState === 'bad'}<p class="red py-6 text-center font-bold">{P.emptyMsg}</p>{:else}{#each P.items as a (a)}<p class="row"><span>{a}</span><b>✓</b></p>{/each}{/if}
						{:else if bug.preview === 'login'}
							<p class="h">{P.login}</p>
							<p class="field">nora@mail.be</p>
							<p class="field">••••••••</p>
							{#if appState !== 'idle'}<p class="mt-2 text-center font-bold {appState === 'bad' ? 'red' : 'grn'}">{appState === 'bad' ? bug.bad : bug.good}</p>{/if}
						{:else if bug.preview === 'playlist'}
							<p class="h">{fill(P.playlist, { n: appState === 'bad' ? 9 : 10 })}</p>
							{#each songs.slice(0, appState === 'bad' ? 9 : 10) as s, i (s)}<p class="row text-[12px]"><span>{i + 1}. {s}</span></p>{/each}
						{:else if bug.preview === 'date'}
							<p class="h">{P.agenda}</p>
							<div class="rounded-xl bg-[#EEF0FF] p-3"><p class="text-[12px] opacity-60">{P.dentist}</p><p class="text-2xl font-black {appState === 'bad' ? 'red' : ''}">{appState === 'idle' ? '…' : appState === 'bad' ? bug.bad : bug.good}</p></div>
						{:else}
							<p class="h">{P.news}</p>
							{#each [P.n1, P.n2] as a (a)}<div class="card-d {appState === 'bad' ? 'invisible-text' : ''}">{a}</div>{/each}
						{/if}
						{#if stage === 'repro'}
							<button type="button" onclick={repro} class="trybtn">{bug.try}</button>
						{/if}
					</div>
				</div>
			</aside>
		</div>

		{#if paused}
			<button type="button" onclick={() => (paused = false)} class="fixed inset-0 z-40 grid place-items-center bg-[#16131F]/60 font-display text-5xl text-white"><span class="flex items-center gap-4"><Play size={44} fill="currentColor" />Play</span></button>
		{/if}
	{/if}

	{#if phase === 'intro'}
		<div class="mx-auto grid max-w-[1200px] items-center gap-10 px-4 pb-12 pt-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:px-6">
			<div class="flex flex-col gap-6">
				{#if challenge}<p class="flex items-center gap-2 self-start rounded-full bg-sun px-4 py-2 font-bold text-ink-dark"><Swords size={18} strokeWidth={2.5} />{fill(T.challenge, { score: challenge })}</p>{/if}
				<p class="font-semibold opacity-85">{T.kicker}</p>
				<h1 class="text-5xl leading-[1.02] md:text-7xl">{T.title}</h1>
				<p class="max-w-xl text-lg leading-relaxed opacity-90 md:text-xl">{T.intro}</p>
				<ol class="grid gap-3 sm:grid-cols-2">
					{#each [[T.s1, T.s1s], [T.s2, T.s2s], [T.s3, T.s3s], [T.s4, T.s4s]] as [h, s], i (h)}
						<li class="flex flex-col gap-1 rounded-[20px] bg-white/10 p-4"><b class="text-lg">{i + 1}. {h}</b><span class="text-[15px] leading-snug opacity-85">{s}</span></li>
					{/each}
				</ol>
				<p class="flex max-w-xl gap-3 rounded-[18px] bg-sun p-4 font-bold text-ink-dark"><ShieldAlert size={22} strokeWidth={2.5} class="shrink-0" />{T.rule}</p>
				<div class="flex flex-wrap items-center gap-4">
					<button type="button" onclick={start} class="btn-primary rounded-full px-7 py-4 text-lg font-bold">{T.start} →</button>
					<span class="opacity-85">{T.helps}</span>
				</div>
			</div>
			<div class="surface flex flex-col gap-2 rounded-[28px] p-6 text-ink-dark md:p-8">
				<h2 class="mb-1 text-2xl">{T.points}</h2>
				{#each [[T.p_done, `+${SCORE.done}`, true], [T.p_fast, `+${SCORE.fast}`, true], [T.p_line, `−${-SCORE.line}`, false], [T.p_fix, `−${-SCORE.fix}`, false], [T.p_push, `−${-SCORE.push}`, false]] as const as [label, pts, good] (label)}
					<p class="flex items-center justify-between gap-4 rounded-2xl bg-paper px-4 py-3"><span class="font-semibold">{label}</span><b class="font-display font-normal {good ? 'text-[#1F9D3A]' : 'text-[#E0244F]'}">{pts}</b></p>
				{/each}
			</div>
		</div>
	{/if}

	{#if phase === 'end'}
		<div class="fixed inset-0 z-40 overflow-y-auto bg-[#16131F]/70 p-4 md:p-6">
			<div class="surface pop mx-auto my-6 flex w-full max-w-md flex-col items-center gap-3 rounded-[28px] p-6 text-center text-ink-dark">
				<h2 class="text-3xl">{T.end}</h2>
				<p class="font-name! text-6xl">{score}</p>
				<p class="rounded-full bg-sun px-4 py-1 font-bold">{rank}</p>
				<div class="grid w-full grid-cols-2 gap-2">
					{#each [[fixedN, T.fixedN], [mistakes, T.mistakes]] as [n, l] (l)}
						<div class="rounded-2xl bg-paper p-2"><p class="font-name! text-2xl">{n}</p><p class="text-[12px] font-semibold text-muted">{l}</p></div>
					{/each}
				</div>
				<MivoReveal job="developpeur" {score} good={score >= 450 && mistakes <= 2} />
				<ShareSheet text={fill(T.share, { score })} url={shareUrl} />
				<div class="grid w-full grid-cols-2 gap-2">
					<button type="button" onclick={start} class="btn-secondary rounded-full px-4 py-3 font-bold">{T.again}</button>
					<a href={href('/jouer/ville')} class="btn-secondary flex items-center justify-center gap-1.5 rounded-full px-4 py-3 font-bold"><MapPin size={16} strokeWidth={2.5} />Mivo City</a>
				</div>
				<div class="rounded-2xl bg-paper p-4 text-left text-[14px] leading-relaxed">
					<b>{T.real}</b> · {T.realText}
					<a href={href('/metier/developpeur')} class="mt-2 flex items-center gap-1.5 font-bold underline underline-offset-4"><Briefcase size={15} strokeWidth={2.5} />{T.job_page} →</a>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: rgba(255, 255, 255, 0.94);
		color: #16131f;
		border-radius: 999px;
		padding: 9px 16px;
		font-weight: 700;
		font-size: 15px;
		white-space: nowrap;
	}
	.panel {
		background: #1f1b2e;
		border: 1px solid rgba(255, 255, 255, 0.08);
		border-radius: 18px;
	}
	.ticket {
		animation: rise 300ms ease both;
		border-color: #ff8fab55;
	}
	.line {
		display: flex;
		width: 100%;
		text-align: left;
		padding: 0 16px 0 0;
		border-left: 3px solid transparent;
		white-space: pre;
	}
	.line .num {
		width: 44px;
		flex-shrink: 0;
		text-align: right;
		padding-right: 16px;
		opacity: 0.35;
		user-select: none;
	}
	.line.pickable:hover {
		background: rgba(255, 225, 77, 0.12);
		border-left-color: #ffe14d;
		cursor: pointer;
	}
	.line.found {
		background: rgba(255, 61, 79, 0.18);
		border-left-color: #ff3d4f;
	}
	.line.edited {
		background: rgba(255, 225, 77, 0.14);
		border-left-color: #ffe14d;
	}
	.line.green {
		background: rgba(52, 209, 122, 0.16);
		border-left-color: #34d17a;
	}
	.code :global(i) {
		font-style: normal;
	}
	.code :global(.k) {
		color: #c792ea;
	}
	.code :global(.s) {
		color: #c3e88d;
	}
	.code :global(.n) {
		color: #f78c6c;
	}
	.code :global(.c) {
		color: #7f7a92;
	}
	.fixes {
		animation: rise 220ms ease both;
	}
	.act {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.1);
		padding: 6px 12px;
		font-weight: 700;
		font-size: 13px;
	}
	.act:disabled {
		opacity: 0.35;
	}
	.act.want {
		background: #ffe14d;
		color: #16131f;
		animation: bob 0.9s ease-in-out infinite;
	}
	.phone {
		position: relative;
		width: 260px;
		height: 470px;
		border-radius: 36px;
		background: #f7f6f2;
		border: 8px solid #2a2639;
		color: #16131f;
		padding: 34px 16px 16px;
		box-shadow: 0 10px 0 rgba(0, 0, 0, 0.3);
		transition: box-shadow 200ms ease;
	}
	.phone.bad {
		box-shadow:
			0 0 0 4px #ff3d4f,
			0 10px 0 rgba(0, 0, 0, 0.3);
	}
	.phone.good {
		box-shadow:
			0 0 0 4px #34d17a,
			0 10px 0 rgba(0, 0, 0, 0.3);
	}
	.phone.dark {
		background: #121019;
	}
	@media (max-width: 1023px) {
		.phone {
			width: min(300px, 100%);
			height: 340px;
		}
	}
	.notch {
		position: absolute;
		top: 8px;
		left: 50%;
		width: 70px;
		height: 18px;
		border-radius: 99px;
		background: #2a2639;
		translate: -50% 0;
	}
	.badge {
		position: absolute;
		top: -14px;
		right: 12px;
		display: inline-flex;
		align-items: center;
		gap: 4px;
		border-radius: 99px;
		padding: 3px 10px;
		font-size: 11px;
		font-weight: 800;
		color: #fff;
	}
	.badge.bad {
		background: #e0243f;
	}
	.badge.good {
		background: #1f9d55;
	}
	.screen {
		display: flex;
		height: 100%;
		flex-direction: column;
		gap: 6px;
		font-size: 14px;
	}
	.h {
		font-weight: 900;
		font-size: 20px;
		margin-bottom: 6px;
	}
	.phone.dark .h {
		color: #f7f6f2;
	}
	.row {
		display: flex;
		justify-content: space-between;
		border-bottom: 1px solid #00000012;
		padding: 6px 0;
	}
	.row.total {
		margin-top: 6px;
		border: none;
		font-size: 18px;
		font-weight: 900;
	}
	.field {
		border-radius: 10px;
		background: #fff;
		border: 1px solid #00000018;
		padding: 9px 12px;
	}
	.card-d {
		border-radius: 14px;
		background: #26223a;
		color: #f7f6f2;
		padding: 14px;
		font-weight: 700;
	}
	.card-d.invisible-text {
		color: #1e1b2c;
	}
	.red {
		color: #e0243f;
	}
	.grn {
		color: #1f9d55;
	}
	.trybtn {
		margin-top: auto;
		border-radius: 999px;
		background: #2b3bff;
		color: #fff;
		padding: 12px;
		font-weight: 800;
		animation: bob 0.9s ease-in-out infinite;
	}
	.tip {
		box-shadow: 0 5px 0 rgba(0, 0, 0, 0.25);
	}
	.say {
		animation: rise 300ms ease both;
	}
	.pop {
		animation: pop 420ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
	}
	@keyframes bob {
		50% {
			translate: 0 -3px;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.92);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.act.want,
		.trybtn,
		.ticket,
		.say,
		.pop,
		.fixes {
			animation: none;
		}
	}
</style>
