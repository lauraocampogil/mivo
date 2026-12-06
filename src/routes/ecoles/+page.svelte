<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { stickerSvg } from '#lib/creature.ts';

	let email = $state('');
	let sent = $state(false);
	function notify(e: SubmitEvent) {
		e.preventDefault();
		// TODO: brancher sur Supabase (table schools_waitlist). En attendant : mail pré-rempli.
		window.location.href = `mailto:hello@mivo.be?subject=Mivo%20%C3%A9coles&body=${encodeURIComponent(email)}`;
		sent = true;
	}
</script>

<svelte:head><title>{m.nav_schools()} · Mivo</title></svelte:head>

<section class="grid flex-1 items-center gap-12 py-6 md:grid-cols-[minmax(0,1fr)_320px]">
	<div class="flex flex-col gap-7">
		<h1 class="text-5xl leading-none md:text-[72px]">{m.schools_page_title()}</h1>
		<p class="max-w-[600px] text-xl leading-relaxed opacity-90">{m.schools_page_text()}</p>
		<ul class="flex flex-col gap-3 text-lg">
			{#each [m.schools_b1, m.schools_b2, m.schools_b3] as b (b)}
				<li class="flex gap-3"><span class="text-sun" aria-hidden="true">✦</span>{b()}</li>
			{/each}
		</ul>
		{#if sent}
			<p class="font-semibold">{m.schools_thanks()}</p>
		{:else}
			<form class="flex flex-col gap-2.5 sm:flex-row" onsubmit={notify}>
				<label class="sr-only" for="email">Email</label>
				<input id="email" type="email" required bind:value={email} placeholder={m.schools_placeholder()} class="w-full rounded-full bg-white px-5 py-3 text-[15px] text-ink-dark outline-none focus:ring-2 focus:ring-sun sm:w-[320px]" />
				<button class="btn-primary rounded-full px-5 py-3 text-[15px] font-bold">{m.schools_cta()}</button>
			</form>
		{/if}
	</div>
	<div class="hidden items-end justify-center md:flex">
		<span class="sticker w-[170px]">{@html stickerSvg('tavi', 'Tavi')}</span>
		<span class="sticker w-[150px]">{@html stickerSvg('zeno', 'Zeno')}</span>
	</div>
</section>
