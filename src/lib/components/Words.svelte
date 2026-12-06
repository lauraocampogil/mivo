<script lang="ts">
	// A headline whose words rise in one after the other.
	let { text, delay = 0 }: { text: string; delay?: number } = $props();
	const words = $derived(text.split(' '));
</script>

<span class="words" aria-label={text}>
	{#each words as w, i (i)}
		<span class="w" aria-hidden="true"><span style="animation-delay: {delay + i * 70}ms">{w}</span></span>{' '}
	{/each}
</span>

<style>
	.w {
		display: inline-block;
		overflow: hidden;
		vertical-align: top;
		padding-bottom: 0.08em;
	}
	.w > span {
		display: inline-block;
		animation: rise 640ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	@keyframes rise {
		from {
			transform: translateY(105%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.w > span {
			animation: none;
		}
	}
</style>
