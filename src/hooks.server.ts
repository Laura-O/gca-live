import type { Handle } from '@sveltejs/kit/hooks';
import { resolveLocale, resolveTheme, THEME_CONFIG } from '$lib/config';

export const handle: Handle = async ({ event, resolve }) => {
	const lang = resolveLocale(event.cookies.get('locale'));
	const theme =
		resolveTheme(event.cookies.get('theme')) ?? THEME_CONFIG.defaultTheme;

	return resolve(event, {
		transformPageChunk: ({ html }) =>
			html
				.replace('%gca.lang%', lang)
				.replace('%gca.theme%', theme)
				.replace('%gca.toolbarColor%', THEME_CONFIG.toolbarColors[theme])
	});
};
