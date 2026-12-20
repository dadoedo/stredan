#!/usr/bin/env bash
# Emergency / manual deploy. Prefer GitHub Actions on main (Deploy stredan).
set -euo pipefail

IMAGE_NAME="${STREDAN_IMAGE:-ghcr.io/dadoedo/stredan}"
IMAGE_TAG="${IMAGE_TAG:-prod}"
IMAGE_FILE="stredan-app.tar.gz"
REMOTE_HOST="${REMOTE_HOST:-alldevs-hetzner}"
REMOTE_DIR="${REMOTE_DIR:-/root/stredan}"
COMPOSE_FILE="deploy/docker-compose.prod.yml"

if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

echo "==> Building Docker image ${IMAGE_NAME}:${IMAGE_TAG}..."
docker build \
  --build-arg "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=${NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN:-}" \
  --build-arg "NEXT_PUBLIC_POSTHOG_HOST=${NEXT_PUBLIC_POSTHOG_HOST:-https://eu.i.posthog.com}" \
  --build-arg "NEXT_PUBLIC_TURNSTILE_SITE_KEY=${NEXT_PUBLIC_TURNSTILE_SITE_KEY:-}" \
  --build-arg "NEXT_PUBLIC_GA4_ID=${NEXT_PUBLIC_GA4_ID:-}" \
  --build-arg "NEXT_PUBLIC_GOOGLE_ADS_ID=${NEXT_PUBLIC_GOOGLE_ADS_ID:-}" \
  --build-arg "NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL=${NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL:-}" \
  -t "${IMAGE_NAME}:${IMAGE_TAG}" .

echo "==> Saving and compressing image..."
docker save "${IMAGE_NAME}:${IMAGE_TAG}" | gzip > "${IMAGE_FILE}"

echo "==> Uploading to ${REMOTE_HOST} ($(du -h "${IMAGE_FILE}" | cut -f1))..."
ssh "${REMOTE_HOST}" "mkdir -p ${REMOTE_DIR}/deploy"
scp "${IMAGE_FILE}" "${REMOTE_HOST}:${REMOTE_DIR}/${IMAGE_FILE}"

echo "==> Loading image on server..."
ssh "${REMOTE_HOST}" "cd ${REMOTE_DIR} && docker load < ${IMAGE_FILE} && rm -f ${IMAGE_FILE}"

echo "==> Syncing deploy manifests..."
scp deploy/docker-compose.prod.yml deploy/stredan.caddy deploy/.env.example \
  "${REMOTE_HOST}:${REMOTE_DIR}/deploy/"
ssh "${REMOTE_HOST}" "mkdir -p ${REMOTE_DIR}/deploy/migrations/20261220190000_inbound_lead ${REMOTE_DIR}/deploy/migrations/20261220210000_inbound_lead_attribution"
scp prisma/migrations/20261220190000_inbound_lead/migration.sql \
  "${REMOTE_HOST}:${REMOTE_DIR}/deploy/migrations/20261220190000_inbound_lead/migration.sql"
scp prisma/migrations/20261220210000_inbound_lead_attribution/migration.sql \
  "${REMOTE_HOST}:${REMOTE_DIR}/deploy/migrations/20261220210000_inbound_lead_attribution/migration.sql"

echo "==> Ensuring .env exists on server..."
ssh "${REMOTE_HOST}" "cd ${REMOTE_DIR} && if [[ ! -f .env ]]; then cp deploy/.env.example .env && chmod 600 .env && echo 'Created .env from example — edit ADMIN_PASSWORD'; fi"

echo "==> Deploying containers..."
ssh "${REMOTE_HOST}" "cd ${REMOTE_DIR} && \
  export STREDAN_IMAGE='${IMAGE_NAME}' IMAGE_TAG='${IMAGE_TAG}' && \
  docker compose --project-directory . -f ${COMPOSE_FILE} up -d --no-build --remove-orphans && \
  docker exec -i stredan-db psql -v ON_ERROR_STOP=1 -U stredan -d stredan < ${REMOTE_DIR}/deploy/migrations/20261220190000_inbound_lead/migration.sql && \
  docker exec -i stredan-db psql -v ON_ERROR_STOP=1 -U stredan -d stredan < ${REMOTE_DIR}/deploy/migrations/20261220210000_inbound_lead_attribution/migration.sql"

echo "==> Cleaning up local archive..."
rm -f "${IMAGE_FILE}"

echo "==> Done! https://www.stredan.sk"
