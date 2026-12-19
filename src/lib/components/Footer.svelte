<script lang="ts">
	import { EXTERNAL_URLS } from '$lib/config';
	import { get } from '$lib/translations';

	/** Date (YYYY-MM-DD) of the WCA export the data comes from. */
	let { dataDate }: { dataDate: string | null } = $props();

	const i18n = get();

	const formattedDate = $derived(
		dataDate &&
			new Date(dataDate).toLocaleDateString(i18n.locale, {
				dateStyle: 'medium',
				timeZone: 'UTC'
			})
	);
</script>

<footer class="border-t border-base-300">
	<div
		class="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-6 sm:px-6"
	>
		<!-- Logo, then the data date beside it, set off by a thin rule -->
		<aside class="flex items-center gap-3">
			<a
				href={EXTERNAL_URLS.gcaWebsite}
				target="_blank"
				rel="noopener noreferrer"
				class="shrink-0"
			>
				<img
					src="/logo.webp"
					alt="GCA"
					width="1254"
					height="454"
					class="logo-light h-8 w-auto"
					loading="lazy"
				/>
				<img
					src="/logo-dark.webp"
					alt="GCA"
					width="1254"
					height="454"
					class="logo-dark h-8 w-auto"
					loading="lazy"
				/>
			</a>
			{#if formattedDate}
				<p
					class="text-muted border-l border-base-300 pl-3 text-sm leading-tight whitespace-nowrap"
				>
					{i18n.t('content.data-date', { date: formattedDate })}
				</p>
			{/if}
		</aside>
		<nav class="flex items-center gap-1">
			<a
				href={EXTERNAL_URLS.instagram}
				target="_blank"
				rel="noopener noreferrer"
				aria-label={i18n.t('content.instagram')}
				class="inline-flex p-2.5 rounded-lg hover:bg-base-200"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="25"
					height="25"
					fill="currentColor"
					class="bi bi-instagram"
					viewBox="0 0 16 16"
				>
					<path
						d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.9 3.9 0 0 0-1.417.923A3.9 3.9 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.9 3.9 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.9 3.9 0 0 0-.923-1.417A3.9 3.9 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599s.453.546.598.92c.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.5 2.5 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.5 2.5 0 0 1-.92-.598 2.5 2.5 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233s.008-2.388.046-3.231c.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92s.546-.453.92-.598c.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92m-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217m0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334"
					></path>
				</svg>
			</a>
			<a
				href={EXTERNAL_URLS.discord}
				target="_blank"
				rel="noopener noreferrer"
				aria-label={i18n.t('content.discord')}
				class="inline-flex p-2.5 rounded-lg hover:bg-base-200"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="25"
					height="25"
					fill="currentColor"
					viewBox="0 0 24 24"
				>
					<path
						d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.1.1 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.1 16.1 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09c-.01-.02-.04-.03-.07-.03c-1.5.26-2.93.71-4.27 1.33c-.01 0-.02.01-.03.02c-2.72 4.07-3.47 8.03-3.1 11.95c0 .02.01.04.03.05c1.8 1.32 3.53 2.12 5.24 2.65c.03.01.06 0 .07-.02c.4-.55.76-1.13 1.07-1.74c.02-.04 0-.08-.04-.09c-.57-.22-1.11-.48-1.64-.78c-.04-.02-.04-.08-.01-.11c.11-.08.22-.17.33-.25c.02-.02.05-.02.07-.01c3.44 1.57 7.15 1.57 10.55 0c.02-.01.05-.01.07.01c.11.09.22.17.33.26c.04.03.04.09-.01.11c-.52.31-1.07.56-1.64.78c-.04.01-.05.06-.04.09c.32.61.68 1.19 1.07 1.74c.03.01.06.02.09.01c1.72-.53 3.45-1.33 5.25-2.65c.02-.01.03-.03.03-.05c.44-4.53-.73-8.46-3.1-11.95c-.01-.01-.02-.02-.04-.02M8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.84 2.12-1.89 2.12m6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.83 2.12-1.89 2.12"
					></path>
				</svg>
			</a>
		</nav>
	</div>
</footer>
