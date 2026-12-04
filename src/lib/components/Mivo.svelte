<script lang="ts" module>
	export type Mood = 'normal' | 'burlon' | 'contento' | 'pensativo';
	export type Hat = 'ninguno' | 'enfermero' | 'electricista' | 'profesor';
	export type Aura = 'electric' | 'sunset' | 'ocean';
</script>

<script lang="ts">
	let {
		mood = 'burlon',
		hat = 'ninguno',
		aura = 'sunset',
		size = 200,
		float = true
	}: { mood?: Mood; hat?: Hat; aura?: Aura; size?: number; float?: boolean } = $props();

	const uid = $props.id();

	const auras: Record<Aura, string[]> = {
		electric: ['#3DE0FF', '#6C7BFF', '#A35CFF', '#FF5FB8', '#FFB04D'],
		sunset: ['#FFE45C', '#FF7A59', '#FF2D95', '#FF9A3D', '#FFD1E8'],
		ocean: ['#7CFFE4', '#2F7BFF', '#3DE0FF', '#6C5CFF', '#B8F5FF']
	};
	const c = $derived(auras[aura] ?? auras.electric);

	const body =
		'M100 22 C148 22 172 60 172 108 L172 150 C172 168 162 178 152 176 C142 174 140 186 128 188 C116 190 112 180 100 182 C88 184 84 192 72 188 C60 184 58 174 48 176 C36 178 28 166 28 150 L28 108 C28 60 52 22 100 22 Z';
</script>

<div class="mivo" class:float style="width: {size}px; max-width: 100%">
	<svg viewBox="0 0 200 220" role="img" aria-label="Mivo">
		<defs>
			<clipPath id="{uid}-clip"><path d={body} /></clipPath>
			<filter id="{uid}-soft" x="-50%" y="-50%" width="200%" height="200%">
				<feGaussianBlur stdDeviation="16" />
			</filter>
			<filter id="{uid}-aura" x="-60%" y="-60%" width="220%" height="220%">
				<feGaussianBlur stdDeviation="14" />
			</filter>
			<filter id="{uid}-gloss" x="-50%" y="-50%" width="200%" height="200%">
				<feGaussianBlur stdDeviation="3" />
			</filter>
			<filter id="{uid}-grain" x="0" y="0" width="100%" height="100%">
				<feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" stitchTiles="stitch" />
				<feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.4 0 0 0 -0.55" />
			</filter>
			<linearGradient id="{uid}-shine" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#fff" stop-opacity="0.95" />
				<stop offset="1" stop-color="#fff" stop-opacity="0" />
			</linearGradient>
			<linearGradient id="{uid}-hat" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#FFF6A8" />
				<stop offset="1" stop-color="#FFB320" />
			</linearGradient>
			<linearGradient id="{uid}-cap" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#fff" />
				<stop offset="1" stop-color="#D9E4FF" />
			</linearGradient>
		</defs>

		<path d={body} fill={c[2]} opacity="0.75" filter="url(#{uid}-aura)" />
		<path d={body} fill={c[1]} />
		<g clip-path="url(#{uid}-clip)">
			<g filter="url(#{uid}-soft)">
				<circle cx="58" cy="62" r="66" fill={c[0]} />
				<circle cx="168" cy="96" r="58" fill={c[2]} />
				<circle cx="64" cy="184" r="58" fill={c[3]} />
				<circle cx="146" cy="196" r="48" fill={c[4]} />
				<circle cx="84" cy="48" r="26" fill="rgba(255,255,255,0.75)" />
			</g>
			<rect width="200" height="220" filter="url(#{uid}-grain)" opacity="0.55" style="mix-blend-mode: overlay" />
			<rect width="200" height="220" filter="url(#{uid}-grain)" opacity="0.22" />
		</g>
		<path d={body} fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="7" filter="url(#{uid}-gloss)" opacity="0.8" />
		<path d={body} fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="1.5" />
		<ellipse cx="80" cy="50" rx="34" ry="13" transform="rotate(-18 80 50)" fill="url(#{uid}-shine)" filter="url(#{uid}-gloss)" />
		<ellipse cx="150" cy="70" rx="4" ry="9" transform="rotate(26 150 70)" fill="rgba(255,255,255,0.75)" />

		{#if mood === 'normal'}
			<ellipse cx="78" cy="100" rx="12" ry="17" fill="#0A0820" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" />
			<ellipse cx="122" cy="100" rx="12" ry="17" fill="#0A0820" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" />
			<ellipse cx="74" cy="92" rx="3" ry="4.5" fill="rgba(255,255,255,0.7)" />
			<ellipse cx="118" cy="92" rx="3" ry="4.5" fill="rgba(255,255,255,0.7)" />
		{:else if mood === 'burlon'}
			<path d="M65 100 A13 14 0 0 0 91 100 Z" fill="#0A0820" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" stroke-linejoin="round" />
			<path d="M109 98 A13 14 0 0 0 135 98 Z" fill="#0A0820" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" stroke-linejoin="round" />
			<ellipse cx="72" cy="104" rx="2.5" ry="3" fill="rgba(255,255,255,0.65)" />
			<ellipse cx="116" cy="102" rx="2.5" ry="3" fill="rgba(255,255,255,0.65)" />
			<path d="M93 132 Q102 136 110 128" stroke="#0A0820" stroke-width="2.5" stroke-linecap="round" fill="none" />
		{:else if mood === 'contento'}
			<path d="M66 104 Q78 88 90 104" stroke="#0A0820" stroke-width="5" stroke-linecap="round" fill="none" />
			<path d="M110 104 Q122 88 134 104" stroke="#0A0820" stroke-width="5" stroke-linecap="round" fill="none" />
			<path d="M90 124 Q100 140 110 124 Z" fill="#0A0820" stroke="#0A0820" stroke-width="2" stroke-linejoin="round" />
		{:else}
			<ellipse cx="80" cy="92" rx="11" ry="15" fill="#0A0820" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" />
			<ellipse cx="124" cy="92" rx="11" ry="15" fill="#0A0820" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" />
			<ellipse cx="82" cy="84" rx="3" ry="4" fill="rgba(255,255,255,0.7)" />
			<ellipse cx="126" cy="84" rx="3" ry="4" fill="rgba(255,255,255,0.7)" />
		{/if}

		{#if hat === 'enfermero'}
			<path d="M72 36 Q74 12 100 10 Q126 12 128 36 Q100 27 72 36 Z" fill="url(#{uid}-cap)" stroke="rgba(10,8,32,0.35)" stroke-width="1.5" />
			<rect x="96.5" y="14" width="7" height="14" rx="2" fill="#FF3D6E" />
			<rect x="93" y="17.5" width="14" height="7" rx="2" fill="#FF3D6E" />
		{:else if hat === 'electricista'}
			<path d="M60 44 Q60 6 100 6 Q140 6 140 44 Z" fill="url(#{uid}-hat)" stroke="rgba(10,8,32,0.35)" stroke-width="1.5" />
			<rect x="52" y="40" width="96" height="9" rx="4.5" fill="url(#{uid}-hat)" stroke="rgba(10,8,32,0.35)" stroke-width="1.5" />
		{:else if hat === 'profesor'}
			<circle cx="78" cy="100" r="22" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.95)" stroke-width="2.5" />
			<circle cx="122" cy="100" r="22" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.95)" stroke-width="2.5" />
		{/if}
	</svg>
</div>

<style>
	.mivo svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.float {
		animation: mivo-float 4s ease-in-out infinite;
	}
	@keyframes mivo-float {
		0%,
		100% {
			transform: translateY(0) scale(1, 1);
		}
		50% {
			transform: translateY(-8px) scale(1.02, 0.98);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.float {
			animation: none;
		}
	}
</style>
