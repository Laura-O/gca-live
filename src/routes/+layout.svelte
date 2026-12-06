<script lang="ts">
	import { use } from '$lib/translations';
	import { page } from '$app/state';
	import { fade } from 'svelte/transition';
	import Footer from '$lib/components/Footer.svelte';
	import LanguageSelect from '$lib/components/LanguageSelect.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import Toast from '$lib/components/Toast.svelte';

	import '../app.css';

	let { data, children } = $props();

	// Provides this request's i18n instance to every component below.
	const i18n = use(() => data);
</script>

<!-- Subtle background -->
<div class="fixed inset-0 bg-base-100 pointer-events-none -z-10"></div>

<a
	href="#main-content"
	class="sr-only focus:not-sr-only focus:absolute focus:z-skip-link focus:p-4 focus:bg-primary focus:text-white focus:rounded-lg focus:top-4 focus:left-4 focus:shadow-soft"
>
	{i18n.t('content.skip-to-content') || 'Skip to main content'}
</a>

<nav
	class="sticky top-0 z-40 bg-base-100/95 backdrop-blur-md border-b border-primary-200/50 dark:border-primary-800/50 shadow-sm"
>
	<div class="navbar">
		<div class="flex-1">
			<a
				href="/"
				class="flex items-center p-2 rounded-lg hover:bg-base-200 transition-colors"
			>
				<span class="text-2xl tracking-tight select-none">
					<span class="font-extrabold text-base-content">GCA</span>
					<span
						class="inline-block w-1.5 h-1.5 rounded-full bg-red-600 mx-1 mb-0.5 align-middle"
					></span>
					<span class="font-bold text-base-content/60 text-xl">Live</span>
				</span>
			</a>
		</div>
		<div class="flex-none mr-2">
			<ThemeToggle theme={data.theme} />
		</div>
		<div class="flex-none">
			<LanguageSelect />
		</div>
	</div>
</nav>

<main id="main-content" class="pb-20">
	{#key page.url.pathname}
		<div in:fade={{ duration: 150, delay: 150 }} out:fade={{ duration: 150 }}>
			{@render children()}
		</div>
	{/key}
</main>

<Footer dataDate={data.dataDate} />

<Toast />
