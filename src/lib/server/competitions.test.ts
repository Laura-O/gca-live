import { describe, expect, it, vi } from 'vitest';

vi.mock('$lib/server/db', () => ({ getDb: vi.fn() }));
const { dateWindow, toCompetition } = await import('./competitions');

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
		longitudeMicrodegrees: 0,
		scoretakingSoftware: 'internal'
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
			longitude: 0,
			liveUrl: 'https://www.worldcubeassociation.org/competitions/X2026/live'
		});
	});

	it('has no live link when results are kept in another program', () => {
		expect(
			toCompetition({ ...row, scoretakingSoftware: 'external' }).liveUrl
		).toBeUndefined();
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
