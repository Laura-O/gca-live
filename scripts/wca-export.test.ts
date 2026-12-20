import { describe, expect, it } from 'vitest';
import { parseCompetitions } from './wca-export';

// Header of the real export (WCA_export_v2, December 2026)
const HEADER = [
	'id',
	'name',
	'information',
	'external_website',
	'venue',
	'city_name',
	'country_id',
	'venue_address',
	'venue_details',
	'cell_name',
	'cancelled',
	'event_specs',
	'delegates',
	'organizers',
	'year',
	'month',
	'day',
	'end_year',
	'end_month',
	'end_day',
	'latitude_microdegrees',
	'longitude_microdegrees'
];

const tsv = (...rows: Record<string, string>[]) =>
	[
		HEADER.join('\t'),
		...rows.map((r) => HEADER.map((h) => r[h] ?? '').join('\t'))
	].join('\n');

const base = {
	id: 'FranconiaChristmas2026',
	name: 'Franconia Christmas 2026',
	city_name: 'Nürnberg',
	country_id: 'Germany',
	venue: 'Bürgersaal',
	venue_address: 'Kirchgasse 6',
	cancelled: '0',
	year: '2026',
	month: '12',
	day: '5',
	end_year: '2027',
	end_month: '1',
	end_day: '2',
	latitude_microdegrees: '49492614',
	longitude_microdegrees: '11242729'
};

describe('parseCompetitions', () => {
	it('maps a row and zero-pads dates', () => {
		expect(parseCompetitions(tsv(base), 'Germany')).toEqual([
			{
				id: 'FranconiaChristmas2026',
				name: 'Franconia Christmas 2026',
				city: 'Nürnberg',
				countryId: 'Germany',
				venue: 'Bürgersaal',
				venueAddress: 'Kirchgasse 6',
				startDate: '2026-12-05',
				endDate: '2027-01-02',
				latitudeMicrodegrees: 49492614,
				longitudeMicrodegrees: 11242729,
				scoretakingSoftware: null
			}
		]);
	});

	it('keeps only the country and drops cancelled competitions', () => {
		const rows = parseCompetitions(
			tsv(
				base,
				{ ...base, id: 'Cancelled2026', cancelled: '1' },
				{ ...base, id: 'Vienna2026', country_id: 'Austria' }
			),
			'Germany'
		);
		expect(rows.map((r) => r.id)).toEqual(['FranconiaChristmas2026']);
	});

	it('turns empty optional fields into null', () => {
		const [row] = parseCompetitions(
			tsv({
				...base,
				venue: '',
				city_name: '',
				latitude_microdegrees: '',
				longitude_microdegrees: ''
			}),
			'Germany'
		);
		expect(row).toMatchObject({
			venue: null,
			city: null,
			latitudeMicrodegrees: null,
			longitudeMicrodegrees: null
		});
	});

	it('handles CRLF line endings and a trailing newline', () => {
		expect(
			parseCompetitions(tsv(base).replaceAll('\n', '\r\n') + '\r\n', 'Germany')
		).toHaveLength(1);
	});

	it('finds columns by name, whatever their order', () => {
		const reordered = [...HEADER].reverse();
		const text = [
			reordered.join('\t'),
			reordered.map((h) => (base as Record<string, string>)[h] ?? '').join('\t')
		].join('\n');
		expect(parseCompetitions(text, 'Germany')[0].id).toBe(
			'FranconiaChristmas2026'
		);
	});

	it('throws when a column is missing', () => {
		const text = HEADER.filter((h) => h !== 'cancelled').join('\t');
		expect(() => parseCompetitions(text, 'Germany')).toThrow(
			'Column "cancelled" missing'
		);
	});
});
