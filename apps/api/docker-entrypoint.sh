#!/bin/sh
set -e

# Apply pending migrations on every start (safe & idempotent).
npx prisma migrate deploy

# First deploy: SEED_ON_START=true creates roles, the SUPER_ADMIN, scenes, translations and sample content.
# The seed never overwrites content that already exists (unless SEED_FORCE=true).
if [ "$SEED_ON_START" = "true" ]; then
  npx prisma db seed
fi

exec node dist/main.js
