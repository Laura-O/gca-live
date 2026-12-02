import { defineEnvVars } from '@sveltejs/kit/env';

/** Treat a missing or empty value as unset. */
const optional = (value: string | undefined) => value || undefined;

export const variables = defineEnvVars({
	DATABASE_URL: {
		description:
			'Neon Postgres connection string. Required by any route that reads the database.',
		schema: optional
	},
	CACHE_API_KEY: {
		description:
			'Bearer key for /api/cache. When unset, the endpoint rejects every request.',
		schema: optional
	}
});
