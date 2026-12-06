import type { LayoutLoad } from './$types';
import { load as i18nLoad } from '$lib/translations';

// Builds the browser's i18n instance from the server's hand-off; other
// server data (theme) passes through.
export const load: LayoutLoad = (event) => i18nLoad(event);
