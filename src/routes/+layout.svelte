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
	const links = [
		{ path: '/descubrir', label: m.nav_discover },
		{ path: '/simulations', label: m.nav_sims },
		{ path: '/mapa', label: m.nav_map },
		{ path: '/ecoles', label: m.nav_schools }
	];
	const active = (path: string) => current.startsWith(path) || (path === '/simulations' && current.startsWith('/simulacion'));
	const myType = $derived(progress.mivoType);
	const ctaHref = $derived(myType ? href('/mapa') : progress.quizDone ? href('/descubrir') : href('/test'));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Mivo</title>
	<meta name="description" content={m.hero_eyebrow()} />
</svelte:head>

{#snippet scribble()}
	<svg class="scribble" viewBox="0 0 96 12" aria-hidden="true"><path d="M2 8 Q14 2 26 7 T50 7 T74 7 T94 5" /></svg>
{/snippet}

<div class="flex min-h-dvh flex-col">
	<header class="wrap flex items-center gap-6 py-6 md:py-8">
		<a href={href('/')} class="font-name text-[30px] leading-none">mivo</a>

		<nav class="mx-auto hidden items-center gap-9 text-base font-semibold lg:flex" aria-label="Menu">
			{#each links as link (link.path)}
				<a href={href(link.path)} class="relative {active(link.path) ? '' : 'opacity-85 hover:opacity-100'}" aria-current={active(link.path) ? 'page' : undefined}>
					{link.label()}
					{#if active(link.path)}{@render scribble()}{/if}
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
					<span class="sticker block w-9">{@html stickerSvg(myType.id, myType.name)}</span>
					<span class="hidden sm:inline">{m.nav_your_mivo()} :</span> {myType.name}
				</a>
			{:else}
				<a href={ctaHref} class="btn-primary rounded-full px-4 py-2.5 text-[15px] font-bold">{m.nav_cta()}</a>
			{/if}
		</div>
	</header>

	<main class="flex flex-1 flex-col {isHome ? '' : 'wrap pb-24 pt-4 lg:pb-16'}">
		{@render children()}
	</main>

	<footer class="wrap flex flex-col items-center justify-between gap-3 pb-28 pt-12 text-[15px] md:flex-row lg:pb-12">
		<span class="font-name text-[26px] leading-none">mivo</span>
		<span class="opacity-80">{m.footer_made()}</span>
		<span class="opacity-80">© 2026</span>
	</footer>

	<!-- mobile: navigation at thumb height -->
	<nav class="fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-full bg-white p-1.5 text-[13px] font-semibold text-ink-dark shadow-xl lg:hidden" aria-label="Menu">
		{#each links as link (link.path)}
			<a href={href(link.path)} class="rounded-full px-3 py-2 {active(link.path) ? 'bg-[#EEF0FF]' : ''}" aria-current={active(link.path) ? 'page' : undefined}>{link.label()}</a>
		{/each}
	</nav>
</div>
