# InternTrack

InternTrack is a full-stack MERN application for tracking internship and job applications. It provides JWT authentication, application CRUD, a drag-and-drop Kanban board, search/filter/pagination, follow-up and deadline reminders, and a MongoDB aggregation analytics dashboard.

## Features

- Registration and login with bcrypt password hashing and JWT authentication
- Login rate limiting, JWT validation, and per-user ownership checks
- Application CRUD with company, role, link, status, dates, notes, and structured compensation
- Kanban board with Wishlist, Applied, Interview, Offer, and Rejected columns
- Search, status filtering, sorting, and pagination
- Upcoming deadline and due follow-up highlights
- Single analytics endpoint (`GET /api/stats`) with status groups, monthly groups, response rate, deadline, and follow-up summaries
- Jest/Supertest/mongodb-memory-server backend tests and React Testing Library frontend component tests

## Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Axios, @dnd-kit, Recharts
- Backend: Node.js, Express, Mongoose, MongoDB Atlas, JWT, bcryptjs
- Testing: Jest, Supertest, mongodb-memory-server, React Testing Library

## Local setup

Prerequisites: Node.js 18 or newer and MongoDB Atlas (or a local MongoDB URI for development).

```bash
npm install
npm install --prefix client
npm install --prefix server
```

Copy the example environment files and fill in local values:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Server `.env` example:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/interntrack
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Client `.env` example:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Start both applications from the repository root:

```bash
npm run dev
```

Or start them separately:

```bash
npm run server
npm run client
```

## API documentation

Base URL in local development: `http://localhost:5000/api`

| Method | Path | Description | Auth |
|---|---|---|---|
| POST | `/auth/register` | Register a user | No |
| POST | `/auth/login` | Log in (rate limited) | No |
| GET | `/auth/me` | Current user | Bearer JWT |
| GET | `/applications` | List/search/filter/sort/paginate applications | Bearer JWT |
| POST | `/applications` | Create application | Bearer JWT |
| GET | `/applications/:id` | Get one owned application | Bearer JWT |
| PUT | `/applications/:id` | Update owned application | Bearer JWT |
| DELETE | `/applications/:id` | Delete owned application | Bearer JWT |
| PATCH | `/applications/:id/status` | Update application status | Bearer JWT |
| GET | `/applications/upcoming-deadlines` | Applications with upcoming deadlines | Bearer JWT |
| GET | `/applications/due-followups` | Applications with due follow-ups | Bearer JWT |
| GET | `/stats` | Status groups, monthly groups, response rate, reminder summaries | Bearer JWT |

Success responses use `{ "success": true, "data": ... }` or the documented compatibility fields used by each endpoint. Errors use a consistent shape:

```json
{
  "success": false,
  "error": {
    "message": "Human-readable message",
    "details": []
  }
}
```

## Testing

Backend tests use an in-memory MongoDB instance:

```bash
npm run test:server
```

Frontend component tests use React Testing Library:

```bash
npm run test:client
```

Run both test suites:

```bash
npm test
```

## Deployment

See `docs/deployment.md` for the complete MongoDB Atlas, Render, and Vercel runbook, production environment variables, health checks, end-to-end verification checklist, and rollback guidance. Production-specific app URLs and secrets must be supplied by the account owner rather than committed to source control.

`render.yaml` is provided for the backend service and `client/vercel.json` for the Vite frontend SPA.

## AI development experience

CodeZero was used as an architecture and implementation collaborator across the project lifecycle: first to analyze the empty repository and produce a reviewable technical design, then to revise the plan around a single `/api/stats` endpoint, security requirements, validation/error handling, tests, documentation, and deployment. During implementation, independent verification caught an incomplete client scaffold and missing server manifest; those were repaired before continuing.

Key lessons from this build:

- Define the API/error/key contract before writing pages, so frontend and backend status strings stay aligned.
- Scope every database query to the authenticated user in the service layer, and test cross-user access explicitly.
- Keep analytics behind one endpoint when the dashboard needs a coherent snapshot.
- Treat tests as executable architecture documentation: the backend suite verifies auth, rate-limit-adjacent auth behavior, ownership, invalid identifiers/statuses, and aggregation shape, while React Testing Library verifies the form and card contracts.
- Document production trade-offs honestly, including the localStorage JWT choice in this assessment-scale deployment and the need for account-owned secrets during deployment.

## Screenshots

Screenshots should be captured from the deployed application after the owner completes the checks in `docs/deployment.md`. Suggested captures: login, Kanban dashboard with deadline/follow-up panels, applications list with filters, application form, and analytics dashboard.
