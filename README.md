# Mr G's Mobile Tyres LTD — Full-Stack Website & Admin CMS

Complete production-ready web application, 6-step mobile tyre booking platform, SQLite database, and secure Admin Dashboard for **MR GS MOBILE TYRES LTD** (UK Company Number `17252325`, Milford Haven, Pembrokeshire).

## Technology Stack

- **Frontend:** React 19, Vite, TypeScript, React Router v7, Tailwind CSS, Lucide React
- **Backend:** Node.js, Express.js, Zod validation, Helmet, Rate Limiting, JWT (`HttpOnly` cookie), bcryptjs, Multer + Sharp (automatic WebP optimisation)
- **Database:** SQLite (`better-sqlite3`) stored at `server/database/mr-gs-mobile-tyres.sqlite`

---

## 1. Installation

Make sure you have **Node.js 20+** (tested on Node v26.13.0) installed.

```bash
npm run install:all
```

This installs root tooling plus both `server/` and `client/` dependencies.

---

## 2. Environment Configuration

Copy `.env.example` to `.env` in the project root and set secure values before production use:

```bash
cp .env.example .env
```

Important variables in `.env`:
- `PORT`: Express API server port (default `5050`)
- `CLIENT_URL` / `SITE_URL`: Public website URL used for CORS, canonical URLs, `sitemap.xml`, and `robots.txt`
- `JWT_SECRET`: Long random string (`>= 32` characters) — **must be rotated for production**
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: Used **only** during initial database seeding when zero admin users exist
- `SMTP_*`: Optional SMTP settings for automated booking & enquiry email notifications

> **Security Note:** Never commit `.env` or expose default credentials in production. Change your password immediately after signing in via **Admin > Website Settings** or use `npm run admin:create`.

---

## 3. Database Setup & Admin Account

Initialise the 12-table SQLite schema and seed verified business content:

```bash
npm run db:init
npm run db:seed
```

To create or reset an administrator account interactively via CLI:

```bash
npm run admin:create
```

The database automatically initialises if missing when the server starts (`server/database/mr-gs-mobile-tyres.sqlite`).

---

## 4. Running Locally (Development)

Run both the Express API (`http://localhost:5050`) and the Vite frontend (`http://localhost:5175`) concurrently:

```bash
npm run dev
```

Or run them separately in two terminals:

```bash
npm run dev:server
npm run dev:client
```

Vite automatically proxies `/api`, `/uploads`, `/sitemap.xml`, and `/robots.txt` to `http://localhost:5050`.

- **Public Website:** `http://localhost:5175`
- **Admin Dashboard:** `http://localhost:5175/admin`

---

## 5. Building & Running for Production

Build the optimised React frontend into `client/dist`:

```bash
npm run build
```

Then start the Express server (which serves both the REST API and the compiled React SPA):

```bash
NODE_ENV=production npm start
```

---

## 6. Database Backup & Restore

### Create a Safe Online Backup

Via CLI:
```bash
npm run db:backup
```
Or inside the Admin Dashboard: **Admin > Website Settings > SQLite Database Backups > Create SQLite Backup Now**.

Timestamped `.sqlite` snapshots are stored in `server/database/backups/`.

### Restore a Backup

1. Stop the running Node.js server.
2. Copy the desired snapshot from `server/database/backups/<snapshot>.sqlite` over `server/database/mr-gs-mobile-tyres.sqlite` (removing any stale `-wal` / `-shm` sidecar files).
3. Restart the server.

---

## 7. Deploying to Vercel (Important SQLite Note)

This project includes `vercel.json` and `api/index.js` so it deploys cleanly on Vercel without `EROFS` read-only filesystem crashes:

1. Set these Environment Variables in your Vercel Project Settings:
   - `NODE_ENV=production`
   - `JWT_SECRET=<strong-random-64-char-hex>`
   - `SITE_URL=https://your-domain.vercel.app`
   - `ADMIN_NAME=Mr G's Admin`
   - `ADMIN_EMAIL=your-admin@email.com`
   - `ADMIN_PASSWORD=<strong-production-password>`
   - Optional SMTP variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `BOOKING_NOTIFY_EMAIL`)
2. Deploy via `vercel` or connect your repository in Vercel Dashboard (do not push without reviewing `.env`).

> **Important Production Persistence Notice for Vercel:** Vercel Serverless Functions use an **ephemeral `/tmp` filesystem**. While the entire website, API, and Admin Dashboard run cleanly on Vercel (`VERCEL=1` routes SQLite to `/tmp/mr-gs-mobile-tyres.sqlite` and encodes uploaded WebP images inline), data stored in `/tmp` resets on cold starts or redeploys. For **permanent SQLite file + local disk upload persistence in production**, deploy on a persistent-disk Node.js host such as **Render (Persistent Disk)**, **Railway (Volume)**, **Fly.io (Volume)**, or a **VPS** using `npm run build && npm start`.
