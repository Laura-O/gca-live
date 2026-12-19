<script lang="ts">
	import { EXTERNAL_URLS, SEO_CONFIG } from '$lib/config';
	import { get } from '$lib/translations';

	interface Props {
		title?: string;
		description?: string;
		url?: string;
		image?: string;
		type?: 'website' | 'article';
	}

	let {
		title = '',
		description = '',
		url = '',
		image = '',
		type = 'website'
	}: Props = $props();

	const i18n = get();

	const currentLocale = $derived(i18n.locale === 'en' ? 'en' : 'de');
	const fullTitle = $derived(
		title ? `${title} | ${SEO_CONFIG.siteName}` : SEO_CONFIG.siteName
	);
	const metaDescription = $derived(
		description || SEO_CONFIG.defaultDescription[currentLocale]
	);
	const fullUrl = $derived(
		url ? `${SEO_CONFIG.siteUrl}${url}` : SEO_CONFIG.siteUrl
	);
	const ogImage = $derived(image || `${SEO_CONFIG.siteUrl}/logo.png`);

	// Svelte does not evaluate {expressions} inside a <script> element, so the
	// structured data is written as one string. `<` is escaped so no value can
	// close the element early.
	const jsonLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Organization',
		name: SEO_CONFIG.organization.name,
		url: SEO_CONFIG.organization.url,
		logo: SEO_CONFIG.organization.logo,
		sameAs: [EXTERNAL_URLS.instagram, EXTERNAL_URLS.discord]
	}).replaceAll('<', '\\u003c');
</script>

<svelte:head>
	<!-- Primary Meta Tags -->
	<title>{fullTitle}</title>
	<meta name="description" content={metaDescription} />

	<!-- Open Graph / Facebook -->
	<meta property="og:type" content={type} />
	<meta property="og:url" content={fullUrl} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={metaDescription} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:site_name" content={SEO_CONFIG.siteName} />
	<meta
		property="og:locale"
		content={currentLocale === 'de' ? 'de_DE' : 'en_US'}
	/>

	<!-- Twitter -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:url" content={fullUrl} />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={metaDescription} />
	<meta name="twitter:image" content={ogImage} />
	{#if SEO_CONFIG.twitterHandle}
		<meta name="twitter:site" content={`@${SEO_CONFIG.twitterHandle}`} />
	{/if}

	<!-- Canonical URL -->
	<link rel="canonical" href={fullUrl} />

	<!-- Additional Meta Tags -->
	<meta name="robots" content="index, follow" />
	<meta
		name="language"
		content={currentLocale === 'de' ? 'German' : 'English'}
	/>
	<meta name="author" content={SEO_CONFIG.organization.name} />

	<!-- Structured Data (JSON-LD) -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- built from constants above -->
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>
