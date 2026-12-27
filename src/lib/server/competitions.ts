import type { Competition } from '$lib/types/competition';
import { API_CONFIG } from '$lib/config';
import { getDb } from '$lib/server/db';
import { wcaCompetitions, wcaImportLog } from '$lib/server/db/schema';
import { asc, desc, eq } from 'drizzle-orm';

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

/**
 * The competitions table and the export date, loaded together and kept in
 * memory: the data changes once a day, and every query wakes the Neon
 * compute, which then stays up (and billed) for minutes.
 */
type Snapshot = {
	rows: (typeof wcaCompetitions.$inferSelect)[];
	exportDate: string | null;
};

/**
 * When the daily import has normally finished, as an hour in UTC: it starts at
 * 06:17 (.github/workflows/import-wca-export.yml) and takes a few minutes.
 */
export const IMPORT_DONE_UTC_HOUR = 7;
/** How soon to look again when today's import has not arrived yet. */
export const RETRY_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Until when data loaded at `now` stays good: up to the next import, or, when
 * today's import is late, an hour.
 */
export function cacheExpiry(exportDate: string | null, now: number): number {
	const day = new Date(now);
	const importDone = Date.UTC(
		day.getUTCFullYear(),
		day.getUTCMonth(),
		day.getUTCDate(),
		IMPORT_DONE_UTC_HOUR
	);
	if (now < importDone) return importDone;

	const today = day.toISOString().slice(0, 10).replaceAll('-', ''); // YYYYMMDD
	return exportDate === today ? importDone + DAY_MS : now + RETRY_MS;
}

/** How long a load may take before the next request starts another. */
export const LOAD_TIMEOUT_MS = 10_000;
/** How soon to try again when a reload failed and old data is served. */
export const STALE_RETRY_MS = 5 * 60 * 1000;

let current: { data: Snapshot; expires: number } | null = null;
let loading: Promise<Snapshot> | null = null;

async function loadSnapshot(): Promise<Snapshot> {
	const db = getDb();
	const [rows, [log]] = await Promise.all([
		db
			.select()
			.from(wcaCompetitions)
			.where(eq(wcaCompetitions.countryId, API_CONFIG.country))
			.orderBy(asc(wcaCompetitions.startDate)),
		// Only the footer needs the date: without it, the pages still work.
		db
			.select({ exportDate: wcaImportLog.exportDate })
			.from(wcaImportLog)
			.orderBy(desc(wcaImportLog.importedAt))
			.limit(1)
			.catch(() => [])
	]);
	return { rows, exportDate: log?.exportDate ?? null };
}

/** Rejects when `promise` takes longer than `ms`, so a stalled query cannot hold up every request. */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const timeout = new Promise<never>((_, reject) => {
		timer = setTimeout(
			() => reject(new Error(`Loading competitions took over ${ms} ms`)),
			ms
		);
	});
	return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/** One load at a time: requests during a load share it. */
function reload(now: number): Promise<Snapshot> {
	if (!loading) {
		const load: Promise<Snapshot> = withTimeout(loadSnapshot(), LOAD_TIMEOUT_MS)
			.then((data) => {
				current = { data, expires: cacheExpiry(data.exportDate, now) };
				return data;
			})
			.finally(() => {
				if (loading === load) loading = null;
			});
		loading = load;
	}
	return loading;
}

function snapshot(now = Date.now()): Promise<Snapshot> {
	if (current && now < current.expires) return Promise.resolve(current.data);
	if (!current) return reload(now);

	// The data is due for a reload; if that fails, the old data is better than
	// an error page.
	const stale = current;
	return reload(now).catch(() => {
		if (current === stale) stale.expires = now + STALE_RETRY_MS;
		return stale.data;
	});
}

/** Forgets the cached data; for tests. */
export function clearCache() {
	current = null;
	loading = null;
}

/** Competitions running between today and `days` from now. */
export async function getCompetitions(days: number): Promise<Competition[]> {
	const { from, till } = dateWindow(days);
	const { rows } = await snapshot();

	return rows
		.filter(
			(row) =>
				row.startDate !== null &&
				row.endDate !== null &&
				row.startDate <= till &&
				row.endDate >= from
		)
		.map(toCompetition);
}

export async function getCompetitionById(
	id: string
): Promise<Competition | null> {
	const { rows } = await snapshot();
	const row = rows.find((row) => row.id === id);
	return row ? toCompetition(row) : null;
}

/** The next competition that has not started yet, or null. */
export async function getNextCompetition(): Promise<Competition | null> {
	const { from } = dateWindow(0);
	const { rows } = await snapshot();
	// rows are sorted by start date
	const row = rows.find(
		(row) => row.startDate !== null && row.startDate > from
	);
	return row ? toCompetition(row) : null;
}

/** A competition id as the WCA writes it ("venividivellmar2026" → "VeniVidiVellmar2026"), or null. */
export async function findCompetitionId(id: string): Promise<string | null> {
	const { rows } = await snapshot();
	const lower = id.toLowerCase();
	return rows.find((row) => row.id.toLowerCase() === lower)?.id ?? null;
}

/** The date (YYYY-MM-DD) of the WCA export the data comes from, or null. */
export async function getDataDate(): Promise<string | null> {
	const d = (await snapshot()).exportDate; // YYYYMMDD
	return d ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}` : null;
}
