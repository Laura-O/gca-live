import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$lib/server/db', () => ({ getDb: vi.fn() }));
const { getDb } = await import('$lib/server/db');
const {
	cacheExpiry,
	LOAD_TIMEOUT_MS,
	STALE_RETRY_MS,
	clearCache,
	dateWindow,
	findCompetitionId,
	getCompetitionById,
	getCompetitions,
	getDataDate,
	getNextCompetition,
	toCompetition
} = await import('./competitions');

describe('dateWindow', () => {
	it('starts today in German time', () => {
		// 23:30 UTC on 6 Dec is already 7 Dec in Berlin
		expect(dateWindow(7, new Date('2026-12-06T23:30:00Z'))).toEqual({
			from: '2026-12-07',
			till: '2026-12-14'
		});
	});

	it('crosses month and year boundaries', () => {
		expect(dateWindow(30, new Date('2026-12-15T12:00:00Z'))).toEqual({
			from: '2026-12-15',
			till: '2027-01-14'
		});
	});
});

describe('toCompetition', () => {
	const row = {
		id: 'X2026',
		name: 'X 2026',
		city: null,
		countryId: 'Germany',
		venue: 'Hall',
		venueAddress: null,
		startDate: '2026-12-12',
		endDate: '2026-12-13',
		latitudeMicrodegrees: 49492614,
		longitudeMicrodegrees: 0
	};

	it('maps a database row', () => {
		expect(toCompetition(row)).toEqual({
			id: 'X2026',
			name: 'X 2026',
			date: { from: '2026-12-12', till: '2026-12-13' },
			city: undefined,
			venue: 'Hall',
			venueAddress: undefined,
			latitude: 49.492614,
			longitude: 0
		});
	});

	it('leaves missing coordinates undefined', () => {
		const c = toCompetition({
			...row,
			latitudeMicrodegrees: null,
			longitudeMicrodegrees: null
		});
		expect(c.latitude).toBeUndefined();
		expect(c.longitude).toBeUndefined();
	});
});

describe('cached queries', () => {
	const competition = (id: string, startDate: string, endDate: string) => ({
		id,
		name: id,
		city: null,
		countryId: 'Germany',
		venue: null,
		venueAddress: null,
		startDate,
		endDate,
		latitudeMicrodegrees: null,
		longitudeMicrodegrees: null
	});
	const rows = [
		competition('Past2026', '2026-12-01', '2026-12-02'),
		competition('Running2026', '2026-12-20', '2026-12-21'),
		competition('Soon2026', '2026-12-26', '2026-12-27'),
		competition('Later2027', '2027-03-01', '2027-03-01')
	];

	/** A stand-in for drizzle: the competitions query ends in orderBy, the import log query in limit. */
	let loads = 0;
	let fail = false;
	let failLog = false;
	let stall = false;
	function fakeDb() {
		const chain = (result: () => unknown) => {
			const query: Record<string, unknown> = {};
			for (const method of ['select', 'from', 'where', 'orderBy'])
				query[method] = () => query;
			query.limit = () =>
				failLog
					? Promise.reject(new Error('no import log'))
					: Promise.resolve([{ exportDate: '20261221' }]);
			query.then = (
				resolve: (v: unknown) => void,
				reject: (e: unknown) => void
			) => Promise.resolve().then(result).then(resolve, reject);
			return query;
		};
		return {
			select: () =>
				chain(() => {
					loads++;
					if (stall) return new Promise<never>(() => {});
					if (fail) throw new Error('database down');
					return rows;
				})
		};
	}

	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2026-12-21T12:00:00Z'));
		vi.mocked(getDb).mockImplementation(fakeDb as never);
		loads = 0;
		fail = false;
		failLog = false;
		stall = false;
		clearCache();
	});
	afterEach(() => vi.useRealTimers());

	it('filters the cached rows', async () => {
		expect((await getCompetitions(7)).map((c) => c.id)).toEqual([
			'Running2026',
			'Soon2026'
		]);
		expect((await getNextCompetition())?.id).toBe('Soon2026');
		expect((await getCompetitionById('Later2027'))?.id).toBe('Later2027');
		expect(await getCompetitionById('Nope2026')).toBeNull();
		expect(await findCompetitionId('running2026')).toBe('Running2026');
		expect(await getDataDate()).toBe('2026-12-21');
	});

	it('loads from the database once until the next import', async () => {
		// 12:00 UTC on 21 Dec, and the data is from the 21 Dec export
		await Promise.all([getCompetitions(7), getDataDate()]);
		await getNextCompetition();
		vi.setSystemTime(new Date('2026-12-22T06:59:00Z'));
		await getCompetitions(7);
		expect(loads).toBe(1);

		vi.setSystemTime(new Date('2026-12-22T07:00:00Z'));
		await getCompetitions(7);
		expect(loads).toBe(2);
	});

	it('tries again after a failed load', async () => {
		fail = true;
		await expect(getCompetitions(7)).rejects.toThrow('database down');
		fail = false;
		expect(await getCompetitions(7)).toHaveLength(2);
		expect(loads).toBe(2);
	});

	it('keeps the pages working when the export date fails', async () => {
		failLog = true;
		expect(await getCompetitions(7)).toHaveLength(2);
		expect(await getDataDate()).toBeNull();
	});

	it('gives up on a stalled load', async () => {
		stall = true;
		const stalled = expect(getCompetitions(7)).rejects.toThrow('took over');
		await vi.advanceTimersByTimeAsync(LOAD_TIMEOUT_MS);
		await stalled;

		stall = false;
		expect(await getCompetitions(7)).toHaveLength(2);
		expect(loads).toBe(2);
	});

	it('serves the old data when a reload fails', async () => {
		await getCompetitions(7);
		vi.setSystemTime(new Date('2026-12-22T07:00:00Z'));
		fail = true;
		expect(await getCompetitionById('Later2027')).not.toBeNull();
		expect(loads).toBe(2);

		// no new attempt for a while, then one
		vi.setSystemTime(new Date('2026-12-22T07:04:59Z'));
		await getCompetitions(7);
		expect(loads).toBe(2);
		vi.setSystemTime(Date.parse('2026-12-22T07:00:00Z') + STALE_RETRY_MS);
		fail = false;
		await getCompetitions(7);
		expect(loads).toBe(3);
	});
});

describe('cacheExpiry', () => {
	const at = (iso: string) => new Date(iso).getTime();

	it('keeps data loaded before the import until it is done', () => {
		expect(cacheExpiry('20261220', at('2026-12-21T03:00:00Z'))).toBe(
			at('2026-12-21T07:00:00Z')
		);
	});

	it("keeps today's data until tomorrow's import", () => {
		expect(cacheExpiry('20261221', at('2026-12-21T07:05:00Z'))).toBe(
			at('2026-12-22T07:00:00Z')
		);
	});

	it('looks again in an hour when the import is late', () => {
		expect(cacheExpiry('20261220', at('2026-12-21T07:05:00Z'))).toBe(
			at('2026-12-21T08:05:00Z')
		);
		expect(cacheExpiry(null, at('2026-12-21T07:05:00Z'))).toBe(
			at('2026-12-21T08:05:00Z')
		);
	});
});
