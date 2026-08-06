# ─── Build stage ───
FROM node:20-alpine AS builder

WORKDIR /app

# Copy workspace files
COPY package*.json ./
COPY tsconfig*.json ./
COPY apps/web/package*.json ./apps/web/
COPY packages/shared/package*.json ./packages/shared/

# Install dependencies
RUN npm install --no-audit --no-fund

# Copy source
COPY apps/web ./apps/web
COPY packages/shared ./packages/shared

# Build the React app
ENV VITE_API_BASE_URL=/api/v1
ENV VITE_MOCK_MODE=false
RUN cd apps/web && npm run build

# ─── Production stage — nginx serving static files ───
FROM nginx:1.27-alpine AS runtime

# Copy the built React app
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html

# Copy our nginx config (SPA fallback + /api proxy)
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
