# InternTrack Deployment Guide

This document describes production configuration. Actual deployment requires the project owner's MongoDB Atlas, Render, and Vercel accounts; do not commit connection strings, JWT secrets, or account tokens.

## MongoDB Atlas

1. Create a cluster and a database named `interntrack` (or accept the database in `MONGO_URI`).
2. Create a least-privilege database user for the application.
3. In Network Access, allow the Render service's outbound access according to Render's current IP guidance; Render services commonly use dynamic egress, so Atlas deployment guidance should be checked at provisioning time rather than hard-coding a static allowlist.
4. Build `MONGO_URI` as `mongodb+srv://<user>:<password>@<cluster>/<database>?retryWrites=true&w=majority`, URL-encoding the password.
5. Set this value only in Render's environment settings (and locally in a gitignored `server/.env`).

## Backend on Render

Blueprint configuration is provided in `server/render.yaml`.

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Health endpoint: `/api/health`
- Runtime environment: Node 18+

Production environment variables:

| Variable | Value / source |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Supplied by Render |
| `MONGO_URI` | Atlas connection string (secret) |
| `JWT_SECRET` | Long random secret (secret) |
| `JWT_EXPIRES_IN` | `7d` (or chosen lifetime) |
| `CLIENT_URL` | Comma-separated deployed Vercel origin(s), e.g. `https://interntrack.vercel.app` |

After the first deploy, update `CLIENT_URL` if the Vercel origin changes, then redeploy counselled by the Render dashboard.

## Frontend on Vercel

Blueprint configuration is provided in `client/vercel.json`.

- Root directory: `client`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- SPA rewrite: all unmatched paths to `/index.html`

Production environment variable:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://<render-service>.onrender.com/api` |

Redeploy the frontend after changing `VITE_API_URL`, because Vite embeds `VITE_*` values at build time.

## End-to-end verification checklist (deployed)

1. Open the Vercel app and register a fresh test user.
2. Log in and confirm `/api/auth/me` succeeds from the deployed frontend.
3. Create an application in every status through the form.
4. Move a card on the Kanban board and confirm the change persists after reload.
5. Search/filter/paginate on Applications and edit/delete a record.
6. Open Analytics and confirm totals match the records.
7. Register a second user and confirm the first user's records are not visible.
8. Call `GET https://<render-service>/api/health` and expect `{ "success": true, "data": { "status": "ok" } }`.

## Local parity checks

```bash
npm install
npm install --prefix client
npm install --prefix server
npm run test:server
npm run test:client
npm --prefix client run build
```

## Rollback

- Render: redeploy the previous Git commit / service deploy from the Render dashboard.
- Vercel: promote the previous deployment from the Vercel dashboard.
- MongoDB: no destructive migrations are introduced by this application; restoring a backup is an Atlas operator action.
