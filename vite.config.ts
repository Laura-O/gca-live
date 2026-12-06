import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { visualizer } from 'rollup-plugin-visualizer';
import { withPwa } from '@vite-pwa/sveltekit';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		// withPwa wraps the sveltekit() plugin: the first argument is the
		// SvelteKit config (formerly svelte.config.js), the second the PWA options.
		...withPwa(
			{
				preprocess: vitePreprocess(),
				adapter: adapter(),
				// SvelteKit 3 dropped the built-in $lib alias in favour of #lib;
				// keep $lib so existing imports work unchanged.
				alias: { $lib: 'src/lib' }
			},
			{
				strategies: 'generateSW',
				scope: '/',
				base: '/',
				manifest: {
					name: 'GCA Live - German Cube Association',
					short_name: 'GCA Live',
					description:
						"View live Rubik's Cube competitions in Germany. Get real-time updates, schedules, and competition information.",
					theme_color: '#10b981',
					background_color: '#ffffff',
					display: 'standalone',
					scope: '/',
					start_url: '/',
					icons: [
						{
							src: '/icon-192x192.png',
							sizes: '192x192',
							type: 'image/png',
							purpose: 'any maskable'
						},
						{
							src: '/icon-512x512.png',
							sizes: '512x512',
							type: 'image/png',
							purpose: 'any maskable'
						}
					]
				},
				generateSW: {
					// Patterns are relative to .svelte-kit/output; keep them inside client/
					// so server code is never precached.
					globPatterns: [
						'client/**/*.{js,css,html,svg,png,webp,ico,json,woff,woff2}'
					],
					// The plugin always adds a prerendered/** pattern, and this app
					// prerenders no pages, so an unmatched pattern must not fail the build.
					globStrict: false,
					runtimeCaching: [
						{
							urlPattern:
								/^https:\/\/raw\.githubusercontent\.com\/robiningelbrecht\/wca-rest-api\/.*/i,
							handler: 'NetworkFirst',
							options: {
								cacheName: 'wca-api-cache',
								expiration: {
									maxEntries: 10,
									maxAgeSeconds: 60 * 5 // 5 minutes
								},
								cacheableResponse: {
									statuses: [0, 200]
								}
							}
						}
					]
				},
				devOptions: {
					enabled: false,
					type: 'module'
				}
			}
		),
		visualizer({
			filename: './stats.html',
			open: false,
			gzipSize: true,
			brotliSize: true
		})
	]
});
