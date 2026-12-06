<script lang="ts">
	import Work from '#lib/games/work/Work.svelte';
	import { workGames } from '#lib/games/work/jobs/index.ts';
	import { getProfession, type Locale } from '#lib/data/professions.ts';
	import { getLocale } from '#lib/paraglide/runtime.js';

	let { data } = $props();
	const name = $derived(getProfession(data.job)?.text[getLocale() as Locale].name ?? 'Mivo');
</script>

<svelte:head><title>{name} · Mivo</title></svelte:head>

{#key data.job}
	<Work factory={workGames[data.job]} />
{/key}
