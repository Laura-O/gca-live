import { describe, expect, it } from 'vitest';
import { berlinToday, dateTile, monthHeading } from './dates';

describe('dateTile', () => {
	it('shows one day', () => {
		expect(dateTile('2027-01-03', '2027-01-03', 'de')).toMatchObject({
			weekday: 'So',
			days: '3',
			month: 'Jan'
		});
	});

	it('shows a range within a month', () => {
		expect(dateTile('2026-12-19', '2026-12-20', 'de')).toMatchObject({
			weekday: 'Sa',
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

describe('monthHeading', () => {
	it('names the month and year', () => {
		expect(monthHeading('2026-12-19', 'de')).toBe('Dezember 2026');
	});
});
