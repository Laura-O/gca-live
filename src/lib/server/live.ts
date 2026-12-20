import { EXTERNAL_URLS } from '$lib/config';

/**
 * Competitions are moving from the old WCA Live site to WCA Live on the WCA
 * website. The website's (public, undocumented) live API answers 403 for a
 * competition that still uses the old site, so one request tells us where its
 * results are. Anything else, including a failed request, means the website:
 * that is where competitions are going.
 */
const CHECK_TIMEOUT_MS = 2000;
const CACHE_MS = 10 * 60 * 1000;
/** Germany has a few hundred competitions a year; this is plenty. */
const CACHE_SIZE = 500;

/** The only sites our redirects may send people to. */
export const LIVE_ORIGINS = [
	'https://www.worldcubeassociation.org',
	'https://live.worldcubeassociation.org'
];

const cache = new Map<string, { url: string; expires: number }>();

export function clearLiveCache() {
	cache.clear();
}

/** Where the live results of a competition are. */
export async function liveUrl(
	competitionId: string,
	fetchFn: typeof fetch = fetch
): Promise<string> {
	const key = competitionId.toLowerCase();
	const cached = cache.get(key);
	if (cached && cached.expires > Date.now()) return cached.url;
	if (cached) cache.delete(key);

	try {
		const response = await fetchFn(
			`https://www.worldcubeassociation.org/api/v1/competitions/${encodeURIComponent(competitionId)}/live/rounds`,
			{ signal: AbortSignal.timeout(CHECK_TIMEOUT_MS) }
		);
		if (response.status !== 200 && response.status !== 403) {
			return EXTERNAL_URLS.wcaLive(competitionId);
		}
		const url =
			response.status === 403
				? EXTERNAL_URLS.wcaLiveOld(competitionId)
				: EXTERNAL_URLS.wcaLive(competitionId);
		if (cache.size >= CACHE_SIZE) {
			// Maps keep insertion order: drop the oldest entry
			cache.delete(cache.keys().next().value!);
		}
		cache.set(key, { url, expires: Date.now() + CACHE_MS });
		return url;
	} catch {
		return EXTERNAL_URLS.wcaLive(competitionId);
	}
}
