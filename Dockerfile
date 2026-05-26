# syntax=docker/dockerfile:1.7
# Production image for Dashverse v0 — Node 22 + pnpm + Next.js.

ARG NODE_VERSION=22.12.0

# --- base: pnpm + native build toolchain (shared by deps + build stages).
FROM node:${NODE_VERSION}-bookworm-slim AS base
ENV PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    CI=1
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
 && rm -rf /var/lib/apt/lists/* \
 && corepack enable \
 && corepack prepare pnpm@11.3.0 --activate
WORKDIR /app

# --- deps: install all deps (for build) with native compile.
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile

# --- build: compile Next.js with all deps available.
FROM base AS build
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

# --- prod-deps: cleanly install ONLY prod deps for the runtime image.
# Doing this fresh (rather than pruning the build deps) gives a small,
# correct pnpm symlink tree with better-sqlite3 + its native binding intact.
FROM base AS prod-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --prod --frozen-lockfile

# --- runner: small image without the build toolchain.
FROM node:${NODE_VERSION}-bookworm-slim AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    DASHVERSE_DATA_DIR=/data
WORKDIR /app

RUN groupadd --system --gid 1001 nodejs \
 && useradd  --system --uid 1001 --gid nodejs nextjs \
 && mkdir -p /data \
 && chown -R nextjs:nodejs /data

COPY --from=prod-deps --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=build     --chown=nextjs:nodejs /app/.next         ./.next
COPY --from=build     --chown=nextjs:nodejs /app/public        ./public
COPY --from=build     --chown=nextjs:nodejs /app/package.json  ./package.json
COPY --from=build     --chown=nextjs:nodejs /app/next.config.mjs ./next.config.mjs

USER nextjs
EXPOSE 3000
VOLUME ["/data"]

# `next start` from the local node_modules — same script the dev runs in CI.
CMD ["node_modules/.bin/next", "start"]
