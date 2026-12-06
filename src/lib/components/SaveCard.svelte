<script lang="ts">
	// « Sauvegarder ma carte » : Google ou lien magique. Masqué si Supabase n'est pas configuré.
	import { m } from '#lib/paraglide/messages.js';
	import { accountsEnabled, googleEnabled } from '#lib/supabase.ts';
	import { account } from '#lib/state/account.svelte.ts';

	let { onEmailResult }: { onEmailResult?: () => Promise<boolean> } = $props();

	let email = $state('');
	let sent = $state(false);
	let mailed = $state<'idle' | 'ok' | 'fail'>('idle');

	async function link(e: SubmitEvent) {
		e.preventDefault();
		sent = await account.magicLink(email);
	}
	async function mail() {
		if (!onEmailResult) return;
		mailed = (await onEmailResult()) ? 'ok' : 'fail';
	}
</script>

{#if accountsEnabled}
	<div class="surface flex flex-col gap-4 rounded-[28px] p-7">
		{#if account.session}
			<h2 class="text-2xl">{m.save_done_title()}</h2>
			<p class="text-muted">{m.save_done_text({ email: account.email ?? '' })}</p>
			<div class="flex flex-wrap items-center gap-3">
				{#if onEmailResult}
					<button type="button" onclick={mail} class="btn-primary rounded-full px-5 py-2.5 text-[15px] font-bold">{m.res_email()}</button>
				{/if}
				<button type="button" onclick={() => account.signOut()} class="text-sm font-semibold text-muted underline underline-offset-4">{m.save_signout()}</button>
			</div>
			{#if mailed === 'ok'}<p class="text-sm font-semibold" role="status">{m.save_mailed()}</p>{/if}
			{#if mailed === 'fail'}<p class="text-sm font-semibold" role="status">{m.share_fail()}</p>{/if}
		{:else}
			<h2 class="text-2xl">{m.save_title()}</h2>
			<p class="text-muted">{m.save_text()}</p>
			{#if googleEnabled}<button type="button" onclick={() => account.google()} class="flex items-center justify-center gap-3 rounded-full border-2 border-line px-5 py-3 font-bold hover:border-ink">
				<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
				{m.save_google()}
			</button>{/if}
			{#if sent}
				<p class="text-sm font-semibold" role="status">{m.save_link_sent()}</p>
			{:else}
				<form class="flex flex-col gap-2 sm:flex-row" onsubmit={link}>
					<label class="sr-only" for="save-email">Email</label>
					<input id="save-email" type="email" required bind:value={email} placeholder={m.save_email_ph()} class="w-full rounded-full border-2 border-line px-5 py-2.5 text-[15px] outline-none focus:border-ink" />
					<button class="btn-primary whitespace-nowrap rounded-full px-5 py-2.5 text-[15px] font-bold">{m.save_link()}</button>
				</form>
			{/if}
			<p class="text-xs text-muted">{m.save_privacy()}</p>
		{/if}
	</div>
{/if}
