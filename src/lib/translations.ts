import i18n, { type Config } from 'sveltekit-i18n';
import lang from './translations/lang.json';

/** Placeholders the messages use, e.g. {{name}} */
type Payload = { name?: string; days?: number };

const config: Config<Payload> = {
	translations: {
		en: { lang },
		de: { lang }
	},
	loaders: [
		{
			locale: 'de',
			key: 'content',
			loader: async () =>
				(await import('./translations/de/content.json')).default
		},
		{
			locale: 'en',
			key: 'content',
			loader: async () =>
				(await import('./translations/en/content.json')).default
		}
	]
};

export const { t, locale, locales, loading, loadTranslations } = new i18n(
	config
);
