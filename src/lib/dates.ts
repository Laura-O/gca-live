/** Today as YYYY-MM-DD in German time, where the competitions happen. */
export const berlinToday = (now = new Date()) =>
	now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });

const utc = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);

/** Parts of a competition's dates for the date tile: "Sa", "19.–20.", "Dez". */
export function dateTile(
	from: string,
	till: string,
	locale: string | undefined
) {
	const start = utc(from);
	const end = utc(till || from);
	const fmt = (options: Intl.DateTimeFormatOptions, date: Date) =>
		date.toLocaleDateString(locale, { ...options, timeZone: 'UTC' });
	const sameDay = from === till || !till;
	const sameMonth = start.getUTCMonth() === end.getUTCMonth();
	const day = (date: Date) => String(date.getUTCDate());
	return {
		weekday: fmt({ weekday: 'short' }, start).replace('.', ''),
		days: sameDay ? day(start) : `${day(start)}–${day(end)}`,
		month: sameMonth
			? fmt({ month: 'short' }, start).replace('.', '')
			: `${fmt({ month: 'short' }, start).replace('.', '')}/${fmt({ month: 'short' }, end).replace('.', '')}`,
		/** Full date range for screen readers, e.g. "19. bis 20. Dezember 2026" */
		label: sameDay
			? fmt({ dateStyle: 'full' }, start)
			: new Intl.DateTimeFormat(locale, {
					dateStyle: 'long',
					timeZone: 'UTC'
				}).formatRange(start, end)
	};
}

/**
 * How long until a competition starts: "morgen", "in 6 Tagen", "in 3 Wochen".
 * Null once it has started.
 */
export function countdown(
	from: string,
	today: string,
	locale: string | undefined
): string | null {
	const days = Math.round((utc(from).getTime() - utc(today).getTime()) / 864e5);
	if (days <= 0) return null;
	const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
	return days < 14
		? format.format(days, 'day')
		: format.format(Math.round(days / 7), 'week');
}
