<script lang="ts">
	// Panneau d'essai (démo uniquement) : changer la typo et le fond en direct.
	import { m } from '#lib/paraglide/messages.js';

	const fonts = [
		{ id: 'bagel', label: 'Bagel Fat One', family: "'Bagel Fat One'" },
		{ id: 'lilita', label: 'Lilita One', family: "'Lilita One'" },
		{ id: 'syne', label: 'Syne', family: "'Syne'" },
		{ id: 'dela', label: 'Dela Gothic', family: "'Dela Gothic One'" }
	];
	const bgs = [
		{ id: 'blue', label: 'Bleu', color: '#2b35f0' },
		{ id: 'lilac', label: 'Lilas', color: '#c8b6ff' },
		{ id: 'orange', label: 'Orange', color: '#ff6a1a' }
	];

	const KEY = 'mivo-demo-look';
	let open = $state(true);
	let font = $state('bagel');
	let bg = $state('blue');

	$effect(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
			if (saved.font) font = saved.font;
			if (saved.bg) bg = saved.bg;
		} catch {
			/* ignore */
		}
	});

	$effect(() => {
		const root = document.documentElement;
		if (font === 'bagel') delete root.dataset.font;
		else root.dataset.font = font;
		if (bg === 'blue') delete root.dataset.bg;
		else root.dataset.bg = bg;
		try {
			localStorage.setItem(KEY, JSON.stringify({ font, bg }));
		} catch {
			/* ignore */
		}
	});
</script>

<div class="card fixed right-4 bottom-4 z-50 w-64 rounded-2xl p-4 text-sm shadow-xl">
	<button type="button" class="flex w-full items-center justify-between font-semibold" onclick={() => (open = !open)} aria-expanded={open}>
		{m.demo_panel()} <span aria-hidden="true">{open ? '–' : '+'}</span>
	</button>
	{#if open}
		<div class="mt-3 flex flex-col gap-3">
			<fieldset class="flex flex-col gap-1.5">
				<legend class="mb-1 text-xs text-muted">{m.demo_font()}</legend>
				{#each fonts as f (f.id)}
					<button
						type="button"
						onclick={() => (font = f.id)}
						aria-pressed={font === f.id}
						class="rounded-lg border px-3 py-1.5 text-left text-base {font === f.id ? 'border-ink bg-paper' : 'border-line'}"
						style="font-family: {f.family}"
					>{f.label}</button>
				{/each}
			</fieldset>
			<fieldset class="flex flex-col gap-1.5">
				<legend class="mb-1 text-xs text-muted">{m.demo_bg()}</legend>
				<div class="flex gap-2">
					{#each bgs as b (b.id)}
						<button
							type="button"
							onclick={() => (bg = b.id)}
							aria-pressed={bg === b.id}
							aria-label={b.label}
							title={b.label}
							class="h-9 flex-1 rounded-lg border-2 {bg === b.id ? 'border-ink' : 'border-transparent'}"
							style="background: {b.color}"
						></button>
					{/each}
				</div>
			</fieldset>
		</div>
	{/if}
</div>
