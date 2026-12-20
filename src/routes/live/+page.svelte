<script lang="ts">
	import { get } from '$lib/translations';
	import CompetitionCard from '$lib/components/CompetitionCard.svelte';
	import SEO from '$lib/components/SEO.svelte';

	let { data } = $props();

	const i18n = get();
</script>

<SEO title={i18n.t('content.live-now')} url="/live" />

<div class="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-16">
	<h1 class="font-display text-3xl font-bold leading-none sm:text-4xl">
		{i18n.t('content.live-now')}
	</h1>

	{#if data.competitions.length === 0}
		<div class="py-12">
			<h2 class="font-display text-2xl font-semibold">
				{i18n.t('content.live-none-title')}
			</h2>
			<p class="text-muted mt-2 max-w-prose">
				{i18n.t('content.live-none-content')}
			</p>
			<a href="/" class="btn btn-neutral mt-6">
				{i18n.t('content.all-competitions')}
			</a>
		</div>
	{:else}
		<div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.competitions as competition (competition.id)}
				<CompetitionCard competition={competition} showQRButton={false} />
			{/each}
		</div>
	{/if}
</div>
