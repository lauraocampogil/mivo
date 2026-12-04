<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { locales, localizeHref, getLocale, deLocalizeHref } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import DemoPanel from '#lib/components/DemoPanel.svelte';
	const showDemoPanel = import.meta.env.DEV || !!import.meta.env.VITE_DEMO;
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const current = $derived(deLocalizeHref(page.url.pathname));
	const links = [
		{ path: '/descubrir', label: m.nav_discover },
		{ path: '/mapa', label: m.nav_map }
	];
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Mivo</title>
	<meta name="description" content={m.tagline()} />
</svelte:head>

<div class="relative z-10 flex min-h-dvh flex-col">
	<header class="border-b border-line">
		<div class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 md:gap-6 md:px-8">
			<a href={href('/')} class="font-display text-2xl font-bold">mivo</a>
			<nav class="flex items-center text-sm font-semibold md:gap-1 md:text-[15px]">
				{#each links as link (link.path)}
					<a
						href={href(link.path)}
						class="rounded-full px-2.5 py-2 md:px-3 {current.startsWith(link.path) ? 'bg-fg/15 text-fg' : 'text-muted hover:text-fg'}"
						aria-current={current.startsWith(link.path) ? 'page' : undefined}
					>{link.label()}</a>
				{/each}
			</nav>
			<nav class="ml-auto flex items-center text-xs font-semibold md:gap-1 md:text-sm" aria-label={m.lang_label()}>
				{#each locales as locale (locale)}
					<a
						href={resolve(localizeHref(page.url.pathname, { locale }) as Path)}
						data-sveltekit-reload
						class="rounded-full px-2 py-1.5 uppercase md:px-2.5 {getLocale() === locale ? 'bg-fg text-bg' : 'text-muted hover:text-fg'}"
						aria-current={getLocale() === locale ? 'true' : undefined}
					>{locale}</a>
				{/each}
			</nav>
		</div>
	</header>

	<main class="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-8 md:px-8 md:py-12">
		{@render children()}
	</main>

	{#if showDemoPanel}<DemoPanel />{/if}

	<footer class="mx-auto w-full max-w-6xl px-5 py-8 text-sm text-muted md:px-8">{m.footer()}</footer>
</div>
