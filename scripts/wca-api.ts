/** Which program a competition's live results run on, from the WCA API. */
export type ScoretakingSoftware = 'wca_live' | 'internal' | 'external';

const API_URL = 'https://www.worldcubeassociation.org/api/v0/competitions';
const PER_PAGE = 100;

/**
 * The scoretaking software of every competition in a country that starts on
 * or after `since` (YYYY-MM-DD), by competition id. The results export does
 * not carry it, so the import asks the API. Throws if a page fails, so the
 * import keeps the old data rather than guessing links.
 */
export async function fetchScoretaking(
	countryIso2: string,
	since: string,
	fetchPage: typeof fetch = fetch
): Promise<Map<string, string>> {
	const result = new Map<string, string>();
	for (let page = 1; ; page++) {
		const url = `${API_URL}?country_iso2=${countryIso2}&start=${since}&per_page=${PER_PAGE}&page=${page}`;
		const response = await fetchPage(url);
		if (!response.ok)
			throw new Error(`WCA API answered ${response.status} for ${url}`);
		const competitions: { id: string; scoretaking_software?: string | null }[] =
			await response.json();
		for (const { id, scoretaking_software } of competitions)
			if (scoretaking_software) result.set(id, scoretaking_software);
		if (competitions.length < PER_PAGE) return result;
	}
}
