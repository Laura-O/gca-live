<script lang="ts">
	import { get } from '$lib/translations';
	import { EXTERNAL_URLS } from '$lib/config';
	import CompetitionCard from '$lib/components/CompetitionCard.svelte';
	import SEO from '$lib/components/SEO.svelte';

	let { data } = $props();

	const dayOptions = [7, 30, 90] as const;

	const i18n = get();
</script>

<SEO url="/" />

<div class="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-16">
	<div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
		<h1 class="font-display text-3xl font-bold leading-none sm:text-4xl">
			{i18n.t('content.title')}
		</h1>
		<div class="flex items-center gap-5">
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
			<!-- The map is a quiet extra, on its own page -->
			<a
				href="/map"
				class="inline-flex items-center gap-1.5 text-sm font-medium underline decoration-base-300 underline-offset-4 hover:decoration-current"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 20 20"
					fill="currentColor"
					class="size-4 text-muted"
					aria-hidden="true"
				>
					<path
						fill-rule="evenodd"
						d="m9.69 18.933.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 1 0 3 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 0 0 2.273 1.765 11.842 11.842 0 0 0 .976.544l.062.029.018.008.006.003ZM10 11.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z"
						clip-rule="evenodd"
					/>
				</svg>
				{i18n.t('content.map')}
			</a>
		</div>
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
		<!-- Cards in date order; each date tile names its month -->
		<div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each data.competitions as competition (competition.id)}
				<CompetitionCard competition={competition} showQRButton={false} />
			{/each}
		</div>
	{/if}
</div>
