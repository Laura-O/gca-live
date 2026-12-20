import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getCompetitions, getNextCompetition } from '$lib/server/competitions';
import { LIVE_ORIGINS, liveUrl } from '$lib/server/live';

/**
 * One address for "the results of what is on today": straight to the results
 * when one competition is on, a choice when there are several, and the next
 * competition when there is none.
 */
export const load: PageServerLoad = async () => {
	const competitions = await getCompetitions(0);

	if (competitions.length === 1) {
		redirect(307, await liveUrl(competitions[0].id), {
			external: LIVE_ORIGINS
		});
	}

	const next = competitions.length === 0 ? await getNextCompetition() : null;
	return { competitions, next };
};
