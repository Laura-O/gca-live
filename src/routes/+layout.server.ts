import type { LayoutServerLoad } from './$types';
import { resolveTheme } from '$lib/config';
import { load as i18nLoad } from '$lib/translations';
import { getDataDate } from '$lib/server/competitions';

export const load: LayoutServerLoad = async (event) => ({
	...(await i18nLoad(event)),
	// null when no theme is saved: the page then follows the device setting
	theme: resolveTheme(event.cookies.get('theme')),
	// Shown in the footer; a database problem must not take down every page.
	dataDate: await getDataDate().catch(() => null)
});
