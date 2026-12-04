<script lang="ts">
	import { creatureSvg } from '#lib/creature.ts';
	import type { MivoType } from '#lib/data/types.ts';

	let { type, size = 160, bounce = false }: { type: MivoType; size?: number; bounce?: boolean } = $props();
</script>

<div class="creature" class:bounce style="width: {size}px; max-width: 100%">
	{@html creatureSvg(type)}
</div>

<style>
	.creature :global(svg) {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.bounce {
		animation: pop 600ms cubic-bezier(0.3, 1.6, 0.5, 1) both;
	}
	@keyframes pop {
		from {
			transform: scale(0.4) rotate(-8deg);
			opacity: 0;
		}
		to {
			transform: scale(1) rotate(0);
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bounce {
			animation: none;
		}
	}
</style>
