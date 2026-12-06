# QAZAQ HOCKEY TALENT (QHT)

Hockey talent discovery and scouting platform prototype. Next.js 14 (App Router), TypeScript, Tailwind CSS.
All players, clubs and numbers are **fictional demo data**.

## Run
```bash
npm install
npm run dev          # http://localhost:3000  (redirects to /ru)
```

## Structure
```
src/app/[lang]/        pages (home, players, players/[id], scouting, teams, statistics, about, signin)
src/components/        PlayerCard, AttributeBars, PlayersExplorer, ScoutingCenter, RatingChart, ...
src/i18n/              config, dictionaries (EN fallback), locales/{ru,kk,en,zh}.ts, provider
src/lib/rating.ts      OVR (position weights), data confidence. Missing data is skipped, never zero.
src/lib/repository/    Repository interface + Local (demo) and Prisma (PostgreSQL) implementations
src/data/demo/         fictional organizations and players
prisma/                schema.prisma + seed.ts
```

## i18n
- Language lives in the URL (`/ru/...`, `/kk/...`, `/en/...`, `/zh/...`) and a `NEXT_LOCALE` cookie. Default: `ru`.
- Add a language: create `locales/xx.ts`, register it in `config.ts` and `dictionaries.ts`.
- Missing keys fall back to English. Names of players and organizations come from data and are never translated.

## PostgreSQL
```bash
cp .env.example .env     # set DATA_SOURCE=postgres
npm run db:up            # docker compose: PostgreSQL 16
npm run db:push          # create tables
npm run db:seed          # load demo data
```
Pages only talk to `repo` (`src/lib/repository`). Switching the data source does not change any page.
The DB stores raw inputs; OVR and confidence are computed in `src/lib/rating.ts`.

## Next steps
Real auth, player registration forms, server-side filtering (`searchParams` + Prisma `where`), video analysis, API routes for mobile/partners.
