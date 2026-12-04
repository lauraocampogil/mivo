<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { locales, localizeHref, getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const href = (path: string) => resolve(localizeHref(path) as Path);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Mivo</title>
	<meta name="description" content={m.tagline()} />
</svelte:head>

<svg aria-hidden="true" class="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-30 mix-blend-overlay">
	<filter id="page-grain">
		<feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
		<feColorMatrix type="saturate" values="0" />
	</filter>
	<rect width="100%" height="100%" filter="url(#page-grain)" />
</svg>

<div class="relative z-10 mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-8">
	<header class="flex items-center justify-between py-4">
		<a href={href('/')} class="text-iridescent text-2xl font-extrabold tracking-tight">Mivo</a>
		<nav class="flex items-center gap-1 text-sm font-semibold" aria-label={m.lang_label()}>
			{#each locales as locale (locale)}
				<a
					href={resolve(localizeHref(page.url.pathname, { locale }) as Path)}
					data-sveltekit-reload
					class="rounded-full px-2.5 py-1.5 uppercase {getLocale() === locale ? 'bg-white/70 text-ink' : 'text-muted'}"
					aria-current={getLocale() === locale ? 'true' : undefined}
				>{locale}</a>
			{/each}
		</nav>
	</header>

	<main class="flex flex-1 flex-col">
		{@render children()}
	</main>
</div>
