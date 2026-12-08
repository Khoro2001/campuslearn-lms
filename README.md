# CampusLearn

**A learning management system for a university: students enrol in courses and follow their topics and deadlines, lecturers run their courses and class lists, and administrators see the whole campus.**

It is built as small services: a React frontend, an authentication service and a course service in Node.js, all sharing one SQL Server database. The database rules (unique emails and course codes, valid roles, course levels and enrolment states, foreign keys between users, courses, topics and enrolments) live in the schema itself.

🔗 **Live demo:** https://khoro2001.github.io/campuslearn-web-appliction/

The live demo runs the real frontend in your browser against a copy of the seed data, so you can sign in as a student, lecturer or administrator and try everything. Changes stay in your browser.

![CampusLearn student dashboard](images/student-dashboard.png)

---

## What each role can do

| Role | Features |
|---|---|
| Student | Register, browse and search the course catalogue, enrol (refused when a course is full) and drop courses, see attendance, credits and grades, open a course to see its lessons, assignments, quizzes and due dates |
| Lecturer | See only their own courses, the class list for each with attendance flagged under 80%, create courses, publish lessons, assignments, quizzes and projects |
| Admin | Campus numbers (courses, students, lecturers, active enrolments, average attendance), enrolments by department, every user with what they teach or take, add lecturers and admins, archive any course |

## How it is built

```
Browser ──► nginx (frontend) ──┬──► auth-service   :3001  /api/auth/*
                               └──► course-service :3002  /api/courses/*
                                          │
                                          ▼
                                SQL Server 2022 (CampusLearnDB)
```

- **Auth service:** registration (students only; lecturers and admins are added by an admin), login with bcrypt-hashed passwords, JWT tokens, profile and user management.
- **Course service:** the catalogue, course detail with topics, enrolment and dropping with capacity checks, class lists, topic publishing and admin statistics. Every write checks the caller's role, and lecturers can only change their own courses.
- **Database:** four tables (Users, Courses, Topics, Enrollments) with constraints and indexes, seeded with 15 users, 10 courses, 41 topics and 43 enrolments. The database container builds and seeds itself on first start and keeps its data after that.
- **Security:** parameterised queries everywhere, Helmet headers, rate limiting, CORS locked to the frontend, input validation with Joi on every request.
- **Tests:** route tests for both services run against a fake database pool on every push (GitHub Actions), along with a production build of the frontend.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Services | Node.js 20, Express, Joi, JSON Web Tokens, bcrypt |
| Database | Microsoft SQL Server 2022, T-SQL |
| Infrastructure | Docker, Docker Compose, nginx |
| CI | GitHub Actions, Node's built-in test runner |
| Demo hosting | GitHub Pages |

## Folder structure

```
campuslearn-web-appliction/
├── frontend/                  # React app
│   ├── src/
│   │   ├── pages/             # Login, StudentHome, LecturerHome, AdminHome, CourseDetail
│   │   ├── demo/              # in-browser API and seed data for the live demo
│   │   ├── api.js             # calls the services (or the demo API)
│   │   └── ui.jsx             # shared components
│   ├── nginx.conf             # serves the app and routes /api to the services
│   └── Dockerfile
├── services/
│   ├── auth-service/          # /api/auth: register, login, profile, users
│   └── course-service/        # /api/courses: catalogue, enrolment, topics, stats
│       ├── routes/  config/  middleware/  tests/
│       └── Dockerfile
├── database/
│   ├── scripts/               # schema and seed data, run in order
│   ├── entrypoint.sh          # creates and seeds CampusLearnDB on first start
│   └── Dockerfile
├── docs/                      # built live demo (GitHub Pages)
├── docker-compose.yml         # database, both services and the frontend
└── .github/workflows/ci.yml
```

## Demo accounts

Every seeded account uses the password `password`: `alice.wong@campuslearn.com` (student), `dr.smith@campuslearn.com` (lecturer) and `admin@campuslearn.com` (admin).
