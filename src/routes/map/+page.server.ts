import type { PageServerLoad } from './$types';
import { getCompetitions } from '$lib/server/competitions';

/** How far ahead the map looks. */
const MAP_DAYS = 90;

export const load: PageServerLoad = async () => ({
	competitions: await getCompetitions(MAP_DAYS),
	days: MAP_DAYS
});
