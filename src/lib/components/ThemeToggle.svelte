<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { THEME_CONFIG, type Theme } from '$lib/config';
	import { get } from '$lib/translations';

	/** The saved theme, or null when none is saved (then the device setting applies). */
	let { theme }: { theme: Theme | null } = $props();

	const i18n = get();
	const { defaultTheme, darkTheme, cookieMaxAge, toolbarColors } = THEME_CONFIG;

	// Without a saved theme, app.html picks the device setting before paint,
	// so read the result once mounted.
	let isDarkTheme = $state(untrack(() => theme) === darkTheme);
	onMount(() => {
		isDarkTheme = document.documentElement.dataset.theme === darkTheme;
	});

	function setTheme(dark: boolean) {
		const newTheme: Theme = dark ? darkTheme : defaultTheme;
		document.cookie = `theme=${newTheme}; max-age=${cookieMaxAge}; path=/; SameSite=Lax`;
		document.documentElement.dataset.theme = newTheme;
		document
			.querySelector('meta[name="theme-color"]')
			?.setAttribute('content', toolbarColors[newTheme]);
		isDarkTheme = dark;
	}
</script>

<label
	class="swap swap-rotate"
	title={isDarkTheme
		? i18n.t('content.theme-to-light')
		: i18n.t('content.theme-to-dark')}
>
	<input
		type="checkbox"
		checked={isDarkTheme}
		onchange={(event) => setTheme(event.currentTarget.checked)}
		aria-label={isDarkTheme
			? i18n.t('content.theme-to-light')
			: i18n.t('content.theme-to-dark')}
	/>
	<!-- Awake sloth (shown in dark mode → click to switch to light) -->
	<svg
		class="swap-on h-10 w-10"
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 36 36"
	>
		<!-- Head -->
		<circle cx="18" cy="18" r="15" fill="#BFA37A"></circle>
		<!-- Fur tufts -->
		<circle cx="7" cy="10" r="4" fill="#BFA37A"></circle>
		<circle cx="29" cy="10" r="4" fill="#BFA37A"></circle>
		<circle cx="5" cy="18" r="3.5" fill="#BFA37A"></circle>
		<circle cx="31" cy="18" r="3.5" fill="#BFA37A"></circle>
		<circle cx="9" cy="6" r="3" fill="#BFA37A"></circle>
		<circle cx="27" cy="6" r="3" fill="#BFA37A"></circle>
		<!-- Face -->
		<ellipse cx="18" cy="19" rx="11" ry="10" fill="#E4D5B8"></ellipse>
		<!-- Eye patches -->
		<ellipse cx="13" cy="16" rx="4.5" ry="3.5" fill="#5C4633"></ellipse>
		<ellipse cx="23" cy="16" rx="4.5" ry="3.5" fill="#5C4633"></ellipse>
		<!-- Eyes (open, awake) -->
		<circle cx="13" cy="16" r="2.5" fill="#F5EDE0"></circle>
		<circle cx="23" cy="16" r="2.5" fill="#F5EDE0"></circle>
		<circle cx="13.5" cy="16.5" r="1.5" fill="#1A0E08"></circle>
		<circle cx="23.5" cy="16.5" r="1.5" fill="#1A0E08"></circle>
		<circle cx="13" cy="15.5" r="0.6" fill="white" opacity="0.7"></circle>
		<circle cx="23" cy="15.5" r="0.6" fill="white" opacity="0.7"></circle>
		<!-- Nose -->
		<ellipse cx="18" cy="21" rx="2" ry="1.3" fill="#3D2B1F"></ellipse>
		<!-- Smile -->
		<path
			d="M15 24 Q18 27 21 24"
			fill="none"
			stroke="#7A6550"
			stroke-width="0.8"
			stroke-linecap="round"
		></path>
		<!-- Sun badge: click for the light theme -->
		<circle
			cx="29"
			cy="29"
			r="6.5"
			fill="#FEF3C7"
			stroke="#B45309"
			stroke-width="0.8"
		></circle>
		<circle cx="29" cy="29" r="2.2" fill="#F59E0B"></circle>
		<path
			d="M29 24.6v1.3M29 32.1v1.3M24.6 29h1.3M32.1 29h1.3M25.9 25.9l.9.9M31.2 31.2l.9.9M25.9 32.1l.9-.9M31.2 26.8l.9-.9"
			stroke="#B45309"
			stroke-width="0.9"
			stroke-linecap="round"
		></path>
	</svg>
	<!-- Sleeping sloth (shown in light mode → click to switch to dark) -->
	<svg
		class="swap-off h-10 w-10"
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 36 36"
	>
		<!-- Head -->
		<circle cx="18" cy="18" r="15" fill="#BFA37A"></circle>
		<!-- Fur tufts -->
		<circle cx="7" cy="10" r="4" fill="#BFA37A"></circle>
		<circle cx="29" cy="10" r="4" fill="#BFA37A"></circle>
		<circle cx="5" cy="18" r="3.5" fill="#BFA37A"></circle>
		<circle cx="31" cy="18" r="3.5" fill="#BFA37A"></circle>
		<circle cx="9" cy="6" r="3" fill="#BFA37A"></circle>
		<circle cx="27" cy="6" r="3" fill="#BFA37A"></circle>
		<!-- Face -->
		<ellipse cx="18" cy="19" rx="11" ry="10" fill="#E4D5B8"></ellipse>
		<!-- Eye patches -->
		<ellipse cx="13" cy="16" rx="4.5" ry="3.5" fill="#5C4633"></ellipse>
		<ellipse cx="23" cy="16" rx="4.5" ry="3.5" fill="#5C4633"></ellipse>
		<!-- Eyes (closed, sleeping) -->
		<path
			d="M10 16.5 Q13 14.5 16 16.5"
			fill="none"
			stroke="#E4D5B8"
			stroke-width="1.5"
			stroke-linecap="round"
		></path>
		<path
			d="M20 16.5 Q23 14.5 26 16.5"
			fill="none"
			stroke="#E4D5B8"
			stroke-width="1.5"
			stroke-linecap="round"
		></path>
		<!-- Nose -->
		<ellipse cx="18" cy="21" rx="2" ry="1.3" fill="#3D2B1F"></ellipse>
		<!-- Sleepy smile -->
		<path
			d="M15 24 Q18 27 21 24"
			fill="none"
			stroke="#7A6550"
			stroke-width="0.8"
			stroke-linecap="round"
		></path>
		<!-- Zzz -->
		<text
			x="27"
			y="10"
			font-size="5"
			font-weight="bold"
			fill="#7A6550"
			opacity="0.7"
			font-family="Inter, sans-serif"
		>
			z
		</text>
		<text
			x="30"
			y="7"
			font-size="4"
			font-weight="bold"
			fill="#7A6550"
			opacity="0.5"
			font-family="Inter, sans-serif"
		>
			z
		</text>
		<!-- Moon badge: click for the dark theme -->
		<circle cx="29" cy="29" r="6.5" fill="#1E293B"></circle>
		<path
			d="M30.6 25.2a4 4 0 1 0 2.2 6.6a3.2 3.2 0 1 1 -2.2 -6.6z"
			fill="#FDE68A"
		></path>
	</svg>
</label>
