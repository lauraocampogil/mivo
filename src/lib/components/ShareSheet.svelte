<script lang="ts">
	// Partager un défi : un lien direct à envoyer aux potes (pas la feuille de partage du système).
	import { Link, Check, MessageCircle, Send, Share2 } from '@lucide/svelte';
	import { getLocale } from '#lib/paraglide/runtime.js';

	let { text, url }: { text: string; url: string } = $props();
	const L = { fr: ['Copier le lien', 'Lien copié !', 'Autre'], nl: ['Link kopiëren', 'Link gekopieerd!', 'Andere'], en: ['Copy link', 'Link copied!', 'Other'] }[getLocale() as 'fr' | 'nl' | 'en'];
	let copied = $state(false);
	const msg = $derived(`${text} ${url}`);

	async function copy() {
		try {
			await navigator.clipboard.writeText(msg);
		} catch {
			const ta = Object.assign(document.createElement('textarea'), { value: msg });
			document.body.append(ta);
			ta.select();
			document.execCommand('copy');
			ta.remove();
		}
		copied = true;
		setTimeout(() => (copied = false), 2500);
	}
	async function other() {
		try {
			await navigator.share({ text, url });
		} catch {
			copy();
		}
	}
</script>

<div class="flex w-full flex-col gap-2">
	<button type="button" onclick={copy} class="btn-primary flex items-center justify-center gap-2 rounded-full px-5 py-3 font-bold">
		{#if copied}<Check size={18} strokeWidth={3} />{L[1]}{:else}<Link size={18} strokeWidth={2.5} />{L[0]}{/if}
	</button>
	<div class="grid grid-cols-3 gap-2">
		<a href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener" class="flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-3 py-2.5 text-sm font-bold text-white"><MessageCircle size={16} strokeWidth={2.5} />WhatsApp</a>
		<a href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" class="flex items-center justify-center gap-1.5 rounded-full bg-[#229ED9] px-3 py-2.5 text-sm font-bold text-white"><Send size={16} strokeWidth={2.5} />Telegram</a>
		<button type="button" onclick={other} class="flex items-center justify-center gap-1.5 rounded-full bg-paper px-3 py-2.5 text-sm font-bold"><Share2 size={16} strokeWidth={2.5} />{L[2]}</button>
	</div>
</div>
