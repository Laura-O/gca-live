<script lang="ts">
	import { page } from '$app/state';
	import { get } from '$lib/translations';
	import SEO from '$lib/components/SEO.svelte';

	const i18n = get();
</script>

<SEO
	title={i18n.t('content.error-title', { status: page.status })}
	description={i18n.t('content.error-description')}
/>

<div class="mx-auto max-w-3xl px-4 sm:px-6 py-16">
	<p class="font-display tabular text-muted text-lg font-semibold">
		{page.status}
	</p>
	<h1 class="font-display mt-1 text-3xl font-bold">
		{#if page.status === 404}
			{i18n.t('content.error-404')}
		{:else if page.status === 500}
			{i18n.t('content.error-500')}
		{:else}
			{page.error?.message}
		{/if}
	</h1>
	<a href="/" class="btn btn-neutral mt-8">{i18n.t('content.back-home')}</a>
</div>
