<script lang="ts">
	import { get } from '$lib/translations';
	import { EXTERNAL_URLS } from '$lib/config';
	import CompetitionCard from '$lib/components/CompetitionCard.svelte';
	import LinkButton from '$lib/components/LinkButton.svelte';
	import RubiksCube from '$lib/components/RubiksCube.svelte';
	import SEO from '$lib/components/SEO.svelte';
	let { data } = $props();

	const dayOptions = [7, 30, 90] as const;

	const i18n = get();
</script>

<SEO url="/" />

<div class="container mx-auto px-6 py-10">
	<!-- Hero Section -->
	<div class="text-center mb-6 animate-fade-in">
		<h1 class="text-4xl md:text-5xl font-bold gradient-text mb-4">
			{i18n.t('content.comp') || 'Competitions'}
		</h1>
		<p class="text-lg text-base-content/70">
			{i18n.t('content.subtitle')}
		</p>
	</div>

	<!-- Filter Section: one compact row, the label is for screen readers -->
	<nav
		class="flex justify-center mb-8"
		aria-label={i18n.t('content.days-label').replace(/:\s*$/, '')}
	>
		<div class="join shadow-soft">
			{#each dayOptions as option}
				<a
					href={`?days=${option}`}
					data-sveltekit-noscroll
					class="join-item btn btn-sm h-10 px-4"
					class:btn-primary={data.days === option}
					class:btn-outline={data.days !== option}
					aria-current={data.days === option ? 'true' : undefined}
				>
					{i18n.t(`content.days-${option}`)}
				</a>
			{/each}
		</div>
	</nav>

	<!-- Competition Grid -->
	<div
		class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 place-items-center mb-12"
	>
		{#if data.competitions.length === 0}
			<div class="col-span-full">
				<div class="modern-card w-full max-w-2xl mx-auto p-8 text-center">
					<div class="mb-6">
						<RubiksCube size={80} />
					</div>
					<h2 class="text-2xl font-bold mb-4">
						{i18n.t('content.nocomps-title')}
					</h2>
					<p class="text-base-content/70 mb-6">
						{i18n.t('content.nocomps-content', { days: data.days })}
					</p>
					<LinkButton href={EXTERNAL_URLS.wcaCompetitionsList} external>
						{i18n.t('content.wca-page')}
					</LinkButton>
				</div>
			</div>
		{:else}
			{#each data.competitions as competition}
				<CompetitionCard competition={competition} showQRButton={false} />
			{/each}
		{/if}
	</div>
</div>
