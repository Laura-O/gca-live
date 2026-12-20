# GCA Live

Upcoming Rubik's Cube competitions in Germany, with links to WCA Live, groups, schedule and information. Built by the German Cube Association (GCA): <https://live.germancubeassociation.de>

## How it works

```
GitHub Actions (daily 06:17 UTC) → WCA results export → Neon Postgres → SvelteKit on Vercel
```

- `scripts/import-wca-export.ts` downloads the [WCA results export](https://www.worldcubeassociation.org/export/results) and replaces the `wca_competitions` table with all competitions in Germany that are not cancelled (past ones too, so their pages keep working). The workflow `.github/workflows/import-wca-export.yml` runs it daily; _Run workflow_ with _force_ re-imports.
- The export does not say which WCA Live a competition uses (the old one at live.worldcubeassociation.org or the one built into the WCA website), so the import also reads `scoretaking_software` from the [WCA API](https://www.worldcubeassociation.org/api/v0/competitions) for competitions since 2026. Each card then shows one WCA Live button: see `liveResultsUrl` in `src/lib/config.ts`.
- The app reads that table on every request (no cache) and shows the export date in the footer.
- Competitions on today come first ("Live now"). `/live` opens WCA Live directly when one competition is on today, and otherwise lists today's: meant for QR codes at the venue and the home-screen shortcut.
- German and English, light and dark theme; both choices are saved in cookies.

## Development

Requires Node.js 22 (`nvm use` reads `.nvmrc`).

```bash
npm install
cp .env.example .env   # then fill in DATABASE_URL
npm run dev            # http://localhost:5173
```

| Script                              |                                                                         |
| ----------------------------------- | ----------------------------------------------------------------------- |
| `npm run check`                     | Type checking                                                           |
| `npm run lint`                      | ESLint                                                                  |
| `npm test`                          | Vitest                                                                  |
| `npm run build` / `npm run preview` | Production build                                                        |
| `npm run db:push`                   | Create or update the database tables from `src/lib/server/db/schema.ts` |
| `npm run import:wca`                | Run the import locally (`-- --force` to re-import)                      |

## Project structure

```
src/
├── env.ts                  # Environment variables (DATABASE_URL)
├── hooks.server.ts         # Language and theme in <html>
├── lib/
│   ├── components/         # Svelte components
│   ├── server/             # Database access (Drizzle)
│   ├── translations/       # de / en messages
│   ├── translations.ts     # i18n: one instance per request
│   └── config.ts           # URLs, themes, locales, SEO
└── routes/                 # Home page, competition page, error page
scripts/                    # WCA import and its parser
```

## Configuration

- `DATABASE_URL`: Neon Postgres connection string, for the app (Vercel) and the import (GitHub secret).
- Everything else lives in `src/lib/config.ts`.

## Links

- [German Cube Association](https://www.germancubeassociation.de/)
- [Instagram](https://www.instagram.com/germancubeassociation/)
- [Discord](https://discord.gg/wvSPg8k9)
- [World Cube Association](https://www.worldcubeassociation.org/)
