# InnoExpo — Project Expo Management System (MERN Stack)

A complete, responsive, full-stack **Project Expo Management System** built with **MongoDB Atlas**, **Express.js**, **React.js**, **Node.js**, and **Tailwind CSS**.

Students can form teams, register projects, upload deliverables, and revise submissions; faculty mentors review assigned projects and grade them on a 100-mark rubric; administrators manage users/roles, categories, mentor assignments, expo booth schedules, and public showcase publication.

---

## Project Folder Structure

```text
expo/
├── client/
│   ├── public/
│   └── src/
│       ├── components/        # Reusable UI components (Navbar, Sidebar, Forms, Cards, Tables, Modals)
│       ├── context/           # AuthContext (React Context API)
│       ├── hooks/             # Custom hooks (useAuth, useFetchData)
│       ├── pages/
│       │   ├── public/        # Home, About, Showcase, Project Detail, Login, Register
│       │   ├── student/       # Dashboard, My Projects, Create Project, Project Detail, Profile & Teams
│       │   ├── mentor/        # Dashboard, Assigned Projects, Reviews, Evaluations
│       │   └── admin/         # Dashboard, Users, Projects, Mentors, Categories, Schedules, Reports
│       ├── routes/            # ProtectedRoute with JWT & role guards
│       ├── services/          # Native Fetch API client (no Axios)
│       ├── utils/             # Constants, form/file validators, SweetAlert2 alerts
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/                # env.js (startup validation) & db.js (MongoDB Atlas connection)
│   ├── controllers/           # Auth, Project, Team, Mentor, Admin, Category, Schedule, Notification
│   ├── middleware/            # JWT auth/RBAC, Multer file upload validation, error & ObjectId middleware
│   ├── models/                # 12 Mongoose schemas
│   ├── routes/                # Express REST API routers
│   ├── services/              # Token, Notification, and Project hydration/access services
│   ├── tests/                 # Automated backend unit & route tests (node:test)
│   ├── uploads/               # Uploaded project deliverables (git-ignored)
│   ├── utils/                 # AppError, asyncHandler, and seed.js
│   ├── app.js
│   ├── server.js
│   └── .env.example
│
├── .gitignore
└── README.md
```

---

## Database Setup (MongoDB Compass & MongoDB Atlas)

### Option A: Local MongoDB with MongoDB Compass (Pre-configured)
`server/.env` is configured to use:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/project_expo_db
```
When you start the backend (`npm run dev` or `npm run dev --prefix server`), if no external `mongod` service is listening on port `27017`, `server/config/db.js` automatically starts a persistent local WiredTiger MongoDB server on `127.0.0.1:27017` (stored in `server/.mongodb-data/`).

Open **MongoDB Compass** and connect to:
```text
mongodb://127.0.0.1:27017/project_expo_db
```

### Option B: MongoDB Atlas Setup Instructions

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free **M0 Cluster**.
2. Under **Database Access**, create a database user with **Read and write to any database** permissions and save the username and password.
3. Under **Network Access**, add your current IP address (or `0.0.0.0/0` for development testing).
4. Click **Connect -> Drivers**, choose **Node.js**, and copy your SRV connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/project_expo_db?retryWrites=true&w=majority&appName=Cluster0
   ```
5. Paste the connection string into `server/.env` as `MONGODB_URI` (you can also paste that same URI into MongoDB Compass).

---

## Environment Variable Setup

### 1. Backend (`server/.env`)

Copy `server/.env.example` to `server/.env`:

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/project_expo_db
JWT_SECRET=replace_with_a_long_random_secret_string_at_least_32_characters
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE_MB=10
```

> **Security Note:** Never commit `.env` files to version control. `server/config/env.js` validates required variables (`MONGODB_URI`, `JWT_SECRET`) on startup and exits if any are missing.

### 2. Frontend (`client/.env` — optional in dev)

During local development, `client/vite.config.js` proxies `/api` requests directly to `http://127.0.0.1:5000`. If deploying separately, create `client/.env` from `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Running the Application

### 1. Install Dependencies

```bash
npm install --prefix server
npm install --prefix client
```

### 2. Seed Sample Data (Recommended for Demo)

```bash
npm run seed
```

To wipe and reseed from scratch:

```bash
npm run seed -- --reset
```

### 3. Start Backend & Frontend

Run both servers together from the project root:

```bash
npm run dev
```

Or open two separate terminals:

**Terminal 1 (Express API on port 5000):**
```bash
npm run dev --prefix server
```

**Terminal 2 (React Vite client on port 5173):**
```bash
npm run dev --prefix client
```

Visit **`http://localhost:5173`** in your browser.

---

## Seeded Demo Accounts & Testing Workflow

All seeded demo accounts use password: **`Password123!`**

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@expo.edu` | `Password123!` |
| **Mentor 1** | `mentor1@expo.edu` | `Password123!` |
| **Mentor 2** | `mentor2@expo.edu` | `Password123!` |
| **Student 1** | `student1@expo.edu` | `Password123!` |
| **Student 2** | `student2@expo.edu` | `Password123!` |
| **Student 3** | `student3@expo.edu` | `Password123!` |

### End-to-End Demo Walkthrough

1. **Student (`student1@expo.edu`)**:
   - Visit `/student/profile` to create/join a team and update academic profile details.
   - Visit `/student/projects/create` to submit a new project with tech stack and deliverables (`.pdf`, `.docx`, `.pptx`, `.zip`, `.png`, `.jpg`).
   - Check `/student/projects/:id` for mentor feedback and resubmit if status is `Revision Requested`.
2. **Admin (`admin@expo.edu`)**:
   - Visit `/admin/mentors` or `/admin/projects` to assign a faculty mentor to the submitted project (moves status to `Under Review`).
   - Visit `/admin/categories` to manage expo tracks and `/admin/users` to manage roles/accounts.
3. **Mentor (`mentor1@expo.edu`)**:
   - Visit `/mentor/assigned-projects` to inspect project details and download uploaded deliverables.
   - Visit `/mentor/reviews` to request revisions or approve the project (`Approved`).
   - Visit `/mentor/evaluations` to score the approved project across the 100-mark rubric (`Innovation 20`, `Technical Implementation 25`, `Problem Solving 20`, `Presentation 20`, `Documentation 15` -> status `Evaluated`).
4. **Admin Showcase & Scheduling (`admin@expo.edu`)**:
   - Visit `/admin/schedules` to assign an expo date, time, venue, and unique booth number.
   - Visit `/admin/projects` to publish (and optionally feature) the project (`Published`).
   - Visit `/` and `/projects` as a public visitor to browse, search, filter, and inspect the published project!

---

## Mongoose Collections (12 Schemas)

| Model | Collection | Key Fields & Relationships |
|---|---|---|
| `User` | `users` | `name`, `email`, `password` (bcrypt), `role`, `phone`, `isActive` |
| `StudentProfile` | `studentprofiles` | `userId` -> `User`, `registrationNumber`, `department`, `semester` |
| `MentorProfile` | `mentorprofiles` | `userId` -> `User`, `department`, `specialization` |
| `Team` | `teams` | `teamName`, `leader` -> `User`, `members` -> `[User]` |
| `Category` | `categories` | `name`, `description` |
| `Project` | `projects` | `title`, `abstract`, `description`, `category` -> `Category`, `technologyStack`, `team` -> `Team`, `studentId` -> `User`, `mentorId` -> `User`, `files` -> `[ProjectFile]`, `status`, `isFeatured` |
| `ProjectFile` | `projectfiles` | `projectId` -> `Project`, `originalName`, `storedName`, `fileType`, `fileSize`, `filePath` |
| `MentorAssignment` | `mentorassignments` | `projectId` -> `Project`, `mentorId` -> `User`, `assignedAt` |
| `Review` | `reviews` | `projectId` -> `Project`, `mentorId` -> `User`, `feedback`, `revisionComments`, `reviewStatus`, `reviewedAt` |
| `Evaluation` | `evaluations` | `projectId` -> `Project`, `mentorId` -> `User`, 5 rubric criteria, auto-computed `totalScore`, `remarks` |
| `Notification` | `notifications` | `userId` -> `User`, `title`, `message`, `isRead`, `createdAt` |
| `ExpoSchedule` | `exposchedules` | `projectId` -> `Project`, `date`, `time`, `venue`, `boothNumber` |

---

## REST API Reference

- **Auth (`/api/auth`)**: `POST /register`, `POST /login`, `GET /me`, `PUT /profile`
- **Projects (`/api/projects`)**: `GET /` (public showcase), `GET /my-projects`, `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id`, `POST /:id/files`, `DELETE /:id/files/:fileId`
- **Files (`/api/files`)**: `GET /:id/download`
- **Teams (`/api/teams`)**: `POST /`, `GET /my-teams`, `GET /available`, `GET /students`, `POST /join`, `POST /:id/members`
- **Student (`/api/student`)**: `GET /dashboard`
- **Mentor (`/api/mentor`)**: `GET /dashboard`, `GET /assigned-projects`, `GET /reviews`, `GET /evaluations`, `POST /projects/:id/feedback`, `PUT /projects/:id/status`, `POST /projects/:id/evaluate`
- **Admin (`/api/admin`)**: `GET /dashboard`, `GET /users`, `PUT /users/:id/role`, `GET /mentors`, `POST /assign-mentor`, `GET /projects`, `PUT /projects/:id/publish`, `PUT /projects/:id/status`, `GET /reports`
- **Categories (`/api/categories`)**: `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`
- **Schedules (`/api/schedules`)**: `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`
- **Notifications (`/api/notifications`)**: `GET /`, `PUT /read-all`, `PUT /:id/read`

---

## 15 React Evaluation Requirements Verification Matrix

| # | Requirement | Where Implemented |
|---:|---|---|
| 1 | **Multiple Components** | 17 reusable components in `client/src/components/` (`Navbar`, `Sidebar`, `DashboardLayout`, `Footer`, `DashboardCard`, `ProjectCard`, `ProjectTable`, `LoginForm`, `RegisterForm`, `ProjectForm`, `FileUpload`, `StatusBadge`, `EvaluationForm`, `LoadingSpinner`, `ErrorMessage`, `Modal`, `Pagination`) + `ProtectedRoute` |
| 2 | **Responsive Web Design** | Mobile-first Tailwind breakpoints (`sm:`, `md:`, `lg:`, `xl:`), collapsible `Sidebar` drawer, hamburger `Navbar`, responsive grid cards & `overflow-x-auto` tables |
| 3 | **Tailwind CSS** | `client/tailwind.config.js`, `client/src/index.css` custom design tokens (`brand`, `accent`), utility classes (`btn-primary`, `card-surface`, `input-field`) |
| 4 | **Fetch API** | Exclusively native `fetch()` in `client/src/services/api.js` (JSON, multipart `FormData`, protected blob file downloads — zero Axios) |
| 5 | **Error Handling** | Backend centralized `errorMiddleware.js` (Mongoose, Multer, JWT, 404/401/403/409/500) + Frontend `ErrorMessage.jsx` & SweetAlert2 alerts in `client/src/utils/alerts.js` |
| 6 | **Props and State** | Props passed across cards, tables, forms, modals, pagination; `useState` used for inputs, loading, search/filter controls, modals, and file lists |
| 7 | **Conditional Rendering** | Role-specific menus/routes, auth-aware `Navbar`, status-driven `StatusBadge`, revision alert banners, edit guards, loading/empty/error states |
| 8 | **React Router & Protected Routes** | All public, student, mentor, and admin routes configured in `client/src/App.jsx` with `client/src/routes/ProtectedRoute.jsx` |
| 9 | **Forms & Validation** | Client validators (`client/src/utils/validators.js`) + server validation across login, registration, profile, project, team, review, evaluation, category, and schedule forms |
| 10 | **Hooks / Context API** | `AuthContext.jsx` + `useAuth.js`, `useFetchData.js`, plus `useState`, `useEffect`, `useContext`, `useCallback`, `useNavigate`, `useParams`, `useLocation`, `useSearchParams` |
| 11 | **REST API** | Modular Express routers & controllers under `server/routes/` and `server/controllers/` |
| 12 | **Environment Variables** | `server/.env.example`, `server/config/env.js` startup validation, `.gitignore` excluding `.env` |
| 13 | **MongoDB** | Full persistence across users, profiles, teams, projects, files, assignments, reviews, evaluations, categories, notifications, schedules |
| 14 | **MongoDB Atlas** | `server/config/db.js` connecting via `MONGODB_URI` with connection diagnostics |
| 15 | **Mongoose Schemas** | 12 structured schemas in `server/models/` with refs, enums, min/max validators, timestamps, and pre-validate hooks |
