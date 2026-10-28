# syntax=docker/dockerfile:1

# ---- deps: install node_modules ----
FROM node:26-bookworm-slim AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# Node 25+ images no longer ship Corepack, so install pnpm via npm
# (pinned to packageManager in package.json).
RUN npm install -g pnpm@12.15.0 && pnpm install --frozen-lockfile

# ---- builder: build Next.js standalone ----
FROM node:26-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Build the app, then drop devDependencies so the runner only ships prod packages.
RUN npm install -g pnpm@12.15.0 && pnpm build && pnpm prune --prod

# ---- runner: production image ----
FROM node:26-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN groupadd -r nextjs && useradd -r -g nextjs nextjs

# tsx is required by the staging post-deploy hook that runs scripts/seed.ts.
RUN npm install -g tsx

# Standalone output for the app.
COPY --from=builder --chown=nextjs:nextjs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nextjs /app/.next/static ./.next/static

# Full prod node_modules so the seed script can resolve payload, dotenv, etc.
# This overwrites the small standalone node_modules copy.
COPY --from=builder --chown=nextjs:nextjs /app/node_modules ./node_modules

# Source files required by the seed script (uses Payload Local API).
COPY --from=builder --chown=nextjs:nextjs /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nextjs /app/scripts ./scripts
COPY --from=builder --chown=nextjs:nextjs /app/seed ./seed
COPY --from=builder --chown=nextjs:nextjs /app/src ./src

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
