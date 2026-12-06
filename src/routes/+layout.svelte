<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { locales, localizeHref, getLocale, deLocalizeHref } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { stickerSvg } from '#lib/creature.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const current = $derived(deLocalizeHref(page.url.pathname));
	const isHome = $derived(current === '/' || current === '');
	/** games take the whole screen: no site header, footer or bottom menu */
	const isGame = $derived(current.startsWith('/jouer/'));
	const links = [
		{ path: '/', label: m.nav_city },
		{ path: '/jeu', label: m.nav_daily },
		{ path: '/ecoles', label: m.nav_schools }
	];
	const active = (path: string) =>
		(path === '/' ? isHome : current.startsWith(path)) || (path === '/descubrir' && (current.startsWith('/simulacion') || current.startsWith('/simulations')));
	const myType = $derived(progress.mivoType);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Mivo</title>
	<meta name="description" content={m.og_desc()} />
	<meta property="og:title" content={m.og_title()} />
	<meta property="og:description" content={m.og_desc()} />
	<meta property="og:image" content="/og.png" />
	<meta property="og:type" content="website" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="theme-color" content="#2b35f0" />
</svelte:head>

{#snippet scribble()}
	<svg class="scribble" viewBox="0 0 96 12" aria-hidden="true"><path d="M2 8 Q14 2 26 7 T50 7 T74 7 T94 5" /></svg>
{/snippet}

<div class="flex min-h-dvh flex-col">
	{#if !isGame}
	<header class="wrap flex items-center gap-6 py-6 md:py-8 {isHome ? 'home-head absolute inset-x-0 top-0 z-20' : ''}">
		<a href={href('/')} class="font-name text-[30px] leading-none">mivo</a>

		<nav class="mx-auto hidden items-center gap-9 text-base font-semibold lg:flex" aria-label="Menu">
			{#each links as link (link.path)}
				<a href={href(link.path)} class="nav-link relative {active(link.path) ? '' : 'opacity-85 hover:opacity-100'}" aria-current={active(link.path) ? 'page' : undefined}>
					{link.label()}
					{@render scribble()}
				</a>
			{/each}
		</nav>

		<div class="ml-auto flex items-center gap-4 lg:ml-0">
			<nav class="flex items-center gap-1 text-sm font-semibold" aria-label={m.lang_label()}>
				{#each locales as locale (locale)}
					<a
						href={resolve(localizeHref(page.url.pathname, { locale }) as Path)}
						data-sveltekit-reload
						class="rounded-full px-2 py-1 uppercase {getLocale() === locale ? 'underline decoration-2 underline-offset-4' : 'opacity-70 hover:opacity-100'}"
						aria-current={getLocale() === locale ? 'true' : undefined}
					>{locale}</a>
				{/each}
			</nav>
			{#if myType}
				<a href={href('/mapa')} class="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-4 text-[15px] font-bold text-ink-dark">
					<span class="sticker block w-9">{@html stickerSvg(myType.id, myType.name, progress.wearing)}</span>
					<span class="hidden sm:inline">{m.nav_your_mivo()} :</span> {myType.name}
				</a>
			{:else}
				<a href={href('/jouer/controleur-aerien')} class="btn-primary rounded-full px-5 py-2.5 text-[15px] font-bold">{m.nav_play()}</a>
			{/if}
		</div>
	</header>
	{/if}

	<main class="flex flex-1 flex-col {isGame ? '' : isHome ? '' : 'wrap pb-24 pt-4 lg:pb-16'}">
		{@render children()}
	</main>

	{#if !isGame}
	<footer class="relative mt-24 px-3 pb-24 md:px-6 lg:pb-6">
		<div class="pointer-events-none absolute inset-x-0 -top-16 mx-auto flex max-w-[1232px] justify-between px-10 md:px-24" aria-hidden="true">
			<span class="sticker peek w-20 -rotate-12 md:w-28">{@html stickerSvg('lumi', 'Lumi')}</span>
			<span class="sticker peek hidden w-24 rotate-6 md:block" style="animation-delay:.4s">{@html stickerSvg('zaza', 'Zaza')}</span>
			<span class="sticker peek hidden w-20 -rotate-3 md:block" style="animation-delay:.8s">{@html stickerSvg('zeno', 'Zeno')}</span>
			<span class="sticker peek w-24 rotate-12 md:w-28" style="animation-delay:1.2s">{@html stickerSvg('mivo-contento-ninguno', 'Mivo')}</span>
		</div>
		<div class="surface relative mx-auto flex max-w-[1232px] flex-col gap-12 rounded-[44px] px-7 pb-8 pt-14 md:px-16 md:pt-16">
			<div class="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
				<div class="flex flex-col gap-3">
					<a href={href('/')} class="font-name text-7xl leading-none text-blue md:text-8xl">mivo</a>
					<p class="max-w-xs text-[15px] leading-relaxed text-muted">{m.footer_tagline()}</p>
				</div>
				<nav class="flex flex-col gap-2.5 text-[15px]" aria-label={m.footer_path()}>
					<b class="mb-1 text-sm uppercase tracking-wide text-muted">{m.footer_path()}</b>
					<a class="foot-link" href={href('/test')}>{m.nav_test()}</a>
					<a class="foot-link" href={href('/descubrir')}>{m.nav_jobs()}</a>
					<a class="foot-link" href={href('/mapa')}>{m.nav_map()}</a>
				</nav>
				<nav class="flex flex-col gap-2.5 text-[15px]" aria-label={m.footer_pros()}>
					<b class="mb-1 text-sm uppercase tracking-wide text-muted">{m.footer_pros()}</b>
					<a class="foot-link" href={href('/ecoles')}>{m.nav_schools()}</a>
					<a class="foot-link" href="mailto:hello@mivo.be?subject=Partenariat%20Mivo">{m.footer_partner()}</a>
					<a class="foot-link" href="mailto:hello@mivo.be">hello@mivo.be</a>
				</nav>
				<div class="flex flex-col gap-2.5 text-[15px]">
					<b class="mb-1 text-sm uppercase tracking-wide text-muted">{m.lang_label()}</b>
					<div class="flex gap-2">
						{#each locales as locale (locale)}
							<a href={resolve(localizeHref(page.url.pathname, { locale }) as Path)} data-sveltekit-reload class="rounded-full px-3 py-1.5 text-sm font-bold uppercase {getLocale() === locale ? 'bg-blue text-white' : 'bg-paper hover:bg-[#EEF0FF]'}">{locale}</a>
						{/each}
					</div>
				</div>
			</div>
			<div class="flex flex-col justify-between gap-2 border-t border-line pt-6 text-sm text-muted md:flex-row">
				<span>© 2026 Mivo · {m.footer_made()}</span>
				<span class="flex gap-4"><a class="foot-link" href={href('/confidentialite')}>{m.footer_privacy()}</a></span>
			</div>
		</div>
	</footer>

	<!-- mobile: navigation at thumb height -->
	<nav class="fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-full bg-white p-1.5 text-[13px] font-semibold text-ink-dark shadow-xl lg:hidden" aria-label="Menu">
		{#each links as link (link.path)}
			<a href={href(link.path)} class="rounded-full px-3 py-2 {active(link.path) ? 'bg-[#EEF0FF]' : ''}" aria-current={active(link.path) ? 'page' : undefined}>{link.label()}</a>
		{/each}
	</nav>
	{/if}
</div>
