<script lang="ts">
	import CompetitionCard from '$lib/components/CompetitionCard.svelte';
	import SEO from '$lib/components/SEO.svelte';
	import { get } from '$lib/translations';

	let { data } = $props();
	const i18n = get();

	const competition = $derived(data.competition);
	const competitionDescription = $derived(
		i18n.t('content.competition-description', { name: competition.name })
	);
</script>

<SEO
	title={competition.name}
	description={competitionDescription}
	url={`/competitions/${competition.id}`}
	type="article"
/>

<div class="container mx-auto max-w-card px-6 py-8">
	<a
		href="/"
		class="btn btn-ghost -ml-4 mb-6 text-base-content/70 hover:text-base-content"
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			fill="none"
			viewBox="0 0 24 24"
			stroke-width="2"
			stroke="currentColor"
			class="size-4"
			aria-hidden="true"
		>
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				d="M15.75 19.5 8.25 12l7.5-7.5"
			/>
		</svg>
		{i18n.t('content.all-competitions')}
	</a>
	<CompetitionCard
		competition={competition}
		showQRButton={true}
		headingLevel="h1"
	/>
</div>
