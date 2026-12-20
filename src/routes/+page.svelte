<script lang="ts">
	import { get } from '$lib/translations';
	import { EXTERNAL_URLS } from '$lib/config';
	import CompetitionCard from '$lib/components/CompetitionCard.svelte';
	import SEO from '$lib/components/SEO.svelte';
	import { berlinToday } from '$lib/dates';

	let { data } = $props();

	// What is on today comes first, where most visitors look for it.
	const today = berlinToday();
	const live = $derived(data.competitions.filter((c) => c.date.from <= today));
	const upcoming = $derived(
		data.competitions.filter((c) => c.date.from > today)
	);

	const dayOptions = [7, 30, 90] as const;

	const i18n = get();
</script>

<SEO url="/" />

<div class="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-16">
	<div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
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
		{#if live.length > 0}
			<section aria-labelledby="live-now" class="mt-8">
				<h2
					id="live-now"
					class="font-display flex items-center gap-2 text-xl font-semibold"
				>
					<span class="size-2.5 rounded-full bg-accent" aria-hidden="true"
					></span>
					{i18n.t('content.live-now')}
				</h2>
				<div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each live as competition (competition.id)}
						<CompetitionCard competition={competition} showQRButton={false} />
					{/each}
				</div>
			</section>
		{/if}
		{#if upcoming.length > 0}
			<section
				aria-labelledby={live.length > 0 ? 'upcoming' : undefined}
				class={live.length > 0 ? 'mt-12' : 'mt-8'}
			>
				{#if live.length > 0}
					<h2 id="upcoming" class="font-display text-xl font-semibold">
						{i18n.t('content.upcoming')}
					</h2>
				{/if}
				<!-- Cards in date order; each date tile names its month -->
				<div
					class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 {live.length > 0
						? 'mt-4'
						: ''}"
				>
					{#each upcoming as competition (competition.id)}
						<CompetitionCard competition={competition} showQRButton={false} />
					{/each}
				</div>
			</section>
		{/if}
	{/if}
</div>
