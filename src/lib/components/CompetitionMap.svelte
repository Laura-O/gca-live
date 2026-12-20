<script lang="ts">
	import { get } from '$lib/translations';
	import type { Competition } from '$lib/types/competition';
	import { berlinToday } from '$lib/dates';
	import {
		GERMANY_PATH,
		MAP_HEIGHT,
		MAP_WIDTH,
		project
	} from '$lib/map/germany';

	let { competitions }: { competitions: Competition[] } = $props();

	const i18n = get();
	const today = berlinToday();

	const isToday = (c: Competition) =>
		c.date.from <= today && today <= c.date.till;

	/** Competitions with a place; later ones first so earlier ones are drawn on top. */
	const dots = $derived(
		competitions
			.filter((c) => c.latitude !== undefined && c.longitude !== undefined)
			.map((c) => ({ competition: c, ...project(c.latitude!, c.longitude!) }))
			.reverse()
	);

	/** The competition pointed at, on the map or in the list. */
	let active = $state<string | null>(null);

	/** "27.–28. Dez." / "Dec 27 – 28" */
	const when = (c: Competition) =>
		new Intl.DateTimeFormat(i18n.locale, {
			day: 'numeric',
			month: 'short',
			timeZone: 'UTC'
		}).formatRange(
			new Date(`${c.date.from}T00:00:00Z`),
			new Date(`${c.date.till || c.date.from}T00:00:00Z`)
		);
</script>

<div class="grid items-start gap-8 md:grid-cols-[minmax(0,26rem)_1fr]">
	<svg
		viewBox="-12 -12 {MAP_WIDTH + 24} {MAP_HEIGHT + 24}"
		class="w-full max-h-[75vh]"
		role="img"
		aria-label={i18n.t('content.map-label')}
	>
		<path
			d={GERMANY_PATH}
			class="fill-base-200 stroke-base-300"
			stroke-width="1.5"
			stroke-linejoin="round"
		/>
		{#each dots as { competition, x, y } (competition.id)}
			<a
				href={`/competitions/${competition.id}`}
				aria-label={`${competition.name}, ${when(competition)}`}
				onmouseenter={() => (active = competition.id)}
				onmouseleave={() => (active = null)}
				onfocus={() => (active = competition.id)}
				onblur={() => (active = null)}
			>
				<!-- Larger invisible circle: easier to hit with a finger -->
				<circle cx={x} cy={y} r="20" fill="transparent" />
				{#if active === competition.id}
					<circle
						cx={x}
						cy={y}
						r="19"
						class="fill-none stroke-base-content"
						stroke-width="2"
					/>
				{/if}
				<circle
					cx={x}
					cy={y}
					r={active === competition.id ? 13 : 9}
					class="stroke-base-100 {isToday(competition)
						? 'fill-accent'
						: 'fill-primary'}"
					stroke-width="3"
				/>
			</a>
		{/each}
	</svg>

	<ol class="divide-y divide-base-300">
		{#each competitions as competition (competition.id)}
			<li>
				<a
					href={`/competitions/${competition.id}`}
					class="-mx-2 flex gap-4 rounded-md px-2 py-2.5 hover:bg-base-200 {active ===
					competition.id
						? 'bg-base-200'
						: ''}"
					onmouseenter={() => (active = competition.id)}
					onmouseleave={() => (active = null)}
					onfocus={() => (active = competition.id)}
					onblur={() => (active = null)}
				>
					<span
						class="tabular w-20 shrink-0 text-sm font-medium {isToday(
							competition
						)
							? 'text-base-content'
							: 'text-muted'}"
					>
						{isToday(competition) ? i18n.t('content.today') : when(competition)}
					</span>
					<span class="min-w-0">
						<span class="font-medium">{competition.name}</span>
						{#if competition.city}
							<span class="text-muted block text-sm">{competition.city}</span>
						{/if}
					</span>
				</a>
			</li>
		{/each}
	</ol>
</div>
