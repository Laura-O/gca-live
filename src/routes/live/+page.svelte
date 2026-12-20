<script lang="ts">
	import { get } from '$lib/translations';
	import CompetitionCard from '$lib/components/CompetitionCard.svelte';
	import SEO from '$lib/components/SEO.svelte';

	let { data } = $props();
	const i18n = get();
</script>

<SEO title={i18n.t('content.live-title')} url="/live" />

<!-- Only reached with several competitions today, or none: with exactly one
     the server sends people straight to its results. -->
<div class="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-16">
	{#if data.competitions.length > 0}
		<h1 class="font-display text-3xl font-bold leading-none sm:text-4xl">
			{i18n.t('content.live-title')}
		</h1>
		<p class="text-muted mt-3">
			{i18n.t('content.live-several', { count: data.competitions.length })}
		</p>
		<div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.competitions as competition (competition.id)}
				<CompetitionCard competition={competition} showQRButton={false} />
			{/each}
		</div>
	{:else}
		<h1 class="font-display text-3xl font-bold leading-none sm:text-4xl">
			{i18n.t('content.live-none')}
		</h1>
		{#if data.next}
			<p class="text-muted mt-3">{i18n.t('content.live-next')}</p>
			<div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<CompetitionCard competition={data.next} showQRButton={false} />
			</div>
		{/if}
		<a href="/" class="btn btn-neutral mt-8">
			{i18n.t('content.all-competitions')}
		</a>
	{/if}
</div>
