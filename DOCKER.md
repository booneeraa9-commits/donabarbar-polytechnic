# DBPCMS — Docker Deployment Guide

This guide shows you how to run the **full stack** (Postgres + API + Web) in Docker, both for local dev and production.

---

## TL;DR — One command to run everything

```bash
# 1. Generate JWT secrets
node -e "console.log('JWT_ACCESS_SECRET=' + require('crypto').randomBytes(48).toString('hex'))"
node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(48).toString('hex'))"

# 2. Create .env with those secrets
cat > .env << EOF
JWT_ACCESS_SECRET=<paste-from-step-1>
JWT_REFRESH_SECRET=<paste-from-step-1>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
DATABASE_URL=postgresql://dbpcms:dbpcms_prod_password@db:5432/dbpcms?schema=public
CORS_ORIGINS=http://localhost:3000
NODE_ENV=production
EOF

# 3. Start everything
docker compose up -d

# 4. Run migrations + seed
docker compose exec api npx prisma migrate deploy
docker compose exec api npm run db:seed

# 5. Open
# Web:    http://localhost:3000
# API:    http://localhost:4000
# Health: http://localhost:4000/health
```

---

## What you need

1. **Docker Desktop** — https://www.docker.com/products/docker-desktop/
   - Linux users can also use Docker Engine + Compose directly
2. **Node.js 20+** — only for the initial setup commands
3. Verify: `docker --version && docker compose version`

---

## Architecture

The production stack has 3 services running in Docker:

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   postgres   │◄───│     api      │◄───│     web      │
│  (dbpcms-db) │    │ (Node/Express│    │  (nginx +    │
│   port 5432  │    │  port 4000)  │    │   static)    │
└──────────────┘    └──────────────┘    │  port 3000   │
                                       └──────────────┘
```

- **postgres**: official Postgres 16 image, persists data to a Docker volume
- **api**: your Node.js backend (built from `apps/api/Dockerfile`)
- **web**: a tiny nginx server that serves the pre-built React app from `apps/web/dist`

---

## Files included in this stack

| File | What it does |
|---|---|
| `docker-compose.yml` | Defines all 3 services, networks, volumes |
| `apps/api/Dockerfile` | Builds the Node.js API image (multi-stage, non-root user, healthcheck) |
| `apps/web/Dockerfile` | Builds the React web app (nginx-based) |
| `apps/web/nginx.conf` | Serves the SPA + proxies `/api/*` to the backend |
| `.env` | Your secrets (NEVER commit this to git) |
| `apps/api/.env.example` | Template for backend env vars |

---

## File-by-file walkthrough

### `docker-compose.yml`

```yaml
services:
  db:
    image: postgres:16-alpine
    volumes:
      - dbpcms_pgdata:/var/lib/postgresql/data  # Persists data between restarts
    environment:
      POSTGRES_USER: dbpcms
      POSTGRES_PASSWORD: dbpcms_prod_password    # Change in production!
      POSTGRES_DB: dbpcms
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U dbpcms"]
      interval: 10s

  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
    depends_on:
      db:
        condition: service_healthy              # Wait for DB to be ready
    environment:
      DATABASE_URL: postgresql://dbpcms:${POSTGRES_PASSWORD}@db:5432/dbpcms
      JWT_ACCESS_SECRET: ${JWT_ACCESS_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
      CORS_ORIGINS: ${CORS_ORIGINS}
      NODE_ENV: production
    ports:
      - "4000:4000"

  web:
    build:
      context: .
      dockerfile: apps/web/Dockerfile
    depends_on:
      - api
    ports:
      - "3000:80"                                 # Maps container port 80 to host 3000
    environment:
      VITE_API_BASE_URL: /api/v1                 # Proxied to api by nginx

volumes:
  dbpcms_pgdata:                                  # Named volume for DB persistence
```

### `apps/web/Dockerfile`

Two-stage build:
1. **Build stage**: installs deps, builds the React app with Vite
2. **Runtime stage**: copies the static `dist/` to an nginx image that serves the SPA and proxies `/api/*` to the backend

### `apps/web/nginx.conf`

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;
  index index.html;

  # Serve the React app (history mode routing — fallback to index.html)
  location / {
    try_files $uri $uri/ /index.html;
  }

  # Proxy API calls to the backend
  location /api/ {
    proxy_pass http://api:4000/api/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  # Health check
  location /health {
    proxy_pass http://api:4000/health;
  }
}
```

---

## Step-by-step deployment

### 1. Clone the code

```bash
git clone <your-repo-url> dbpcms
cd dbpcms
```

### 2. Create your `.env` file

```bash
# Generate strong secrets
node -e "console.log('JWT_ACCESS_SECRET=' + require('crypto').randomBytes(48).toString('hex'))"
node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(48).toString('hex'))"
node -e "console.log('POSTGRES_PASSWORD=' + require('crypto').randomBytes(32).toString('hex'))"

# Create .env (paste the values above)
cat > .env << EOF
POSTGRES_PASSWORD=<your-generated-password>
JWT_ACCESS_SECRET=<your-generated-secret-1>
JWT_REFRESH_SECRET=<your-generated-secret-2>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
DATABASE_URL=postgresql://dbpcms:\${POSTGRES_PASSWORD}@db:5432/dbpcms?schema=public
CORS_ORIGINS=http://localhost:3000
NODE_ENV=production
EOF
```

**Don't commit `.env` to git.** It's already in `.gitignore`.

### 3. Start the stack

```bash
docker compose up -d --build
```

This:
- Pulls Postgres 16 image
- Builds the API image (multi-stage, ~2-3 min first time)
- Builds the Web image (nginx, ~1 min first time)
- Starts all 3 containers
- Creates the `dbpcms_pgdata` named volume

### 4. Run migrations + seed

```bash
# Apply database schema
docker compose exec api npx prisma migrate deploy

# Seed demo users (8 users, one per role) + 12 students + 6 courses
docker compose exec api npm run db:seed
```

### 5. Verify

```bash
# Check all containers are running
docker compose ps

# Health check
curl http://localhost:4000/health   # → {"success":true,"data":{"status":"ok"}}
curl http://localhost:3000/         # → Should return the React app

# View logs
docker compose logs -f api
docker compose logs -f web
```

### 6. Login

Open **http://localhost:3000** and log in with:
- `admin@dbpc.edu.et` / `Admin@12345` (Super Admin)

⚠️ **Change the default passwords immediately** in production!

---

## Common operations

```bash
# Stop the stack (keeps data)
docker compose down

# Stop and DELETE the database (fresh start)
docker compose down -v

# View logs
docker compose logs -f api        # Just the API
docker compose logs -f --tail=100 # Last 100 lines of all

# Run a one-off command in the API container
docker compose exec api npx prisma studio    # Open Prisma Studio
docker compose exec api npm run db:seed     # Reseed demo data
docker compose exec api npx prisma migrate reset  # Nuke + recreate + reseed

# Update to a new version
git pull
docker compose up -d --build

# Back up the database
docker compose exec db pg_dump -U dbpcms dbpcms > backup-$(date +%F).sql

# Restore
cat backup-2026-08-04.sql | docker compose exec -T db psql -U dbpcms dbpcms
```

---

## Production deployment (real server)

For a real production deployment, you need a few more things:

### 1. TLS / HTTPS

Use **Caddy** or **Traefik** as a reverse proxy in front of the web container:

```yaml
# Add to docker-compose.yml
services:
  caddy:
    image: caddy:2-alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile
      - caddy_data:/data
    depends_on:
      - web

volumes:
  caddy_data:
```

Caddyfile:
```
dbpcms.yourdomain.com {
  reverse_proxy web:80
}
```

Caddy auto-provisions Let's Encrypt certificates.

### 2. Backups

Add a backup sidecar that dumps the database daily to S3 / Backblaze B2:

```yaml
services:
  backup:
    image: prodrigestivill/postgres-backup-local
    environment:
      POSTGRES_HOST: db
      POSTGRES_DB: dbpcms
      POSTGRES_USER: dbpcms
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      SCHEDULE: "@daily"
      BACKUP_KEEP_DAYS: 7
      BACKUP_KEEP_WEEKS: 4
      BACKUP_KEEP_MONTHS: 6
      S3_BUCKET: my-dbpcms-backups
      S3_ACCESS_KEY_ID: ${S3_ACCESS_KEY_ID}
      S3_SECRET_ACCESS_KEY: ${S3_SECRET_ACCESS_KEY}
    volumes:
      - /var/lib/dbpcms-backups:/backups
```

### 3. Monitoring

For production observability:
- **Logs**: pipe to a log aggregator (Loki, Datadog, CloudWatch)
- **Metrics**: Prometheus + Grafana
- **Errors**: Sentry (add `SENTRY_DSN` to API env)
- **Uptime**: UptimeRobot or similar

### 4. Database

For a real production database, consider:
- **Managed Postgres** (RDS, Cloud SQL, Supabase, Neon) — less ops overhead
- **Connection pooling** (PgBouncer) — important at scale
- **Backups** (automated, offsite, tested)

### 5. Scaling

When you outgrow a single server:
- Run multiple API replicas behind a load balancer
- Use a managed Postgres with read replicas
- Move static assets to a CDN
- Add Redis for session storage and caching

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `port 5432 already in use` | You have a local Postgres. Stop it, or change the `db` port mapping in `docker-compose.yml` |
| `port 3000 already in use` | Change `"3000:80"` to e.g. `"8080:80"` |
| `port 4000 already in use` | Change `"4000:4000"` to e.g. `"4001:4000"` |
| API can't reach DB | Check that the `db` service is `healthy` (`docker compose ps`) |
| `prisma migrate deploy` fails | Check the API logs (`docker compose logs api`); the DB might not be ready |
| `npm run db:seed` fails | Same as above, plus check `DATABASE_URL` is correctly set |
| White page in browser | Open DevTools → Network → check `/api/v1/...` requests; if they're 404, the nginx proxy might not be working |

---

## What's NOT in this stack (yet)

- ❌ Email sending (password reset just shows the token in dev)
- ❌ File uploads (no S3/MinIO yet)
- ❌ Real-time features (websockets, notifications push)
- ❌ Background jobs (no Redis queue, no cron runner)
- ❌ Error tracking (no Sentry)
- ❌ CI/CD pipeline

These are listed in `PHASE-8-SUMMARY.md` and `PHASE-9-SUMMARY.md` as future work.
