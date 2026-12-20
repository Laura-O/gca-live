<script lang="ts">
	import { createFocusTrap } from 'focus-trap';
	import { get } from '$lib/translations';
	import type { Competition } from '$lib/types/competition';
	import { EXTERNAL_URLS } from '$lib/config';
	import { berlinToday, countdown, dateTile } from '$lib/dates';
	import QRCode from '$lib/components/QRCode.svelte';

	interface Props {
		competition: Competition;
		showQRButton: boolean;
		/** h1 on a competition's own page, where the title is not a link. */
		headingLevel?: 'h1' | 'h2';
	}

	let { competition, showQRButton, headingLevel = 'h2' }: Props = $props();

	const i18n = get();

	const tile = $derived(
		dateTile(competition.date.from, competition.date.till, i18n.locale)
	);
	const today = berlinToday();
	const isToday = $derived(
		competition.date.from <= today && today <= competition.date.till
	);
	/** "in 6 Tagen", quietly after the city; nothing once it has started */
	const startsIn = $derived(
		countdown(competition.date.from, today, i18n.locale)
	);

	const links = $derived([
		[
			EXTERNAL_URLS.competitionGroups(competition.id),
			i18n.t('content.grouping')
		],
		[EXTERNAL_URLS.wcaSchedule(competition.id), i18n.t('content.schedule')],
		[EXTERNAL_URLS.wcaInfo(competition.id), i18n.t('content.info')],
		[EXTERNAL_URLS.wcaLiveOld(competition.id), i18n.t('content.wca-live-old')]
	]);

	let isModalOpen = $state(false);

	function openModal() {
		isModalOpen = true;
	}

	function closeModal() {
		isModalOpen = false;
	}

	/**
	 * Keeps keyboard focus inside the QR code dialog while it is open, closes
	 * it on Escape, and hands focus back to the button that opened it.
	 * Outside clicks pass through, so a toast can still be dismissed; the
	 * backdrop closes the dialog itself.
	 */
	function focusTrap(node: HTMLElement) {
		const trap = createFocusTrap(node, {
			fallbackFocus: node,
			allowOutsideClick: true,
			onDeactivate: closeModal
		});
		trap.activate();
		return { destroy: () => trap.deactivate() };
	}
</script>

<!-- One competition as a card: date tile, name and place, then its links at
     the bottom, so they line up across a row. The tile turns gold while the
     competition is on. -->
<article
	class="flex h-full flex-col gap-5 rounded-2xl border border-base-300 bg-base-100 p-5"
>
	<div class="flex items-center gap-4">
		<div
			class="tabular flex size-16 shrink-0 flex-col items-center justify-center rounded-xl leading-none {isToday
				? 'bg-accent text-accent-content'
				: 'bg-base-200'}"
		>
			<span class="sr-only">{tile.label}</span>
			<!-- No weekday: most competitions run over a weekend, so one day name
			     would only tell half of it -->
			{#if isToday}
				<span aria-hidden="true" class="mb-0.5 text-xs font-medium">
					{i18n.t('content.today')}
				</span>
			{/if}
			<span
				aria-hidden="true"
				class="font-display font-bold {tile.days.length > 3
					? 'text-lg'
					: 'text-2xl'}"
			>
				{tile.days}
			</span>
			<span aria-hidden="true" class="mt-0.5 text-xs">{tile.month}</span>
		</div>

		<div class="min-w-0">
			<svelte:element
				this={headingLevel}
				class="font-display font-semibold leading-tight text-balance {headingLevel ===
				'h1'
					? 'text-3xl'
					: 'text-lg'}"
			>
				{#if headingLevel === 'h2'}
					<a
						href={`/competitions/${competition.id}`}
						class="hover:underline underline-offset-4 decoration-2"
					>
						{competition.name}
					</a>
				{:else}
					{competition.name}
				{/if}
			</svelte:element>
			{#if competition.city || startsIn}
				<p class="text-muted mt-0.5">
					{competition.city}{#if startsIn}<span class="text-sm">
							{competition.city ? ', ' : ''}{startsIn}
						</span>{/if}
				</p>
			{/if}
		</div>
	</div>

	<!-- One button for what most people want; the rest are plain links -->
	<ul class="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1">
		<li
			class="basis-full {headingLevel === 'h1'
				? 'sm:mr-1 sm:basis-auto'
				: 'mb-1'}"
		>
			<a
				href={`/live/${competition.id}`}
				target="_blank"
				rel="noopener noreferrer"
				class="btn btn-primary h-10 min-h-10 px-5 text-[0.9375rem]"
			>
				WCA Live
			</a>
		</li>
		{#each links as [href, label] (href)}
			<li>
				<a
					href={href}
					target="_blank"
					rel="noopener noreferrer"
					class="inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] font-medium underline decoration-base-300 decoration-1 underline-offset-4 hover:decoration-current"
				>
					{label}
				</a>
			</li>
		{/each}
		{#if showQRButton}
			<li>
				<button
					type="button"
					class="inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] font-medium underline decoration-base-300 decoration-1 underline-offset-4 hover:decoration-current cursor-pointer"
					onclick={(event) => {
						event.stopPropagation();
						openModal();
					}}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						stroke-width="1.75"
						stroke="currentColor"
						class="size-4"
						aria-hidden="true"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z"
						></path>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M6.75 6.75h.75v.75h-.75v-.75ZM6.75 16.5h.75v.75h-.75v-.75ZM16.5 6.75h.75v.75h-.75v-.75ZM13.5 13.5h.75v.75h-.75v-.75ZM13.5 19.5h.75v.75h-.75v-.75ZM19.5 13.5h.75v.75h-.75v-.75ZM19.5 19.5h.75v.75h-.75v-.75ZM16.5 16.5h.75v.75h-.75v-.75Z"
						></path>
					</svg>
					{i18n.t('content.qr-short')}
				</button>
			</li>
		{/if}
	</ul>
</article>
{#if isModalOpen}
	<div class="fixed inset-0 z-50 flex items-center justify-center">
		<!-- Backdrop: a mouse shortcut; the keyboard closes with Escape -->
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<div class="absolute inset-0 bg-black/60" onclick={closeModal}></div>
		<div
			class="relative z-10 bg-base-100 rounded-box p-6 max-w-sm mx-4"
			role="dialog"
			aria-modal="true"
			aria-label={i18n.t('content.qr-code', { name: competition.name })}
			tabindex="-1"
			use:focusTrap
		>
			<QRCode
				url={EXTERNAL_URLS.liveShortLink(competition.id)}
				name={competition.name}
			/>
			<div class="mt-4 flex justify-center">
				<button
					type="button"
					class="btn border-base-300 bg-base-100"
					onclick={closeModal}
				>
					{i18n.t('content.close')}
				</button>
			</div>
		</div>
	</div>
{/if}
