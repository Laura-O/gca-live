<script lang="ts">
	import { createFocusTrap } from 'focus-trap';
	import { get } from '$lib/translations';
	import type { Competition } from '$lib/types/competition';
	import { EXTERNAL_URLS } from '$lib/config';
	import QRCode from '$lib/components/QRCode.svelte';
	import LinkButton from '$lib/components/LinkButton.svelte';

	interface Props {
		competition: Competition;
		showQRButton: boolean;
		/** h1 on a competition's own page, where the title is not a link. */
		headingLevel?: 'h1' | 'h2';
	}

	let { competition, showQRButton, headingLevel = 'h2' }: Props = $props();

	const i18n = get();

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

<!-- A column, so the links sit at the bottom: next to a card with a longer
     title, the buttons still line up. -->
<div class="modern-card flex flex-col w-full max-w-card overflow-hidden group">
	<div class="card-body flex-1 items-center text-center p-6">
		<svelte:element
			this={headingLevel}
			class="card-title text-xl font-semibold mb-4"
		>
			{#if headingLevel === 'h2'}
				<a
					href={`/competitions/${competition.id}`}
					class="hover:gradient-text transition-all duration-300"
				>
					{competition.name}
				</a>
			{:else}
				{competition.name}
			{/if}
		</svelte:element>
		<ul class="mt-auto mb-4 pt-4 space-y-3 flex flex-col items-center w-full">
			<li class="w-full max-w-xs">
				<LinkButton
					href={EXTERNAL_URLS.wcaLive(competition.id)}
					external
					className="w-full"
				>
					WCA Live
				</LinkButton>
			</li>
			<li class="w-full max-w-xs">
				<LinkButton
					href={EXTERNAL_URLS.wcaLiveNew(competition.id)}
					external
					variant="outline"
					className="w-full"
				>
					{i18n.t('content.wca-live-new')}
				</LinkButton>
			</li>
			<li class="w-full max-w-xs">
				<LinkButton
					href={EXTERNAL_URLS.competitionGroups(competition.id)}
					external
					variant="outline"
					className="w-full"
				>
					{i18n.t('content.grouping')}
				</LinkButton>
			</li>
			<li class="w-full max-w-xs">
				<LinkButton
					href={EXTERNAL_URLS.wcaSchedule(competition.id)}
					external
					variant="outline"
					className="w-full"
				>
					{i18n.t('content.schedule')}
				</LinkButton>
			</li>
			<li class="w-full max-w-xs">
				<LinkButton
					href={EXTERNAL_URLS.wcaInfo(competition.id)}
					external
					variant="outline"
					className="w-full"
				>
					{i18n.t('content.info')}
				</LinkButton>
			</li>
		</ul>
		{#if showQRButton}
			<div class="flex justify-end w-full mt-4">
				<button
					type="button"
					class="btn btn-primary btn-square btn-lg shadow-soft hover:shadow-card-hover"
					aria-label={i18n.t('content.show-qr-code')}
					onclick={(event) => {
						event.stopPropagation();
						openModal();
					}}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
						stroke-width="1.5"
						stroke="currentColor"
						class="size-6"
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
				</button>
			</div>
		{/if}
	</div>
</div>
{#if isModalOpen}
	<div class="fixed inset-0 z-50 flex items-center justify-center">
		<!-- Backdrop: a mouse shortcut; the keyboard closes with Escape -->
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<div
			class="absolute inset-0 bg-black/50 backdrop-blur-sm"
			onclick={closeModal}
		></div>
		<div
			class="relative z-10 bg-base-100 rounded-xl p-6 shadow-xl max-w-sm mx-4"
			role="dialog"
			aria-modal="true"
			aria-label={i18n.t('content.qr-code', { name: competition.name })}
			tabindex="-1"
			use:focusTrap
		>
			<QRCode
				url={EXTERNAL_URLS.gcaLive(competition.id)}
				name={competition.name}
			/>
			<div class="mt-4 flex justify-center">
				<button type="button" class="btn btn-primary" onclick={closeModal}>
					{i18n.t('content.close')}
				</button>
			</div>
		</div>
	</div>
{/if}
