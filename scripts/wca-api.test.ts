import { describe, expect, it, vi } from 'vitest';
import { fetchScoretaking } from './wca-api';

const page = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), { status });

describe('fetchScoretaking', () => {
	it('maps ids to their software, skipping missing values', async () => {
		const fetchPage = vi.fn(async () =>
			page([
				{ id: 'A2026', scoretaking_software: 'wca_live' },
				{ id: 'B2026', scoretaking_software: 'internal' },
				{ id: 'C2026', scoretaking_software: null }
			])
		);
		const result = await fetchScoretaking('DE', '2026-01-01', fetchPage);
		expect([...result]).toEqual([
			['A2026', 'wca_live'],
			['B2026', 'internal']
		]);
		expect(fetchPage).toHaveBeenCalledWith(
			'https://www.worldcubeassociation.org/api/v0/competitions?country_iso2=DE&start=2026-01-01&per_page=100&page=1'
		);
	});

	it('reads every page', async () => {
		const full = Array.from({ length: 100 }, (_, i) => ({
			id: `X${i}`,
			scoretaking_software: 'internal'
		}));
		const fetchPage = vi
			.fn()
			.mockResolvedValueOnce(page(full))
			.mockResolvedValueOnce(
				page([{ id: 'Y', scoretaking_software: 'external' }])
			);
		const result = await fetchScoretaking('DE', '2026-01-01', fetchPage);
		expect(result.size).toBe(101);
		expect(fetchPage).toHaveBeenCalledTimes(2);
	});

	it('throws when the API fails', async () => {
		const fetchPage = vi.fn(async () => page({}, 503));
		await expect(
			fetchScoretaking('DE', '2026-01-01', fetchPage)
		).rejects.toThrow('503');
	});
});
