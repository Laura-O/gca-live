<script lang="ts">
	import { page } from '$app/state';
	import { get } from '$lib/translations';
	import SEO from '$lib/components/SEO.svelte';
	import LinkButton from '$lib/components/LinkButton.svelte';

	const i18n = get();
</script>

<SEO
	title={i18n.t('content.error-title', { status: page.status })}
	description={i18n.t('content.error-description')}
/>

<div class="hero min-h-screen">
	<div class="hero-content text-center">
		<div class="modern-card max-w-lg p-12 animate-scale-in">
			<div class="text-8xl mb-6 gradient-text font-bold">{page.status}</div>
			<p class="text-xl mb-8 text-base-content/80">
				{#if page.status === 404}
					{i18n.t('content.error-404') || 'Page not found'}
				{:else if page.status === 500}
					{i18n.t('content.error-500') || 'Internal server error'}
				{:else}
					{page.error?.message || 'An unexpected error occurred'}
				{/if}
			</p>
			<LinkButton href="/">
				{i18n.t('content.back-home') || 'Go back home'}
			</LinkButton>
		</div>
	</div>
</div>
