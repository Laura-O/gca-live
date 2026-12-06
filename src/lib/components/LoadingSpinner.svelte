<script lang="ts">
	import { get } from '$lib/translations';

	let { size = 'md' }: { size?: 'sm' | 'md' | 'lg' } = $props();
	const i18n = get();

	const sizeClasses = {
		sm: 'loading-sm',
		md: 'loading-md',
		lg: 'loading-lg'
	};
</script>

<div class="flex flex-col items-center justify-center p-8">
	<span class={`loading loading-spinner ${sizeClasses[size]}`}></span>
	<p class="mt-4 text-base-content">{i18n.t('content.loading')}</p>
</div>
