# Stredan production deploy

| | |
|--|--|
| Site | https://www.stredan.sk |
| Host | `alldevs-hetzner` (`49.13.94.193`) |
| Dir | `/root/stredan` |
| Image | `ghcr.io/dadoedo/stredan` |
| GH Environment | `stredan-production` |

MCP platform (`mcp.stredan.sk`) deploys separately via `.github/workflows/deploy-agent-mcp.yml` to **stredan-hetzner** — different host, different environment.

## CI/CD

Push to `main` (app paths) → build/push GHCR → SSH deploy compose in `deploy/docker-compose.prod.yml`.

Path filters keep app and `services/agent-mcp` deploys independent. Manual: Actions → **Deploy stredan** → Run workflow.

### Environment secrets

| Secret | Purpose |
|--------|---------|
| `PRODUCTION_HOST` | `49.13.94.193` |
| `PRODUCTION_USER` | `root` |
| `PRODUCTION_SSH_KEY` | Deploy private key (`stredan_production_deploy`) |
| `POSTGRES_PASSWORD` | Must match live DB role (first-boot `.env` only) |
| `ADMIN_PASSWORD` | Admin panel password (first-boot `.env` only) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key, baked into the client bundle at image build |
| `NEXT_PUBLIC_GA4_ID` | GA4 measurement ID (`G-643S042Q9L`), baked into the client bundle at image build |
| `NEXT_PUBLIC_GOOGLE_ADS_ID` | Optional Google Ads ID (`AW-…`), baked in at image build |
| `NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL` | Optional Ads conversion label for a successful lead |
| `TURNSTILE_SECRET_KEY` | Turnstile secret for `POST /api/lead` |
| `RESEND_API_KEY` | Sends the internal notice to `david@stredan.sk` after a form submit |

### Environment variables

| Variable | Default |
|----------|---------|
| `REMOTE_DIR` | `/root/stredan` |
| `COMPOSE_FILE` | `deploy/docker-compose.prod.yml` |
| `APP_URL` | `https://www.stredan.sk` |
| `IMAGE_TAG` | `prod` |

`.env` on the server is created once from secrets and **not** overwritten. Edit `/root/stredan/.env` to rotate (and GitHub secrets if you re-bootstrap).

## Local emergency deploy

```bash
./deploy.sh
```

Builds locally, loads on the server, uses the same prod compose file.

## Expanding later

- **cursor-profile.stredan.sk** — public API + demo for [`react-cursor-calendar`](https://www.npmjs.com/package/react-cursor-calendar). Merge `deploy/cursor-profile.caddy` into `/root/caddy/Caddyfile`. Same `stredan-app` container; Next.js rewrites the host.
- **DB / Prisma migrations** — inbound website leads live in `InboundLead`. Deploy copies `prisma/migrations/20261220190000_inbound_lead/migration.sql` and `prisma/migrations/20261220210000_inbound_lead_attribution/migration.sql`, then applies them with `psql` in `stredan-db`. The production image still does not run Prisma Migrate on boot.
- **Extra services** — add compose services under `deploy/` and keep path filters on the workflow honest.
