import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { API_CONFIG } from '$lib/config';
import { getCompetitions } from '$lib/server/competitions';

const { defaultDays, maxDays } = API_CONFIG;

export const load: PageServerLoad = async ({ url }) => {
	const days = Number(url.searchParams.get('days') ?? defaultDays);

	if (!Number.isInteger(days) || days < 1 || days > maxDays) {
		error(400, `Invalid "days" parameter. Must be between 1 and ${maxDays}.`);
	}

	return { competitions: await getCompetitions(days), days };
};
