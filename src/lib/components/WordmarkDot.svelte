<style>
	/* Without reduced motion the cube grows out of the dot, spins twice and
	   shrinks back; with it, the cube just shows for a moment. */
	@media (prefers-reduced-motion: no-preference) {
		.cube {
			animation: cube-spin 1.6s cubic-bezier(0.45, 0, 0.2, 1) both;
		}
	}

	@keyframes cube-spin {
		from {
			transform: scale(0.2) rotate(0deg);
		}
		20% {
			transform: scale(1) rotate(0deg);
		}
		80% {
			transform: scale(1) rotate(720deg);
		}
		to {
			transform: scale(0.2) rotate(720deg);
			opacity: 0;
		}
	}
</style>

<script lang="ts">
	import { get } from '$lib/translations';
	import { toasts } from '$lib/stores/toast';

	/**
	 * The red dot in the header wordmark, with an Easter egg for cubers:
	 * typing R U R' U' (the "sexy move") turns it into the GCA cube for a
	 * moment. Six in a row bring a cube back to solved, and get a note.
	 */
	const i18n = get();

	const MOVES = "RUR'U'";
	const SHOW_MS = 1600;
	const SOLVED_AFTER = 6;
	/** Repetitions further apart than this start the count again. */
	const STREAK_GAP_MS = 20_000;

	let typed = '';
	let streak = 0;
	let lastMatch = 0;
	let showing = $state(false);
	let hideTimer: ReturnType<typeof setTimeout> | undefined;

	function isTyping(target: EventTarget | null) {
		return (
			target instanceof HTMLElement &&
			(target.isContentEditable ||
				['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
		);
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		if (isTyping(event.target)) return;
		if (event.key === ' ' || event.key === 'Shift') return;

		const key = event.key === '’' ? "'" : event.key.toUpperCase();
		if (!['R', 'U', "'"].includes(key)) {
			typed = '';
			return;
		}
		typed = (typed + key).slice(-MOVES.length);
		if (typed !== MOVES) return;

		typed = '';
		const now = Date.now();
		streak = now - lastMatch > STREAK_GAP_MS ? 1 : streak + 1;
		lastMatch = now;
		if (streak === SOLVED_AFTER) {
			streak = 0;
			toasts.show(i18n.t('content.solved'), 'success');
		}

		// Restart the animation when it is still running
		showing = false;
		clearTimeout(hideTimer);
		requestAnimationFrame(() => {
			showing = true;
			hideTimer = setTimeout(() => (showing = false), SHOW_MS);
		});
	}
</script>

<svelte:window onkeydown={onkeydown} />

<span class="relative mx-1 mb-0.5 inline-block size-1.5 align-middle">
	<span
		class="absolute inset-0 rounded-full bg-red-600 {showing
			? 'invisible'
			: ''}"
	></span>
	{#if showing}
		<img
			src="/cube.png"
			alt=""
			class="cube pointer-events-none absolute top-1/2 left-1/2 -mt-3.5 -ml-3.5 size-7 max-w-none"
		/>
	{/if}
</span>
