# InternTrack – Internship & Job Application Tracker

InternTrack is a full-stack MERN application designed to help students organize and manage their internship and job applications in one place. It provides a centralized dashboard to track application progress, manage deadlines, schedule follow-ups, and visualize application statistics.

The project was developed using the **Code0 VS Code extension** as the primary AI-assisted development tool, with ChatGPT used alongside it for technical discussions, understanding, and documentation support.

**GitHub Repository:** https://github.com/Sivaranjani-Chinnadurai/interntrack

---

## 1. Features and Functionality

### User Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected application routes.
- User-specific application data.
- Login rate limiting.

### Application Management
- Create, view, update, and delete internship/job applications.
- Store company name, job role, application link, status, applied date, deadline, follow-up date, compensation, and notes.
- Search applications.
- Filter applications by status.
- Sort and paginate application records.

### Kanban Board
- Visualize applications using a Kanban board.
- Drag and drop applications between statuses.
- Automatically persist status changes.

Available statuses:
- Wishlist
- Applied
- Interview
- Offer
- Rejected

### Dashboard and Analytics
- View total applications.
- Track applications by status.
- View monthly application activity.
- Analyze application statistics using charts.
- View response-rate information.

### Reminders
- Identify upcoming application deadlines.
- Highlight follow-ups that are due.
- Keep track of important application dates.

### Validation and Error Handling
- Input validation using Joi.
- Backend error-handling middleware.
- Authentication and authorization checks.
- User ownership checks for application records.
- Frontend loading, empty, and error states.

---

## 2. Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| API Communication | Axios |
| Drag and Drop | dnd-kit |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | Joi |
| Testing | Jest, Supertest, React Testing Library |
| AI Development | Code0 VS Code Extension, ChatGPT |

---

## 3. Application Architecture

InternTrack follows a client-server architecture using the MERN stack.

```text
                 USER
                   |
                   v
          REACT FRONTEND
           (Vite + React)
                   |
                   | HTTP Requests
                   | Axios
                   v
          NODE.JS + EXPRESS
              BACKEND
                   |
          -------------------
          |        |        |
          v        v        v
       Routes  Middleware  Controllers
                            |
                            v
                       MONGOOSE
                            |
                            v
                      MONGODB ATLAS
```

### Architecture Overview

**Frontend**
- Provides the user interface.
- Handles navigation, forms, application tracking, Kanban interactions, and analytics.
- Communicates with backend APIs using Axios.

**Backend**
- Handles authentication and application-related API requests.
- Validates incoming data.
- Applies authentication and authorization middleware.
- Performs database operations through Mongoose.

**Database**
- MongoDB Atlas stores user and application information.
- Mongoose models define the database structure.
- User ownership checks ensure that users can access only their own application records.

---

## 4. Project Structure

The project is organized into separate frontend and backend applications.

```text
interntrack/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── ...
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── docs/
│   ├── screenshots/
│   ├── ai-log.md
│   ├── architecture-plan.md
│   └── deployment.md
│
├── .gitignore
├── package.json
└── README.md
```

---

## 5. Setup and Installation

### Prerequisites

Install the following:

- Node.js (version 18 or higher)
- npm
- Git
- MongoDB Atlas account

### Step 1: Clone the repository

```bash
git clone https://github.com/Sivaranjani-Chinnadurai/interntrack.git
cd interntrack
```

### Step 2: Install dependencies

Install root dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
npm install --prefix server
```

Install frontend dependencies:

```bash
npm install --prefix client
```

### Step 3: Configure environment variables

Create the backend environment file:

```powershell
Copy-Item server/.env.example server/.env
```

Create the frontend environment file:

```powershell
Copy-Item client/.env.example client/.env
```

Configure `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Replace the example values with your own configuration. Never commit actual credentials or `.env` files to GitHub.

### Step 4: Configure MongoDB Atlas

1. Create a MongoDB Atlas account.
2. Create a cluster.
3. Create a database user.
4. Configure Network Access to allow your development IP address.
5. Copy the MongoDB connection string.
6. Add it to `MONGO_URI` in `server/.env`.

---

## 6. Running the Application

Run the backend and frontend in separate terminals.

### Start the Backend

```bash
cd server
npm run dev
```

Backend URL:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

### Start the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Frontend URL:

`http://localhost:5173`

Open the frontend URL in your browser to use InternTrack.

---

## 7. Screenshots

The following screenshots demonstrate the application's main features.

### Dashboard

![InternTrack Dashboard](docs/screenshots/dashboard.png)

### Kanban Board

![InternTrack Kanban Board](docs/screenshots/kanban-board.png)

### Application Form

![InternTrack Application Form](docs/screenshots/application-form.png)

### Analytics Dashboard

![InternTrack Analytics](docs/screenshots/analytics.png)

---

## 8. Testing

Testing was performed on both the backend and frontend.

### Backend Tests

Run:

```bash
cd server
npm test
```

Verified areas include:
- User registration and login.
- Duplicate email handling.
- Incorrect password handling.
- Invalid and expired JWT handling.
- Input validation.
- Application creation, retrieval, updating, and deletion.
- Cross-user access prevention.
- Invalid application IDs and statuses.
- Dashboard statistics API.

**Result: 12 tests passed.**

### Frontend Tests

Run:

```bash
cd client
npm test
```

Frontend component tests cover application forms and application cards.

**Result: 2 tests passed.**

### Production Build

Run:

```bash
npm run build
```

This command builds the frontend from the project root.

---

## 9. AI-Assisted Development Experience – Code0

Code0, the AI-powered VS Code extension provided for this assessment, was used as the primary development assistant throughout the development of InternTrack.

The development process involved planning the application, defining its architecture, organizing implementation tasks, developing the backend and frontend, integrating MongoDB, and testing the completed workflows.

ChatGPT was also used alongside Code0 for technical discussions, understanding implementation concepts, troubleshooting guidance, and documentation preparation.

### Specific Code0 Development Activities

| No. | Development Task | How Code0 Was Used | Verification and Outcome |
|---|---|---|---|
| 1 | Project planning and architecture | Used Code0 to analyze the project requirements, prepare the architecture plan, define the application structure, and organize implementation tasks. | Reviewed the proposed architecture and task breakdown before implementation. Established a clear development structure. |
| 2 | Backend and authentication | Used Code0 to develop the Express backend, authentication flow, JWT middleware, password hashing, and protected API routes. | Tested registration, login, invalid credentials, token validation, and protected endpoints. |
| 3 | Database integration and application APIs | Used Code0 to implement Mongoose models, MongoDB integration, application CRUD operations, validation, and user-specific data access. | Connected the application to MongoDB Atlas and tested application creation, updating, retrieval, deletion, and authorization. |
| 4 | React frontend and application tracking | Used Code0 to develop the React interface, authentication pages, application forms, Kanban board, filtering, reminders, and dashboard analytics. | Ran the frontend and tested navigation, application management, drag-and-drop status updates, and dashboard functionality. |
| 5 | Testing and refinement | Used Code0 to assist with test implementation, debugging, error handling, and frontend/backend refinement. | Executed backend and frontend test suites and manually tested the major application workflows. |

### Overall AI Development Experience

Using Code0 throughout the project helped organize the development process and accelerate the implementation of a complete MERN application.

It provided assistance across architecture planning, backend development, database integration, frontend implementation, and testing.

The generated implementation was validated through automated tests and practical application workflows. The project also provided an opportunity to understand how the different components of a full-stack application work together.

No major development challenges were encountered during the project.

---

## 10. Current Project Status and Limitations

- The application runs locally with MongoDB Atlas.
- Backend and frontend functionality have been implemented.
- Automated backend and frontend tests have been executed successfully.
- Production deployment to a public hosting provider has not yet been completed.
- The application currently requires local environment configuration to run.

---

## 11. Future Enhancements

- Deploy the frontend and backend to cloud hosting platforms.
- Add email notifications for upcoming deadlines.
- Add resume and document management.
- Provide more detailed application analytics.
- Add calendar integration.

---

## 12. Author

**Sivaranjani C.**

B.Tech – Artificial Intelligence and Data Science

KPR Institute of Engineering and Technology

GitHub: https://github.com/Sivaranjani-Chinnadurai

---

**Project:** InternTrack  
**Technology:** MERN Stack  
**AI Development Tool:** Code0 VS Code Extension  
**Purpose:** Frigga Cloud Software Developer Intern Assessment
