# ─── Build stage ───
FROM node:20-alpine AS builder

# Install OS deps for Prisma + bcrypt
RUN apk add --no-cache openssl python3 make g++

WORKDIR /app

# Copy workspace files
COPY package*.json ./
COPY tsconfig*.json ./
COPY apps/api/package*.json ./apps/api/
COPY packages/shared/package*.json ./packages/shared/

# Install all dependencies (including dev for build)
RUN npm install --no-audit --no-fund

# Copy source
COPY apps/api ./apps/api
COPY packages/shared ./packages/shared

# Generate Prisma client
RUN cd apps/api && npx prisma generate

# Build TypeScript
RUN cd apps/api && npm run build

# Prune dev dependencies
RUN npm prune --omit=dev

# ─── Production stage ───
FROM node:20-alpine AS runtime

# Install OS deps for bcrypt at runtime
RUN apk add --no-cache openssl

WORKDIR /app

# Copy built artifacts + production deps
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/package.json ./package.json

# Re-generate Prisma client for the runtime image
RUN cd apps/api && npx prisma generate

ENV NODE_ENV=production
ENV PORT=4000

# Run as non-root
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
USER nodejs

WORKDIR /app/apps/api

EXPOSE 4000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4000/health || exit 1

CMD ["node", "dist/server.js"]
