import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getCompetitions } from '$lib/server/competitions';

/** SvelteKit only redirects to other sites that are listed. */
const LIVE_ORIGINS = [
	'https://live.worldcubeassociation.org',
	'https://www.worldcubeassociation.org'
];

/**
 * /live, for QR codes and the home screen shortcut: straight to the live
 * results when one competition is on today, else today's competitions.
 */
export const load: PageServerLoad = async () => {
	const competitions = await getCompetitions(0);

	const [only] = competitions;
	if (competitions.length === 1 && only.liveUrl)
		redirect(302, only.liveUrl, { external: LIVE_ORIGINS });

	return { competitions };
};
