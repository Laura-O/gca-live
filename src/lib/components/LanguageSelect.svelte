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

<!-- Two languages: a pair of buttons, one tap instead of opening a menu -->
<div class="join" role="group" aria-label={i18n.t('content.select-language')}>
	{#each i18n.locales as value (value)}
		<button
			type="button"
			lang={value}
			class="join-item btn btn-sm w-10 px-0 text-sm font-medium {i18n.locale ===
			value
				? 'btn-neutral'
				: 'btn-ghost'}"
			aria-pressed={i18n.locale === value}
			title={i18n.t(`lang.${value}`)}
			onclick={() => setLocale(value)}
		>
			{value.toUpperCase()}
		</button>
	{/each}
</div>
