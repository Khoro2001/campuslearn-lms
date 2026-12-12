# CampusLearn

A learning management system for a university: lecturers publish course material, set assignments, quizzes and timed tests, and mark them. Students work through lessons, hand in work, write tests and follow their marks. Administrators manage people, courses and enrolments.

**Live demo:** https://khoro2001.github.io/campuslearn-lms/
The demo runs the real application code in your browser and loads a sample university. Pick a student, lecturer or administrator account on the sign-in page (password `Demo1234`). Your changes stay on your device, and "Reset the demo" starts again.

## What it does

**Students**
- Work through modules and lessons written in Markdown, with code examples, videos and further reading. Lessons can be ticked off, and progress is tracked per course.
- Hand in assignments with up to five files. If the lecturer allows late work, it loses a set percentage per day.
- Take quizzes and timed tests. The timer runs on the server, answers save as you type and survive a refresh, and work is submitted automatically when time is up.
- See marks, feedback, the course mark so far and the pass or distinction band.
- Read announcements, ask questions in course discussions and use a calendar of deadlines and test dates.

**Lecturers**
- Build courses from modules and lessons. Modules can unlock on a date.
- Set assignments with instructions and marking criteria, total marks, a due date, and late work allowed or refused with a penalty per day. Mark submissions with feedback.
- Build tests from six question types: one answer, several answers (with partial credit), true or false, short answer, number with tolerance, and essay. Tests can have opening and closing times, a time limit, a set number of attempts, shuffled questions and a pass mark, and you choose when students see the answers. Essays and short answers can be marked by hand.
- See each test's results, how each question went, a weighted gradebook with CSV export, and a list of students at risk: low marks, missed deadlines, little progress or no recent activity.
- Post announcements, pin, lock and moderate discussions, and mark the best answer.

**Administrators**
- Add, edit and deactivate people, change roles and reset passwords.
- Create courses, assign lecturers, and publish or archive courses.
- Import people and enrolments from CSV files. Each row is checked separately, and problems are listed.
- View campus-wide figures and an audit log of every change.

The sample university has 30 real lessons across Python programming, database systems, data engineering and web development, with 24 students and a term's worth of submissions, attempts, marks and discussions.

## How it is built

The business rules live in one package, `core`, and do not depend on where data is stored. They run in three places:
- On the **API** server against **SQL Server**.
- In the tests against an in-memory store and against a real SQL Server.
- In the browser for the demo.

The API's routes and the web client's calls come from the same route table, so they cannot drift apart.

Every rule is enforced in `core`, not in the screens. For example:
- A student can open only courses they are enrolled in.
- A test cannot be started before it opens or after its attempts are used.
- Answers sent after the deadline plus 30 seconds of grace are refused.
- Correct answers never leave the server before they are allowed to be shown.
- A question cannot be changed after students have attempted it.

## Tech stack

| Part | Technology |
|---|---|
| Business rules | JavaScript (ES modules), bcryptjs |
| API | Node.js 20, Express, JSON Web Tokens, Helmet, rate limiting |
| Database | Microsoft SQL Server 2022 (T-SQL schema with constraints, foreign keys and reporting views) |
| Web app | React 18, React Router, Vite, Tailwind CSS, marked + DOMPurify for Markdown |
| Tests | Vitest, Supertest, an end-to-end HTTP check, Playwright |
| Delivery | GitHub Actions (tests against a SQL Server service container), Docker, GitHub Pages for the demo |

## Folder structure

```
campuslearn-lms/
├── core/                       # business rules shared by the API, the tests and the demo
│   ├── src/
│   │   ├── service/            # accounts, courses, assignments, quizzes, community, grades, dashboards
│   │   ├── store/              # memory.js (tests and demo) and mssql.js (SQL Server)
│   │   ├── routes.js           # the route table used by the API and the web client
│   │   └── schema.js, csv.js, validate.js, errors.js
│   ├── seed/
│   │   ├── content/            # lesson material in Markdown, one folder per course
│   │   └── catalogue.js, index.js   # the sample university
│   └── test/                   # rules tested in memory and on SQL Server
├── api/
│   ├── src/                    # Express app, database setup, server
│   └── test/                   # API tests and the end-to-end HTTP check
├── web/
│   └── src/
│       ├── pages/              # dashboards, course, lesson, assignment, quiz, test builder, attempt,
│       │                       # discussion, calendar, profile and admin pages
│       └── api.js, auth.jsx, ui.jsx, md.jsx
├── database/scripts/           # 01-schema.sql, 02-reporting-views.sql
├── docs/                       # the published demo (GitHub Pages)
├── .github/workflows/ci.yml
├── Dockerfile
└── docker-compose.yml          # SQL Server and the app together
```
