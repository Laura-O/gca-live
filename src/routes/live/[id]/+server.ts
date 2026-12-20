import { error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { findCompetitionId } from '$lib/server/competitions';
import { LIVE_ORIGINS, liveUrl } from '$lib/server/live';

/** WCA competition ids are letters and digits, at most 50 of them. */
const COMPETITION_ID = /^[A-Za-z0-9]{1,50}$/;

/**
 * A short link to a competition's live results, for posters and QR codes:
 * …/live/VeniVidiVellmar2026. It always points to the right WCA Live site,
 * also when a competition moves from the old one, and works before the
 * competition is in our data.
 */
export const GET: RequestHandler = async ({ params }) => {
	if (!COMPETITION_ID.test(params.id)) error(404, 'Not a competition');

	const id =
		(await findCompetitionId(params.id).catch(() => null)) ?? params.id;
	redirect(307, await liveUrl(id), { external: LIVE_ORIGINS });
};
