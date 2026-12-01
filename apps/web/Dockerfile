# Build context = repository root:  docker build -f apps/web/Dockerfile .
# Run `npm run frames` first so apps/web/public/frames exists (otherwise the site falls back to a static hero).
FROM node:22-bookworm-slim AS build
WORKDIR /repo

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --ignore-scripts

COPY packages/shared packages/shared
COPY apps/web apps/web

# Next.js bakes the /api and /uploads rewrites in at build time → the API's address *inside the compose network*.
ARG API_INTERNAL_URL=http://api:4000
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV API_INTERNAL_URL=$API_INTERNAL_URL NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_TELEMETRY_DISABLED=1
RUN npm run build -w @kafe/shared && npm run build -w @kafe/web

# ───────────────────────── runtime ─────────────────────────
FROM node:22-bookworm-slim
ENV NODE_ENV=production TZ=Asia/Dili NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build /repo/apps/web/.next/standalone ./
COPY --from=build /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /repo/apps/web/public ./apps/web/public
RUN chown -R node:node /app
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
