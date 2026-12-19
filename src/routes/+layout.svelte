<script lang="ts">
	import { use } from '$lib/translations';
	import Footer from '$lib/components/Footer.svelte';
	import LanguageSelect from '$lib/components/LanguageSelect.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import Toast from '$lib/components/Toast.svelte';

	import '../app.css';

	let { data, children } = $props();

	// Provides this request's i18n instance to every component below.
	const i18n = use(() => data);
</script>

<a
	href="#main-content"
	class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-base-content focus:px-4 focus:py-2 focus:text-base-100"
>
	{i18n.t('content.skip-to-content')}
</a>

<header class="sticky top-0 z-40 border-b border-base-300 bg-base-100">
	<div
		class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
	>
		<a
			href="/"
			class="wordmark flex items-center p-2 -ml-2 rounded-lg hover:bg-base-200 transition-colors"
		>
			<span class="text-2xl tracking-tight select-none">
				<span class="font-extrabold text-base-content">GCA</span>
				<span
					class="inline-block w-1.5 h-1.5 rounded-full bg-red-600 mx-1 mb-0.5 align-middle"
				></span>
				<span class="font-bold text-base-content/60 text-xl">Live</span>
			</span>
		</a>
		<div class="flex items-center gap-2">
			<ThemeToggle theme={data.theme} />
			<LanguageSelect />
		</div>
	</div>
</header>

<main id="main-content" class="flex-1">
	{@render children()}
</main>

<Footer dataDate={data.dataDate} />

<Toast />
