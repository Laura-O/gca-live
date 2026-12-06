import { defineI18n } from 'sveltekit-i18n/kit';
import { LOCALE_CONFIG, resolveLocale } from '$lib/config';
import lang from './translations/lang.json';

export const config = {
	initLocale: LOCALE_CONFIG.defaultLocale,
	translations: {
		en: { lang },
		de: { lang }
	},
	loaders: [
		{
			locale: 'de',
			namespace: 'content',
			loader: async () =>
				(await import('./translations/de/content.json')).default
		},
		{
			locale: 'en',
			namespace: 'content',
			loader: async () =>
				(await import('./translations/en/content.json')).default
		}
	]
};

/**
 * One i18n instance per request on the server (a shared instance would leak
 * one visitor's language into another's page), handed to the browser.
 *
 * The saved choice always wins and falls back to German, so visitors without
 * one get German regardless of their browser language, as before.
 */
export const { handle, load, use, get } = defineI18n(config, {
	preferredLocale: (event) => resolveLocale(event.cookies?.get('locale'))
});
