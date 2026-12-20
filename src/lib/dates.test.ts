import { describe, expect, it } from 'vitest';
import { berlinToday, countdown, dateTile } from './dates';

describe('dateTile', () => {
	it('leaves out the weekday: most competitions run over two days', () => {
		expect(dateTile('2026-12-19', '2026-12-20', 'de')).not.toHaveProperty(
			'weekday'
		);
	});

	it('shows one day', () => {
		expect(dateTile('2027-01-03', '2027-01-03', 'de')).toMatchObject({
			days: '3',
			month: 'Jan'
		});
	});

	it('shows a range within a month', () => {
		expect(dateTile('2026-12-19', '2026-12-20', 'de')).toMatchObject({
			days: '19–20',
			month: 'Dez'
		});
	});

	it('names both months for a range across months', () => {
		expect(dateTile('2027-01-31', '2027-02-01', 'en')).toMatchObject({
			days: '31–1',
			month: 'Jan/Feb'
		});
	});

	it('gives screen readers the full date', () => {
		expect(dateTile('2027-01-03', '2027-01-03', 'en').label).toBe(
			'Sunday, January 3, 2027'
		);
	});
});

describe('berlinToday', () => {
	it('uses German time, not UTC', () => {
		// 23:30 UTC on 31 Dec is already 1 Jan in Berlin
		expect(berlinToday(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
	});
});

describe('countdown', () => {
	const today = '2026-12-21';

	it('counts the days to an upcoming competition', () => {
		expect(countdown('2026-12-22', today, 'de')).toBe('morgen');
		expect(countdown('2026-12-23', today, 'de')).toBe('übermorgen');
		expect(countdown('2026-12-27', today, 'de')).toBe('in 6 Tagen');
		expect(countdown('2026-12-27', today, 'en')).toBe('in 6 days');
	});

	it('counts in weeks from two weeks on', () => {
		expect(countdown('2027-01-03', today, 'de')).toBe('in 13 Tagen');
		expect(countdown('2027-01-04', today, 'de')).toBe('in 2 Wochen');
		expect(countdown('2027-02-06', today, 'en')).toBe('in 7 weeks');
	});

	it('says nothing once a competition has started', () => {
		expect(countdown('2026-12-21', today, 'de')).toBeNull();
		expect(countdown('2026-12-19', today, 'de')).toBeNull();
	});
});
