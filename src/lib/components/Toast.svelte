<!-- src/lib/components/Toast.svelte -->
<script lang="ts">
	import { toasts } from '$lib/stores/toast';
	import { fly } from 'svelte/transition';
	import { get } from '$lib/translations';

	const i18n = get();

	const alertClasses = {
		success: 'alert-success',
		error: 'alert-error',
		info: 'alert-info',
		warning: 'alert-warning'
	};
</script>

<div class="toast toast-top toast-end z-toast">
	{#each $toasts as toast (toast.id)}
		<div
			class="alert {alertClasses[toast.type]} shadow-lg"
			transition:fly={{ x: 300, duration: 300 }}
			role="alert"
		>
			<div class="flex items-center justify-between w-full">
				<span>{toast.message}</span>
				<button
					class="btn btn-sm btn-ghost btn-circle"
					onclick={() => toasts.dismiss(toast.id)}
					aria-label={i18n.t('content.dismiss')}
				>
					✕
				</button>
			</div>
		</div>
	{/each}
</div>
