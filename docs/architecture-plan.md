# InternTrack Final Reviewed Architecture

**Project:** InternTrack — full-stack MERN internship/job application tracker  
**Status:** Implemented and verified locally (backend tests, frontend tests, production build)  
**Scope:** React + Vite frontend, Node/Express backend, MongoDB Atlas via Mongoose, JWT auth, bcryptjs password hashing, Tailwind CSS.

---

## 1. Folder structure

```text
interntrack/
├── client/                  # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── api/             # axiosInstance, authApi, applicationApi
│   │   ├── components/      # common, layout, kanban, application
│   │   ├── contexts/        # AuthContext
│   │   ├── hooks/           # useAuth, useApplications
│   │   ├── pages/           # Login, Register, Dashboard, Applications, ApplicationForm, Analytics
│   │   ├── routes/          # React Router definitions
│   │   └── utils/           # constants, dates, validation
│   ├── .env.example
│   └── package.json
├── server/                  # Node + Express MVC backend
│   ├── src/
│   │   ├── config/          # db.js
│   │   ├── controllers/     # authController, applicationController
│   │   ├── models/          # User, Application
│   │   ├── routes/          # authRoutes, applicationRoutes, statsRoutes
│   │   ├── services/        # authService, applicationService
│   │   ├── middleware/      # auth, validation, async handler, errors, 404
│   │   ├── utils/           # AppError, token helpers
│   │   └── validators/      # Joi auth/application schemas
│   ├── tests/               # Jest + Supertest + mongodb-memory-server suite
│   ├── .env.example
│   └── index.js
├── docs/
│   ├── architecture-plan.md
│   └── ai-log.md
├── README.md
└── package.json             # concurrently runner
```

Purpose: `client/src/api` centralises base URL/token handling; `AuthContext` is the single session source; backend services keep controllers thin and testable; the central error handler produces one consistent JSON error shape; separate client/server folders support independent Vercel/Render deployment.

---

## 2. Schemas and relationships

### User

| Field | Type | Rules |
|---|---|---|
| `name` | String | Required, trimmed, max 100 |
| `email` | String | Required, unique, lowercase, email format |
| `password` | String | Required, min 8 chars, bcrypt hash, `select:false`, stripped by `toJSON` |
| timestamps | Date | Managed by Mongoose |

### Application

| Field | Type | Rules |
|---|---|---|
| `user` | ObjectId → User | Required, indexed |
| `company` | String | Required |
| `role` | String | Required |
| `link` | String | Optional URL |
| `status` | String enum | `Wishlist`, `Applied`, `Interview`, `Offer`, `Rejected` |
| `appliedDate` | Date | Default now |
| `deadline` | Date | Optional, indexed |
| `followUpDate` | Date | Optional, indexed |
| `notes` | String | Optional |
| `compensation.amount` | Number | Optional, non-negative |
| `compensation.currency` | String | Optional |
| `compensation.type` | String | Optional |
| timestamps | Date | Managed by Mongoose |

Indexes: `user`, `status`, `appliedDate`, `deadline`, `followUpDate`, and compound `user+status`, `user+deadline`, `user+followUpDate`, `user+appliedDate:-1`, `user+company+role`.

Purpose: referencing the user avoids rewriting application documents when profile fields change. Mongoose has no automatic cascade delete, so user deletion is intentionally not exposed by the API.

---

## 3. REST API

Envelope: success uses `{ success: true, data }` (with convenient compatibility fields where noted in controllers); errors consistently use:

```json
{ "success": false, "error": { "message": "...", "details": [] } }
```

| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/register` | Register; 201, 400 validation, 409 duplicate email |
| POST | `/api/auth/login` | Login; rate limited; 200 or generic 401 |
| GET | `/api/auth/me` | Current authenticated user |
| GET | `/api/applications` | Search/filter/sort/paginate current user's applications |
| POST | `/api/applications` | Create current user's application |
| GET | `/api/applications/:id` | Get owned application; cross-user access returns 404 |
| PUT | `/api/applications/:id` | Update owned application |
| DELETE | `/api/applications/:id` | Delete owned application |
| PATCH | `/api/applications/:id/status` | Drag-and-drop status update |
| GET | `/api/applications/upcoming-deadlines` | Deadline highlights |
| GET | `/api/applications/due-followups` | Follow-up highlights |
| GET | `/api/stats` | Single analytics response: by-status, by-month, response rate, reminders |
| GET | `/api/health` | Health check |

---

## 4. Authentication and authorization

Registration validates name/email/password, rejects duplicate email with 409, hashes with bcrypt, and returns a JWT without exposing the password. Login uses a generic invalid-credentials message and is protected by `express-rate-limit` (20 attempts / 15 minutes per IP by default). `authMiddleware` distinguishes missing, malformed, invalid, expired, and orphaned-user tokens. Every application query includes `user: req.user.id`; ownership is enforced in the service layer so another user's record appears as not found.

The frontend stores the JWT in `localStorage` for this assessment-scale deployment. This is called out deliberately: production hardening should migrate to httpOnly cookies. The Axios interceptor attaches the bearer token and clears/redirects on non-login 401 responses.

---

## 5. Backend MVC

```text
Request → routes → auth/validation middleware → controller → service → Mongoose model → MongoDB
Response ← JSON envelope / central error handler ← controller/service
```

Routes contain no business logic. Controllers only translate HTTP input/output. Services own ownership, CRUD, and aggregation. Models own schema/index rules and password behavior. `asyncHandler` forwards rejected promises to Express. `AppError` carries the operational HTTP status; the final error handler maps Mongoose validation, duplicate-key, cast, and JWT errors into the consistent JSON envelope and hides unexpected production server-error details.

---

## 6. Frontend architecture

Pages: Login, Register, Dashboard (Kanban + deadline/follow-up panels), Applications (search/filter/sort/pagination/delete), ApplicationForm (create/edit shared form), Analytics (single `/api/stats` consumer).

Components: status badge/spinner/empty/error states; responsive navbar/layouts and protected routes; `@dnd-kit` sortable Kanban board/cards; application cards/filter bar; Recharts analytics.

State: `AuthContext` for session; `useApplications` for list/query mutations. Kanban updates optimistically and rolls back on failure. Loading, empty, and error states are included on dashboard, list, form-loading, and analytics flows. Tailwind responsive grids collapse on mobile/tablet widths.

---

## 7. Aggregation design (`GET /api/stats`)

All pipelines begin with `{ $match: { user: ObjectId(req.user.id) } }`.

- **By status:** `$group` by `$status`, project `{status,count}`, sort by status.
- **By month:** group by `$year/$month` of `appliedDate`, project `{year,month,count}`, sort chronologically for the returned window, limit 12 groups in the pipeline.
- **Response rate:** group all records, count Interview/Offer/Rejected as responded, and compute `responded / total * 100` with a zero-total guard.

The service also returns `totalApplications`, upcoming deadlines, and due follow-ups within the same authenticated response so the dashboard and analytics pages do not need multiple analytics calls.

---

## 8. Validation and errors

Joi schemas are the backend source of truth for auth and application payloads, including the exact status enum and nested compensation. Invalid ObjectIds return 400; missing/cross-user records return 404; Mongoose validation returns 400; duplicate email/key returns 409; auth failures return 401. Frontend validation provides immediate UX feedback but never replaces server validation.

---

## 9. Security notes

bcrypt hashing, `select:false`, and model `toJSON` stripping prevent password exposure. Login rate limiting reduces credential-stuffing risk. Mongoose casting plus Joi validation reduces injection risk. CORS is restricted to configured client origins. Centralized errors avoid stack leakage in production. Secrets belong only in environment variables; `.env.example` files contain placeholders.

Remaining production hardening: httpOnly cookie auth, broader rate limits/headers policy, dependency audit remediation, and account-controlled deployment secrets.

---

## 10. Testing strategy and executed coverage

Backend Jest + Supertest + mongodb-memory-server covers registration/login, duplicate email, wrong password, invalid/expired/missing JWT, input validation, individual create/read/update/delete operations, cross-user isolation, invalid ObjectId, invalid status, and `/api/stats` aggregation shape.

Frontend React Testing Library covers ApplicationForm required-field validation and compensation submission, plus ApplicationCard rendering of company/role/status/compensation.

Latest local evidence: backend 12/12 passed; frontend 2/2 passed; Vite production build passed.

---

## 11. Risks and edge cases

- No cascade delete for users; user deletion is not exposed in this scope.
- Rapid Kanban drops can race; optimistic state rolls back on API failure, and repeated drops should be monitored in production.
- New users receive zero/empty analytics; frontend empty states handle this.
- Dates are stored as UTC timestamps; "due today" comparisons should remain timezone-aware if expanded.
- Frontend/backend status strings must stay identical.
- Pagination limit is capped at 100 on the backend (`limit` defaults to 20).
- JWT lifetime defaults to seven days; there is no refresh-token or revocation mechanism in this scope.

---

## 12. Deployment notes

MongoDB Atlas provides the production database. The backend is intended for Render with `npm install` and `npm start` from `server/` (or the repo-root start script), with production `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=production`, `PORT`, and comma-separated `CLIENT_URL` values. The frontend is intended for Vercel with `npm run build` from `client/`, output `dist`, and `VITE_API_URL` pointing to the deployed Render API base (`https://<render-host>/api`).

Live deployment and deployed end-to-end verification require account credentials and therefore must be performed by the project owner; secrets and live URLs are not committed.
