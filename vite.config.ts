import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { visualizer } from 'rollup-plugin-visualizer';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		// The SvelteKit config (formerly svelte.config.js).
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter(),
			// SvelteKit 3 dropped the built-in $lib alias in favour of #lib;
			// keep $lib so existing imports work unchanged.
			alias: { $lib: 'src/lib' }
		}),
		visualizer({
			filename: './stats.html',
			open: false,
			gzipSize: true,
			brotliSize: true
		})
	]
});
