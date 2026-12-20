/**
 * Application configuration
 * Centralized configuration for URLs, constants, and settings
 */

/**
 * External service URLs
 */
export const EXTERNAL_URLS = {
	/**
	 * WCA Live on the main WCA website: the main link for every competition
	 */
	wcaLive: (competitionId: string) =>
		`https://www.worldcubeassociation.org/competitions/${competitionId}/live`,

	/**
	 * The old WCA Live site, still linked as "(old)" while competitions that
	 * have not moved yet are only there
	 */
	wcaLiveOld: (competitionId: string) =>
		`https://live.worldcubeassociation.org/link/competitions/${competitionId}`,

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
	 * Our short link to a competition's live results (src/routes/live/[id]):
	 * for posters and QR codes, it always leads to the right WCA Live site
	 */
	liveShortLink: (competitionId: string) =>
		`https://live.germancubeassociation.de/live/${competitionId}`,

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
