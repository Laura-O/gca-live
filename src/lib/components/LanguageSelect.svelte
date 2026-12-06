<script lang="ts">
	import { THEME_CONFIG } from '$lib/config';
	import { get } from '$lib/translations';

	const i18n = get();

	// Save the choice for the server's next render, then switch this tab.
	function setLocale(value: string) {
		document.cookie = `locale=${value}; max-age=${THEME_CONFIG.cookieMaxAge}; path=/; SameSite=Lax`;
		i18n.locale = value as typeof i18n.locale;
	}

	// Tell assistive tech which language the page is in.
	$effect(() => {
		if (i18n.locale) document.documentElement.lang = i18n.locale;
	});
</script>

<label for="language-select" class="sr-only">
	{i18n.t('content.select-language')}
</label>
<div class="relative">
	<select
		id="language-select"
		value={i18n.locale}
		onchange={(event) => setLocale(event.currentTarget.value)}
		class="select select-bordered bg-base-100/80 backdrop-blur-sm border-primary-200/50 dark:border-primary-800/50 pr-10 font-medium shadow-soft transition-all duration-300 hover:shadow-glow focus:shadow-glow focus:border-primary-500 focus:scale-105 cursor-pointer appearance-none"
	>
		{#each i18n.locales as value}
			<option value={value}>{i18n.t(`lang.${value}`)}</option>
		{/each}
	</select>
	<!-- Custom dropdown arrow -->
	<div
		class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3"
	>
		<svg
			class="h-4 w-4 text-base-content/50"
			fill="none"
			stroke="currentColor"
			viewBox="0 0 24 24"
		>
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M19 9l-7 7-7-7"
			></path>
		</svg>
	</div>
</div>
