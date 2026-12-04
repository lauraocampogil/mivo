<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import Mivo from '#lib/components/Mivo.svelte';
	import { progress } from '#lib/state/progress.svelte.ts';

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const hasProgress = $derived(progress.data.liked.length + progress.data.skipped.length > 0);
</script>

<section class="flex flex-1 flex-col items-center justify-center gap-6 text-center">
	<Mivo mood="burlon" aura={progress.data.aura} size={240} />

	<div class="flex flex-col gap-3">
		<h1 class="text-4xl font-extrabold tracking-tight">{m.home_hello()}</h1>
		<p class="text-lg leading-snug text-muted">{m.home_sub()}</p>
	</div>

	<div class="flex w-full flex-col gap-3 pt-2">
		<a href={href('/descubrir')} class="btn-primary rounded-full px-6 py-4 text-lg font-bold">
			{m.home_cta()}
		</a>
		{#if hasProgress}
			<a href={href('/mapa')} class="glass rounded-full px-6 py-4 text-lg font-bold">{m.home_map()}</a>
		{/if}
	</div>
</section>
