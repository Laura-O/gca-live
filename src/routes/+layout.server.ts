import type { LayoutServerLoad } from './$types';
import { resolveLocale, resolveTheme } from '$lib/config';

export const load: LayoutServerLoad = async ({ cookies }) => {
	return {
		// null when no theme is saved: the page then follows the device setting
		theme: resolveTheme(cookies.get('theme')),
		locale: resolveLocale(cookies.get('locale'))
	};
};
