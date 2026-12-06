import type { LayoutServerLoad } from './$types';
import { resolveTheme } from '$lib/config';
import { load as i18nLoad } from '$lib/translations';

export const load: LayoutServerLoad = async (event) => ({
	...(await i18nLoad(event)),
	// null when no theme is saved: the page then follows the device setting
	theme: resolveTheme(event.cookies.get('theme'))
});
