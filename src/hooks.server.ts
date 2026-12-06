import { sequence, type Handle } from '@sveltejs/kit/hooks';
import { resolveTheme, THEME_CONFIG } from '$lib/config';
import { handle as i18nHandle } from '$lib/translations';

/** Fills the saved theme and its toolbar colour into app.html. */
const themeHandle: Handle = async ({ event, resolve }) => {
	const theme =
		resolveTheme(event.cookies.get('theme')) ?? THEME_CONFIG.defaultTheme;

	return resolve(event, {
		transformPageChunk: ({ html }) =>
			html
				.replace('%gca.theme%', theme)
				.replace('%gca.toolbarColor%', THEME_CONFIG.toolbarColors[theme])
	});
};

// i18n fills %lang% and %dir% with the negotiated locale.
export const handle = sequence(i18nHandle, themeHandle);
