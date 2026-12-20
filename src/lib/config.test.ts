import { describe, it, expect } from 'vitest';
import {
	EXTERNAL_URLS,
	API_CONFIG,
	THEME_CONFIG,
	LOCALE_CONFIG,
	SEO_CONFIG,
	resolveTheme,
	resolveLocale,
	liveResultsUrl
} from './config';

describe('liveResultsUrl', () => {
	const old = 'https://live.worldcubeassociation.org/link/competitions/X';
	const current = 'https://www.worldcubeassociation.org/competitions/X/live';

	it('follows the scoretaking software', () => {
		expect(liveResultsUrl('X', 'wca_live', '2027-01-01')).toBe(old);
		expect(liveResultsUrl('X', 'internal', '2026-02-01')).toBe(current);
		expect(liveResultsUrl('X', 'external', '2027-01-01')).toBeNull();
	});

	it('guesses by date when the software is not known', () => {
		expect(liveResultsUrl('X', null, '2025-12-31')).toBe(old);
		expect(liveResultsUrl('X', null, '2026-01-01')).toBe(current);
		expect(liveResultsUrl('X', 'something-new', '2027-01-01')).toBe(current);
	});
});

describe('Configuration', () => {
	describe('EXTERNAL_URLS', () => {
		it('should generate correct WCA Live URL', () => {
			const url = EXTERNAL_URLS.wcaLive('test-comp-2025');
			expect(url).toBe(
				'https://live.worldcubeassociation.org/link/competitions/test-comp-2025'
			);
		});

		it('should generate correct WCA Live (new) URL', () => {
			const url = EXTERNAL_URLS.wcaLiveNew('test-comp-2025');
			expect(url).toBe(
				'https://www.worldcubeassociation.org/competitions/test-comp-2025/live'
			);
		});

		it('should generate correct Competition Groups URL', () => {
			const url = EXTERNAL_URLS.competitionGroups('test-comp-2025');
			expect(url).toBe(
				'https://www.competitiongroups.com/competitions/test-comp-2025'
			);
		});

		it('should generate correct WCA Schedule URL', () => {
			const url = EXTERNAL_URLS.wcaSchedule('test-comp-2025');
			expect(url).toBe(
				'https://www.worldcubeassociation.org/competitions/test-comp-2025#competition-schedule'
			);
		});

		it('should generate correct WCA Info URL', () => {
			const url = EXTERNAL_URLS.wcaInfo('test-comp-2025');
			expect(url).toBe(
				'https://www.worldcubeassociation.org/competitions/test-comp-2025#general-info'
			);
		});

		it('should generate correct GCA Live URL', () => {
			const url = EXTERNAL_URLS.gcaLive('test-comp-2025');
			expect(url).toBe(
				'https://live.germancubeassociation.de/competitions/test-comp-2025'
			);
		});

		it('should have correct social media URLs', () => {
			expect(EXTERNAL_URLS.instagram).toBe(
				'https://www.instagram.com/germancubeassociation/'
			);
			expect(EXTERNAL_URLS.discord).toBe('https://discord.gg/wvSPg8k9');
			expect(EXTERNAL_URLS.gcaWebsite).toBe(
				'https://www.germancubeassociation.de/'
			);
		});
	});

	describe('API_CONFIG', () => {
		it('should have correct default values', () => {
			expect(API_CONFIG.country).toBe('Germany');
			expect(API_CONFIG.defaultDays).toBe(7);
			expect(API_CONFIG.maxDays).toBe(365);
		});
	});

	describe('THEME_CONFIG', () => {
		it('should have two themes', () => {
			expect(THEME_CONFIG.themes).toHaveLength(2);
			expect(THEME_CONFIG.themes).toContain('gca-light');
			expect(THEME_CONFIG.themes).toContain('gca-dark');
		});

		it('should have correct default theme', () => {
			expect(THEME_CONFIG.defaultTheme).toBe('gca-light');
			expect(THEME_CONFIG.darkTheme).toBe('gca-dark');
		});

		it('should have correct cookie max age', () => {
			const oneYear = 60 * 60 * 24 * 365;
			expect(THEME_CONFIG.cookieMaxAge).toBe(oneYear);
		});
	});

	describe('LOCALE_CONFIG', () => {
		it('should have German as default locale', () => {
			expect(LOCALE_CONFIG.defaultLocale).toBe('de');
		});

		it('should have two available locales', () => {
			expect(LOCALE_CONFIG.availableLocales).toHaveLength(2);
			expect(LOCALE_CONFIG.availableLocales).toContain('de');
			expect(LOCALE_CONFIG.availableLocales).toContain('en');
		});
	});

	describe('SEO_CONFIG', () => {
		it('should have correct site information', () => {
			expect(SEO_CONFIG.siteName).toBe('GCA Live');
			expect(SEO_CONFIG.siteUrl).toBe('https://live.germancubeassociation.de');
		});

		it('should have descriptions in both languages', () => {
			expect(SEO_CONFIG.defaultDescription.de).toBeDefined();
			expect(SEO_CONFIG.defaultDescription.en).toBeDefined();
			expect(SEO_CONFIG.defaultDescription.de).toContain('Wettbewerbe');
			expect(SEO_CONFIG.defaultDescription.en).toContain('competitions');
		});

		it('should have correct organization data', () => {
			expect(SEO_CONFIG.organization.name).toBe('German Cube Association');
			expect(SEO_CONFIG.organization.url).toContain('germancubeassociation.de');
		});
	});

	describe('resolveTheme', () => {
		it('accepts a known theme', () => {
			expect(resolveTheme('gca-dark')).toBe('gca-dark');
			expect(resolveTheme('gca-light')).toBe('gca-light');
		});

		it('returns null for a missing or unknown theme', () => {
			expect(resolveTheme(undefined)).toBeNull();
			expect(resolveTheme('night')).toBeNull();
			expect(resolveTheme('"><script>')).toBeNull();
		});
	});

	describe('resolveLocale', () => {
		it('accepts a known locale', () => {
			expect(resolveLocale('en')).toBe('en');
			expect(resolveLocale('de')).toBe('de');
		});

		it('falls back to the default locale', () => {
			expect(resolveLocale(undefined)).toBe('de');
			expect(resolveLocale('fr')).toBe('de');
		});
	});
});
