/**
 * Application configuration
 * Centralized configuration for URLs, constants, and settings
 */

/**
 * External service URLs
 */
export const EXTERNAL_URLS = {
	/**
	 * WCA Live competition URL
	 */
	wcaLive: (competitionId: string) =>
		`https://live.worldcubeassociation.org/link/competitions/${competitionId}`,

	/**
	 * WCA Live built into the main WCA website, which replaces wcaLive.
	 * Which one a competition uses: liveResultsUrl below.
	 */
	wcaLiveNew: (competitionId: string) =>
		`https://www.worldcubeassociation.org/competitions/${competitionId}/live`,

	/**
	 * Competition Groups URL
	 */
	competitionGroups: (competitionId: string) =>
		`https://www.competitiongroups.com/competitions/${competitionId}`,

	/**
	 * WCA Competition Schedule URL
	 */
	wcaSchedule: (competitionId: string) =>
		`https://www.worldcubeassociation.org/competitions/${competitionId}#competition-schedule`,

	/**
	 * WCA Competition General Info URL
	 */
	wcaInfo: (competitionId: string) =>
		`https://www.worldcubeassociation.org/competitions/${competitionId}#general-info`,

	/**
	 * WCA Competitions List URL
	 */
	wcaCompetitionsList:
		'https://www.worldcubeassociation.org/competitions?region=Germany&search=&state=present&year=all+years&from_date=&to_date=&delegate=&display=list',

	/**
	 * GCA Competition URL (for QR codes)
	 */
	gcaLive: (competitionId: string) =>
		`https://live.germancubeassociation.de/competitions/${competitionId}`,

	/**
	 * Social media URLs
	 */
	instagram: 'https://www.instagram.com/germancubeassociation/',
	discord: 'https://discord.gg/wvSPg8k9',

	/**
	 * GCA Website
	 */
	gcaWebsite: 'https://www.germancubeassociation.de/'
} as const;

/**
 * API configuration
 */
export const API_CONFIG = {
	/**
	 * The country whose competitions are imported and shown (WCA country id)
	 */
	country: 'Germany',

	/**
	 * The same country as an ISO code, for the WCA API
	 */
	countryIso2: 'DE',

	/**
	 * The import asks the WCA API which WCA Live a competition uses for
	 * competitions from this date on; all earlier ones used the old one
	 */
	scoretakingSince: '2026-01-01',

	/**
	 * Default number of days to show competitions for
	 */
	defaultDays: 7,

	/**
	 * Maximum number of days allowed
	 */
	maxDays: 365
} as const;

/**
 * Theme configuration
 */
export const THEME_CONFIG = {
	/**
	 * Available themes
	 */
	themes: ['gca-light', 'gca-dark'] as const,

	/**
	 * Default light theme
	 */
	defaultTheme: 'gca-light' as const,

	/**
	 * Dark theme
	 */
	darkTheme: 'gca-dark' as const,

	/**
	 * Browser toolbar colour (<meta name="theme-color">) per theme,
	 * matching the header background so the toolbar blends in
	 */
	toolbarColors: {
		'gca-light': '#ffffff',
		'gca-dark': '#040404'
	},

	/**
	 * Cookie max age (1 year in seconds)
	 */
	cookieMaxAge: 60 * 60 * 24 * 365
} as const;

/**
 * Locale configuration
 */
export const LOCALE_CONFIG = {
	/**
	 * Default locale
	 */
	defaultLocale: 'de',

	/**
	 * Available locales
	 */
	availableLocales: ['de', 'en'] as const
} as const;

/**
 * The live results of a competition, by the scoretaking software the WCA
 * lists for it: the old WCA Live ("wca_live"), WCA Live on the WCA website
 * ("internal"), or another program ("external": no link). When it is not
 * known, competitions before scoretakingSince used the old WCA Live, and
 * later ones are taken to use the new one, as all new German ones do.
 */
export function liveResultsUrl(
	competitionId: string,
	scoretakingSoftware: string | null | undefined,
	startDate: string
): string | null {
	switch (scoretakingSoftware) {
		case 'wca_live':
			return EXTERNAL_URLS.wcaLive(competitionId);
		case 'internal':
			return EXTERNAL_URLS.wcaLiveNew(competitionId);
		case 'external':
			return null;
		default:
			return startDate < API_CONFIG.scoretakingSince
				? EXTERNAL_URLS.wcaLive(competitionId)
				: EXTERNAL_URLS.wcaLiveNew(competitionId);
	}
}

export type Theme = (typeof THEME_CONFIG.themes)[number];
export type Locale = (typeof LOCALE_CONFIG.availableLocales)[number];

/** A saved theme cookie value, or null when it is missing or unknown. */
export function resolveTheme(value: string | undefined): Theme | null {
	return THEME_CONFIG.themes.find((theme) => theme === value) ?? null;
}

/** A saved locale cookie value, falling back to the default locale. */
export function resolveLocale(value: string | undefined): Locale {
	return (
		LOCALE_CONFIG.availableLocales.find((locale) => locale === value) ??
		LOCALE_CONFIG.defaultLocale
	);
}

/**
 * SEO configuration
 */
export const SEO_CONFIG = {
	/**
	 * Site name
	 */
	siteName: 'GCA Live',

	/**
	 * Site URL
	 */
	siteUrl: 'https://live.germancubeassociation.de',

	/**
	 * Default meta description
	 */
	defaultDescription: {
		en: "View live Rubik's Cube competitions in Germany. Get real-time updates, schedules, and competition information from the German Cube Association.",
		de: "Verfolgen Sie Live-Rubik's Cube-Wettbewerbe in Deutschland. Erhalten Sie Echtzeit-Updates, Zeitpläne und Wettbewerbsinformationen von der German Cube Association."
	},

	/**
	 * Twitter handle (without @)
	 */
	twitterHandle: 'germancubeassoc',

	/**
	 * Organization schema
	 */
	organization: {
		name: 'German Cube Association',
		url: 'https://www.germancubeassociation.de',
		logo: 'https://live.germancubeassociation.de/logo.png'
	}
} as const;
