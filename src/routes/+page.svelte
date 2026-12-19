<script lang="ts">
	import { get } from '$lib/translations';
	import { EXTERNAL_URLS } from '$lib/config';
	import { monthHeading } from '$lib/dates';
	import CompetitionCard from '$lib/components/CompetitionCard.svelte';
	import SEO from '$lib/components/SEO.svelte';
	import type { Competition } from '$lib/types/competition';

	let { data } = $props();

	const dayOptions = [7, 30, 90] as const;

	const i18n = get();

	// The list runs by date, so it is grouped under month headings.
	const months = $derived.by(() => {
		const groups = new Map<string, Competition[]>();
		for (const competition of data.competitions) {
			const heading = monthHeading(competition.date.from, i18n.locale);
			groups.set(heading, [...(groups.get(heading) ?? []), competition]);
		}
		return [...groups];
	});
</script>

<SEO url="/" />

<div class="mx-auto max-w-3xl px-4 sm:px-6 pt-8 pb-16">
	<div
		class="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b-2 border-base-content pb-4"
	>
		<h1 class="font-display text-3xl font-bold leading-none sm:text-4xl">
			{i18n.t('content.title')}
		</h1>
		<nav aria-label={i18n.t('content.days-label').replace(/:\s*$/, '')}>
			<ul class="join">
				{#each dayOptions as option (option)}
					<li>
						<a
							href={`?days=${option}`}
							data-sveltekit-noscroll
							class="join-item btn btn-sm text-sm font-medium {data.days ===
							option
								? 'btn-neutral'
								: 'border-base-300 bg-base-100'}"
							aria-current={data.days === option ? 'true' : undefined}
						>
							{i18n.t(`content.days-${option}`)}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
	</div>

	{#if data.competitions.length === 0}
		<div class="py-12">
			<h2 class="font-display text-2xl font-semibold">
				{i18n.t('content.nocomps-title', { days: data.days })}
			</h2>
			<p class="text-muted mt-2 max-w-prose">
				{i18n.t('content.nocomps-content')}
			</p>
			<a
				href={EXTERNAL_URLS.wcaCompetitionsList}
				target="_blank"
				rel="noopener noreferrer"
				class="btn btn-neutral mt-6"
			>
				{i18n.t('content.wca-page')}
			</a>
		</div>
	{:else}
		{#each months as [heading, competitions] (heading)}
			<section class="mt-8">
				<h2 class="text-muted text-sm font-semibold">{heading}</h2>
				<div class="divide-y divide-base-300">
					{#each competitions as competition (competition.id)}
						<CompetitionCard competition={competition} showQRButton={false} />
					{/each}
				</div>
			</section>
		{/each}
	{/if}
</div>
