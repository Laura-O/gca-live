/**
 * Daily import of the WCA results export: replaces wca_competitions with all
 * competitions in Germany that are not cancelled, past ones included, and
 * adds from the WCA API which WCA Live each one uses. Run by
 * .github/workflows/import-wca-export.yml; tables come from
 * src/lib/server/db/schema.ts (`npm run db:push`).
 */
import { neon } from '@neondatabase/serverless';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { API_CONFIG } from '../src/lib/config';
import { fetchScoretaking } from './wca-api';
import { parseCompetitions } from './wca-export';

const EXPORT_URL = 'https://www.worldcubeassociation.org/export/results/v2/tsv';

const log = (message: string) =>
	// eslint-disable-next-line no-console -- a CLI script logs to stdout
	console.log(`[${new Date().toISOString()}] ${message}`);

async function main() {
	const { DATABASE_URL } = process.env;
	if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');
	const sql = neon(DATABASE_URL);
	const force = process.argv.includes('--force');

	// The permalink redirects to a file named after the export date.
	const zipUrl = (await fetch(EXPORT_URL, { method: 'HEAD' })).url;
	const exportDate = zipUrl.match(/(\d{8})T/)?.[1];
	if (!exportDate) throw new Error(`No export date in ${zipUrl}`);

	const [done] =
		await sql`SELECT 1 FROM wca_import_log WHERE export_date = ${exportDate}`;
	if (done && !force) {
		log(`Export ${exportDate} already imported (use --force to re-import)`);
		return;
	}

	const dir = mkdtempSync(join(tmpdir(), 'wca-export-'));
	try {
		log(`Downloading ${zipUrl}`);
		const zip = join(dir, 'export.zip');
		execFileSync('curl', ['-fsSL', '-o', zip, zipUrl]);
		execFileSync('unzip', ['-q', zip, '*competitions.tsv', '-d', dir]);
		const tsv = readdirSync(dir).find((file) =>
			file.endsWith('competitions.tsv')
		);
		if (!tsv) throw new Error('No competitions TSV in the export');

		const rows = parseCompetitions(
			readFileSync(join(dir, tsv), 'utf-8'),
			API_CONFIG.country
		);
		// An empty result means the export changed shape: keep the old data.
		if (rows.length === 0)
			throw new Error(`No competitions in ${API_CONFIG.country}`);

		// Which WCA Live each competition uses is only in the WCA API.
		const software = await fetchScoretaking(
			API_CONFIG.countryIso2,
			API_CONFIG.scoretakingSince
		);
		for (const row of rows)
			row.scoretakingSoftware = software.get(row.id) ?? null;
		log(`Scoretaking software known for ${software.size} competitions`);

		// CompetitionRow's fields are in the column order of the INSERT below.
		const columns = Object.keys(rows[0]).length;
		const placeholders = rows
			.map(
				(_, r) =>
					`(${Array.from({ length: columns }, (_, c) => `$${r * columns + c + 1}`)})`
			)
			.join(', ');

		await sql.transaction((tx) => [
			tx`DELETE FROM wca_competitions`,
			tx.query(
				`INSERT INTO wca_competitions (id, name, city, country_id, venue, venue_address,
				 start_date, end_date, latitude_microdegrees, longitude_microdegrees,
				 scoretaking_software)
				 VALUES ${placeholders}`,
				rows.flatMap(Object.values)
			),
			tx`INSERT INTO wca_import_log (export_date, competitions_count)
			   VALUES (${exportDate}, ${rows.length})`
		]);
		log(`Imported ${rows.length} competitions from export ${exportDate}`);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

main().catch((error) => {
	console.error('Import failed:', error);
	process.exit(1);
});
