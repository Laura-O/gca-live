import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getCompetitionById } from '$lib/server/competitions';

export const load: PageServerLoad = async ({ params }) => {
	const competition = await getCompetitionById(params.id);

	if (!competition) {
		error(404, `Competition ${params.id} not found`);
	}

	return { competition };
};
