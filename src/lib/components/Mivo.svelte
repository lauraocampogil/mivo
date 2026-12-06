<script lang="ts" module>
	export type Mood = 'normal' | 'burlon' | 'contento' | 'pensativo';
	export type Hat = 'ninguno' | 'enfermero' | 'electricista' | 'profesor';
</script>

<script lang="ts">
	import { stickerSvg } from '#lib/creature.ts';

	let {
		mood = 'burlon',
		hat = 'ninguno',
		size = 200,
		float = true,
		wear = []
	}: { mood?: Mood; hat?: Hat; size?: number; float?: boolean; wear?: string[] } = $props();

	const id = $derived(`mivo-${mood}-${hat === 'profesor' ? 'ninguno' : hat}`);
</script>

<div class="mivo" class:float style="width: {size}px; max-width: 100%">
	{@html stickerSvg(id, 'Mivo', wear)}
</div>

<style>
	.mivo :global(svg) {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.float {
		animation: float 3.2s ease-in-out infinite;
	}
	@keyframes float {
		0%,
		100% {
			transform: translateY(0) rotate(-2deg);
		}
		50% {
			transform: translateY(-8px) rotate(2deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.float {
			animation: none;
		}
	}
</style>
