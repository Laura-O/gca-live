import type { Competition } from '$lib/types/competition';
import { API_CONFIG } from '$lib/config';
import { getDb } from '$lib/server/db';
import { wcaCompetitions, wcaImportLog } from '$lib/server/db/schema';
import { and, asc, desc, eq, gt, gte, lte, sql } from 'drizzle-orm';

export function toCompetition(
	row: typeof wcaCompetitions.$inferSelect
): Competition {
	const degrees = (microdegrees: number | null) =>
		microdegrees === null ? undefined : microdegrees / 1_000_000;

	return {
		id: row.id,
		name: row.name,
		date: { from: row.startDate ?? '', till: row.endDate ?? '' },
		city: row.city ?? undefined,
		venue: row.venue ?? undefined,
		venueAddress: row.venueAddress ?? undefined,
		latitude: degrees(row.latitudeMicrodegrees),
		longitude: degrees(row.longitudeMicrodegrees)
	};
}

/** Today and `days` later as YYYY-MM-DD, in German time: competitions are local events. */
export function dateWindow(
	days: number,
	now = new Date()
): { from: string; till: string } {
	const from = now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
	const till = new Date(`${from}T00:00:00Z`);
	till.setUTCDate(till.getUTCDate() + days);
	return { from, till: till.toISOString().slice(0, 10) };
}

/** Competitions running between today and `days` from now. */
export async function getCompetitions(days: number): Promise<Competition[]> {
	const { from, till } = dateWindow(days);

	const rows = await getDb()
		.select()
		.from(wcaCompetitions)
		.where(
			and(
				eq(wcaCompetitions.countryId, API_CONFIG.country),
				lte(wcaCompetitions.startDate, till),
				gte(wcaCompetitions.endDate, from)
			)
		)
		.orderBy(wcaCompetitions.startDate);

	return rows.map(toCompetition);
}

export async function getCompetitionById(
	id: string
): Promise<Competition | null> {
	const [row] = await getDb()
		.select()
		.from(wcaCompetitions)
		.where(eq(wcaCompetitions.id, id))
		.limit(1);

	return row ? toCompetition(row) : null;
}

/** The next competition that has not started yet, or null. */
export async function getNextCompetition(): Promise<Competition | null> {
	const { from } = dateWindow(0);
	const [row] = await getDb()
		.select()
		.from(wcaCompetitions)
		.where(
			and(
				eq(wcaCompetitions.countryId, API_CONFIG.country),
				gt(wcaCompetitions.startDate, from)
			)
		)
		.orderBy(asc(wcaCompetitions.startDate))
		.limit(1);

	return row ? toCompetition(row) : null;
}

/** A competition id as the WCA writes it ("venividivellmar2026" → "VeniVidiVellmar2026"), or null. */
export async function findCompetitionId(id: string): Promise<string | null> {
	const [row] = await getDb()
		.select({ id: wcaCompetitions.id })
		.from(wcaCompetitions)
		.where(sql`lower(${wcaCompetitions.id}) = ${id.toLowerCase()}`)
		.limit(1);

	return row?.id ?? null;
}

/** The date (YYYY-MM-DD) of the WCA export the data comes from, or null. */
export async function getDataDate(): Promise<string | null> {
	const [row] = await getDb()
		.select({ exportDate: wcaImportLog.exportDate })
		.from(wcaImportLog)
		.orderBy(desc(wcaImportLog.importedAt))
		.limit(1);

	const d = row?.exportDate; // YYYYMMDD
	return d ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}` : null;
}
