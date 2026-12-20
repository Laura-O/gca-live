<script lang="ts">
	import { get } from '$lib/translations';
	import CompetitionMap from '$lib/components/CompetitionMap.svelte';
	import SEO from '$lib/components/SEO.svelte';

	let { data } = $props();
	const i18n = get();
</script>

<SEO title={i18n.t('content.map-title')} url="/map" />

<div class="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-16">
	<h1 class="font-display text-3xl font-bold leading-none sm:text-4xl">
		{i18n.t('content.map-title')}
	</h1>
	<p class="text-muted mt-3">
		{i18n.t('content.map-period', { days: data.days })}
	</p>

	<div class="mt-8">
		{#if data.competitions.length > 0}
			<CompetitionMap competitions={data.competitions} />
		{:else}
			<p>{i18n.t('content.nocomps-title', { days: data.days })}</p>
		{/if}
	</div>
</div>
