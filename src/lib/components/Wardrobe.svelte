<script lang="ts">
	import { Flame, Lock } from '@lucide/svelte';
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { localizeHref } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import { progress } from '#lib/state/progress.svelte.ts';
	import { ITEMS, itemSvg } from '#lib/accessories.ts';
	import { stickerSvg, tint } from '#lib/creature.ts';
	import { reveal } from '#lib/motion.ts';

	let { id, name, color }: { id: string; name: string; color: string } = $props();

	const href = (path: string) => resolve(localizeHref(path) as Path);
	const who = $derived(id.split('-')[0]);
	const best = $derived(progress.bestStreak);
	const label: Record<string, () => string> = {
		pin: m.acc_pin,
		skate: m.acc_skate,
		chain: m.acc_chain,
		crown: m.acc_crown,
		aura: m.acc_aura,
		wings: m.acc_wings
	};
	const unlockText = (days: number) => (days === 1 ? m.acc_unlock_one() : m.acc_unlock_many({ n: days }));
	const bestText = $derived(best === 0 ? m.acc_best_zero() : best === 1 ? m.acc_best_one() : m.acc_best_many({ n: best }));
</script>

<section id="vestiaire" class="surface mt-6 grid scroll-mt-28 overflow-hidden rounded-[36px] md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]" use:reveal>
	<div class="flex items-center justify-center p-10" style="background: {tint(color, 0.3)}">
		<span class="sticker w-48 md:w-60">{@html stickerSvg(id, name, progress.wearing)}</span>
	</div>
	<div class="flex flex-col gap-5 p-7 md:p-10">
		<div class="flex flex-col gap-2">
			<h2 class="text-3xl">{m.acc_title({ name })}</h2>
			<p class="max-w-lg text-lg text-[#3d3a45]">{m.acc_sub()}</p>
			<p class="flex items-center gap-2 font-bold"><Flame size={18} strokeWidth={2.5} class="text-[#FF6A2B]" fill="currentColor" />{bestText}</p>
		</div>
		<ul class="grid grid-cols-2 gap-3 sm:grid-cols-3">
			{#each ITEMS as item (item.id)}
				{@const open = best >= item.days}
				{@const on = progress.wearing.includes(item.id)}
				<li class="flex flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center transition {on ? 'border-ink-dark bg-sun/40' : 'border-line bg-paper'}">
					<span class="flex h-16 w-full items-center justify-center {open ? '' : 'opacity-35 grayscale'}">
						<span class="block h-full w-20">{@html itemSvg(item.id, who)}</span>
					</span>
					<span class="text-[15px] font-bold leading-tight">{label[item.id]()}</span>
					{#if open}
						<button
							type="button"
							onclick={() => progress.toggleWear(item.id)}
							aria-pressed={on}
							class="rounded-full px-4 py-1.5 text-sm font-bold {on ? 'btn-secondary' : 'btn-primary'}"
						>{on ? m.acc_off() : m.acc_wear()}</button>
					{:else}
						<span class="flex items-center gap-1 text-sm font-semibold text-muted"><Lock size={13} strokeWidth={2.5} />{unlockText(item.days)}</span>
						<span class="h-1.5 w-full overflow-hidden rounded-full bg-line" aria-hidden="true">
							<span class="block h-full rounded-full bg-[#FF6A2B]" style="width:{Math.min(100, (best / item.days) * 100)}%"></span>
						</span>
					{/if}
				</li>
			{/each}
		</ul>
		<a href={href('/jeu')} class="btn-primary self-start rounded-full px-5 py-3 text-[15px] font-bold">{m.acc_play()} →</a>
	</div>
</section>
