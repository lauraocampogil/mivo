import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@sveltejs/adapter-cloudflare';
import staticAdapter from '@sveltejs/adapter-static';

// DEMO=1 builds a static copy (no server) for quick previews.
const demo = process.env.DEMO === '1';
import { withPwa } from '@vite-pwa/sveltekit';
import { defineConfig } from 'vite';

export default defineConfig({
	define: { 'import.meta.env.VITE_IS_DEMO': JSON.stringify(demo ? '1' : '') },
	plugins: [
		tailwindcss(),

		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide',
			emitTsDeclarations: true,
			strategy: ['url', 'cookie', 'preferredLanguage', 'baseLocale']
		}),

		withPwa(
			{
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: demo ? staticAdapter() : cloudflare(),
				router: { type: demo ? 'hash' : 'pathname' },
				appDir: demo ? 'app' : '_app'
			},
			{
			disable: demo,
			registerType: 'autoUpdate',
			generateSW: {
				globStrict: false
			},
			manifest: {
				name: 'Mivo',
				short_name: 'Mivo',
				description: 'Teste des métiers avant de choisir tes études.',
				lang: 'fr',
				theme_color: '#F4F2EE',
				background_color: '#F4F2EE',
				display: 'standalone',
				start_url: '/',
				icons: [
					{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
					{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
					{ src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
				]
			}
			}
		)
	]
});
