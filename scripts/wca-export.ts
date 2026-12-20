/** A row of wca_competitions, as the import writes it. */
export interface CompetitionRow {
	id: string;
	name: string;
	city: string | null;
	countryId: string;
	venue: string | null;
	venueAddress: string | null;
	startDate: string;
	endDate: string;
	latitudeMicrodegrees: number | null;
	longitudeMicrodegrees: number | null;
	/** Not in the export: the import fills it in from the WCA API. */
	scoretakingSoftware: string | null;
}

/**
 * Parse the WCA export's competitions TSV, keeping the competitions of one
 * country that are not cancelled. Columns are found by header name, so a
 * reordered export still parses; a missing column throws.
 */
export function parseCompetitions(
	tsv: string,
	country: string
): CompetitionRow[] {
	const [header, ...lines] = tsv.split('\n');
	const headers = header.trim().split('\t');
	const col = (name: string) => {
		const index = headers.indexOf(name);
		if (index === -1)
			throw new Error(`Column "${name}" missing from WCA export`);
		return index;
	};
	const c = Object.fromEntries(
		[
			'id',
			'name',
			'city_name',
			'country_id',
			'venue',
			'venue_address',
			'cancelled',
			'year',
			'month',
			'day',
			'end_year',
			'end_month',
			'end_day',
			'latitude_microdegrees',
			'longitude_microdegrees'
		].map((name) => [name, col(name)])
	);

	const date = (y: string, m: string, d: string) =>
		`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
	const int = (value: string) => (value ? Number.parseInt(value, 10) : null);

	return lines
		.map((line) => line.replace(/\r$/, '').split('\t'))
		.filter(
			(cols) => cols[c.country_id] === country && cols[c.cancelled] !== '1'
		)
		.map((cols) => ({
			id: cols[c.id],
			name: cols[c.name],
			city: cols[c.city_name] || null,
			countryId: cols[c.country_id],
			venue: cols[c.venue] || null,
			venueAddress: cols[c.venue_address] || null,
			startDate: date(cols[c.year], cols[c.month], cols[c.day]),
			endDate: date(cols[c.end_year], cols[c.end_month], cols[c.end_day]),
			latitudeMicrodegrees: int(cols[c.latitude_microdegrees]),
			longitudeMicrodegrees: int(cols[c.longitude_microdegrees]),
			scoretakingSoftware: null
		}));
}
