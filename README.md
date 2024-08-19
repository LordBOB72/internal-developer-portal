# internal-developer-portal

Self-hosted internal developer portal. Single pane of glass for your engineering org — service registry, interactive API docs, SLO tracking, dependency graph, team directory, and runbooks.

## What it does

Engineers register services with owner, repo, language, and deployment target. Each service page shows live SLO burn rates, an interactive D3 dependency graph, rendered OpenAPI docs, markdown runbooks, and a per-service onboarding checklist. Global search across services, teams, APIs, and runbooks from the header. Admin view surfaces unowned services and stale entries.

Auth is via GitHub OAuth out of the box. Swap in Okta, Azure AD, or any OIDC provider by editing `app/api/auth/[...nextauth]/route.ts` — there are no local user accounts.

## Stack

- **Framework**: Next.js 14 App Router (server components throughout)
- **ORM**: Prisma + PostgreSQL
- **Auth**: NextAuth.js (GitHub OAuth / OIDC)
- **UI**: Tailwind CSS, D3 (dependency graph), swagger-ui-react (API docs), react-markdown (runbooks)

## Running locally

```bash
cp .env.example .env
# fill in DATABASE_URL and GitHub OAuth creds

npm install
npm run db:push    # creates tables
npm run db:seed    # adds sample data
npm run dev
```

App at http://localhost:3000.

## Docker

```bash
docker-compose up --build
```

Runs migrations and seed on first boot, then starts the app.

## Auth setup

For GitHub OAuth: create an OAuth app at https://github.com/settings/developers. Callback URL: `http://localhost:3000/api/auth/callback/github`.

For production SSO (Okta, Azure AD, LDAP): edit `app/api/auth/[...nextauth]/route.ts`. NextAuth supports 40+ providers — swap `GithubProvider` for whatever your org uses.

## Key routes

| Route | Description |
|---|---|
| `/services` | Service registry with tier/team/status filters |
| `/services/[slug]` | Service detail — SLOs, deps, API docs, runbooks, checklist |
| `/teams` | Team directory |
| `/teams/[slug]` | Team detail — members and owned services |
| `/admin` | Ownership gaps, stale services |

## Database

```bash
npm run db:studio   # opens Prisma Studio at localhost:5555
```

## Adding services via API

```bash
curl -X POST http://localhost:3000/api/services \
  -H 'Content-Type: application/json' \
  -d '{"name":"my-service","slug":"my-service","teamId":"<team-id>","language":"Python","tier":2}'
```
