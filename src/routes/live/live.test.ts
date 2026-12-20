import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Competition } from '$lib/types/competition';

vi.mock('$lib/server/competitions', () => ({
	getCompetitions: vi.fn(),
	getNextCompetition: vi.fn(),
	findCompetitionId: vi.fn()
}));
vi.mock('$lib/server/live', async (original) => ({
	...(await original<typeof import('$lib/server/live')>()),
	liveUrl: vi.fn(async (id: string) => `${RESULTS}${id}`)
}));
const RESULTS = 'https://live.worldcubeassociation.org/link/competitions/';

const competitions = await import('$lib/server/competitions');
const { load } = await import('./+page.server');
const { GET } = await import('./[id]/+server');

const comp = (id: string): Competition => ({
	id,
	name: id,
	date: { from: '2026-12-27', till: '2026-12-28' }
});

/** Runs a load/handler and returns where it redirects to, or its result. */
async function outcome(run: () => unknown) {
	try {
		return { result: await run() };
	} catch (thrown) {
		const t = thrown as { status: number; location?: string };
		return { status: t.status, location: t.location };
	}
}

describe('/live', () => {
	beforeEach(() => vi.clearAllMocks());

	it('goes straight to the results when one competition is on', async () => {
		vi.mocked(competitions.getCompetitions).mockResolvedValue([comp('A2026')]);
		expect(await outcome(() => load({} as never))).toEqual({
			status: 307,
			location: `${RESULTS}A2026`
		});
	});

	it('lists the competitions when several are on', async () => {
		const today = [comp('A2026'), comp('B2026')];
		vi.mocked(competitions.getCompetitions).mockResolvedValue(today);
		expect(await outcome(() => load({} as never))).toEqual({
			result: { competitions: today, next: null }
		});
		expect(competitions.getNextCompetition).not.toHaveBeenCalled();
	});

	it('shows the next competition when none is on', async () => {
		vi.mocked(competitions.getCompetitions).mockResolvedValue([]);
		vi.mocked(competitions.getNextCompetition).mockResolvedValue(comp('C2027'));
		expect(await outcome(() => load({} as never))).toEqual({
			result: { competitions: [], next: comp('C2027') }
		});
	});
});

describe('/live/<id>', () => {
	beforeEach(() => vi.clearAllMocks());
	const get = (id: string) => outcome(() => GET({ params: { id } } as never));

	it('sends people to the results, with the id as the WCA writes it', async () => {
		vi.mocked(competitions.findCompetitionId).mockResolvedValue(
			'VeniVidiVellmar2026'
		);
		expect(await get('venividivellmar2026')).toEqual({
			status: 307,
			location: `${RESULTS}VeniVidiVellmar2026`
		});
	});

	it('still works for a competition not imported yet', async () => {
		vi.mocked(competitions.findCompetitionId).mockResolvedValue(null);
		expect(await get('Brandnew2027')).toMatchObject({
			location:
				'https://www.worldcubeassociation.org/competitions/Brandnew2027/live'
		});
	});

	it('still works when the database is down', async () => {
		vi.mocked(competitions.findCompetitionId).mockRejectedValue(
			new Error('down')
		);
		expect(await get('Brandnew2027')).toMatchObject({
			location:
				'https://www.worldcubeassociation.org/competitions/Brandnew2027/live'
		});
	});

	it('does not ask the WCA about competitions we do not know', async () => {
		const live = await import('$lib/server/live');
		vi.mocked(competitions.findCompetitionId).mockResolvedValue(null);
		await get('MadeUp123');
		expect(live.liveUrl).not.toHaveBeenCalled();
	});

	it('refuses something that is not a competition id', async () => {
		expect(await get('../admin')).toMatchObject({ status: 404 });
		expect(await get('x'.repeat(60))).toMatchObject({ status: 404 });
	});
});
