// The sample university: people, courses, assessments and questions.
// Dates are given in days relative to the moment the data is created, so the demo always looks current.

export const PASSWORD = 'Demo1234';

export const STAFF = [
  { key: 'admin', email: 'admin@campuslearn.ac.za', role: 'admin', title: null, firstName: 'Zanele', lastName: 'Dube', department: 'Academic Administration' },
  { key: 'nkosi', email: 'thabo.nkosi@campuslearn.ac.za', role: 'lecturer', title: 'Dr', firstName: 'Thabo', lastName: 'Nkosi', department: 'Computer Science', bio: 'Teaches programming and software engineering. Research interests: computing education and automated feedback.' },
  { key: 'naidoo', email: 'sarah.naidoo@campuslearn.ac.za', role: 'lecturer', title: 'Prof', firstName: 'Sarah', lastName: 'Naidoo', department: 'Information Systems', bio: 'Database systems and data governance. Fifteen years in banking IT before joining the university.' },
  { key: 'vdmerwe', email: 'pieter.vandermerwe@campuslearn.ac.za', role: 'lecturer', title: 'Dr', firstName: 'Pieter', lastName: 'van der Merwe', department: 'Data Science', bio: 'Data engineering and cloud data platforms.' },
  { key: 'mokoena', email: 'lerato.mokoena@campuslearn.ac.za', role: 'lecturer', title: 'Ms', firstName: 'Lerato', lastName: 'Mokoena', department: 'Computer Science', bio: 'Web development and user experience design.' },
  { key: 'botha', email: 'johan.botha@campuslearn.ac.za', role: 'lecturer', title: 'Mr', firstName: 'Johan', lastName: 'Botha', department: 'Data Science', bio: 'Machine learning engineer, part-time lecturer.' }
];

export const STUDENT_NAMES = [
  ['Naledi', 'Khumalo'], ['Sipho', 'Dlamini'], ['Ayesha', 'Patel'], ['Johan', 'Pretorius'], ['Lindiwe', 'Sithole'],
  ['Kagiso', 'Molefe'], ['Megan', 'Fourie'], ['Tshepo', 'Mabena'], ['Zinhle', 'Ngcobo'], ['Ruan', 'Venter'],
  ['Anele', 'Mthembu'], ['Priya', 'Govender'], ['Thato', 'Ramaphosa'], ['Chloé', 'du Plessis'], ['Mpho', 'Letsoalo'],
  ['Bongani', 'Zulu'], ['Fatima', 'Ismail'], ['Lwazi', 'Ndlovu'], ['Keabetswe', 'Modise'], ['Daniel', 'Kruger'],
  ['Nomvula', 'Shabalala'], ['Ethan', 'Naidu'], ['Refilwe', 'Maseko'], ['Sibusiso', 'Cele']
];

export const COURSES = [
  {
    code: 'CS101', title: 'Introduction to Programming with Python', lecturer: 'nkosi', department: 'Computer Science', credits: 16,
    level: 'Undergraduate', term: 'Semester 1, 2026', capacity: 120, schedule: 'Mon & Wed 08:00–09:30', location: 'Lecture Hall B2',
    summary: 'Variables, decisions, loops and functions in Python, with weekly labs and automatic feedback.',
    description: 'A first course in programming for students with no prior experience. You will learn to break problems into steps, express them in Python, and test that your code works.\n\n**Outcomes**\n- Write programs that read input, make decisions and repeat work\n- Structure code into functions and test them\n- Read error messages and debug systematically\n\n**Assessment**: three labs (30%), two quizzes (20%), a test (20%) and a final exam (30%, written in the exam period).',
    modules: [
      { title: 'Getting started', summary: 'What programming is, and your first Python programs.', unlockDays: -42 },
      { title: 'Variables, types and expressions', summary: 'Storing values and calculating with them.', unlockDays: -35 },
      { title: 'Making decisions', summary: 'Conditions, if statements and validating input.', unlockDays: -28 },
      { title: 'Loops', summary: 'Repeating work with while and for.', unlockDays: -14 },
      { title: 'Functions', summary: 'Reusable, testable code.', unlockDays: 6 }
    ]
  },
  {
    code: 'DB201', title: 'Database Systems', lecturer: 'naidoo', department: 'Information Systems', credits: 16,
    level: 'Undergraduate', term: 'Semester 1, 2026', capacity: 90, schedule: 'Tue 10:00–12:00, Thu 14:00–15:00', location: 'Lab 3.12',
    summary: 'Relational design, SQL from SELECT to window functions, normalisation, transactions and indexing on SQL Server.',
    description: 'How relational databases store, protect and serve data. The course is hands-on: every week you write SQL against a real SQL Server database.\n\n**Outcomes**\n- Design a normalised schema from requirements and draw its ERD\n- Write correct, readable SQL for reporting questions\n- Explain transactions, isolation and indexes, and use them\n\n**Assessment**: design assignment (15%), SQL reporting assignment (20%), quizzes (15%), midterm test (20%), final exam (30%).',
    modules: [
      { title: 'The relational model', summary: 'Tables, keys, constraints and data types.', unlockDays: -42 },
      { title: 'Querying with SQL', summary: 'SELECT, filtering, sorting and joins.', unlockDays: -35 },
      { title: 'Aggregation and reporting', summary: 'GROUP BY, HAVING and building reports.', unlockDays: -24 },
      { title: 'Database design', summary: 'Normalisation and ERDs.', unlockDays: -14 },
      { title: 'Transactions and performance', summary: 'ACID, concurrency and indexes.', unlockDays: -2 }
    ]
  },
  {
    code: 'DE301', title: 'Data Engineering Fundamentals', lecturer: 'vdmerwe', department: 'Data Science', credits: 20,
    level: 'Undergraduate', term: 'Semester 1, 2026', capacity: 60, schedule: 'Fri 09:00–12:00', location: 'Data Lab 1',
    summary: 'Pipelines, idempotent loads, dimensional modelling, data quality and orchestration.',
    description: 'How data gets from source systems to trustworthy dashboards. Prerequisite: DB201.\n\n**Outcomes**\n- Design batch pipelines that can be safely re-run\n- Model data as star schemas with slowly changing dimensions\n- Build data quality gates and schedule pipelines with an orchestrator\n\n**Assessment**: design brief (20%), modelling project (30%), quiz (10%), test (40%).',
    modules: [
      { title: 'Pipelines', summary: 'What data engineers build; ETL, ELT and idempotency.', unlockDays: -40 },
      { title: 'Modelling for analytics', summary: 'Star schemas and slowly changing dimensions.', unlockDays: -20 },
      { title: 'Data quality and operations', summary: 'Data tests, quality gates and orchestration.', unlockDays: -3 }
    ]
  },
  {
    code: 'WD201', title: 'Web Development Fundamentals', lecturer: 'mokoena', department: 'Computer Science', credits: 12,
    level: 'Undergraduate', term: 'Semester 1, 2026', capacity: 80, schedule: 'Wed 13:00–16:00', location: 'Lab 2.04',
    summary: 'Semantic HTML, responsive CSS, JavaScript and talking to APIs.',
    description: 'Build accessible, responsive web pages and make them interactive.\n\n**Assessment**: profile page project (40%), quiz (20%), final project (40%).',
    modules: [
      { title: 'Structure and style', summary: 'HTML and CSS layout.', unlockDays: -21 },
      { title: 'Interactivity', summary: 'The DOM, events and HTTP APIs.', unlockDays: -7 }
    ]
  },
  {
    code: 'AI301', title: 'Introduction to Machine Learning', lecturer: null, department: 'Data Science', credits: 20,
    level: 'Undergraduate', term: 'Semester 2, 2026', capacity: 60, schedule: 'To be confirmed', location: null, status: 'draft',
    summary: 'Supervised learning, model evaluation and responsible AI. Opens in semester 2.',
    description: 'Draft course: waiting for a lecturer to be assigned and the content to be built.', modules: []
  },
  {
    code: 'CS100', title: 'Computer Literacy (2025)', lecturer: 'nkosi', department: 'Computer Science', credits: 8,
    level: 'Undergraduate', term: 'Semester 2, 2025', capacity: 200, schedule: 'Archived', location: null, status: 'archived',
    summary: 'Last year’s computer literacy course, kept for records.', description: 'Archived.', modules: []
  }
];

// Assignments. due: days from now.
export const ASSIGNMENTS = {
  CS101: [
    { title: 'Lab 1: Receipt printer', module: 1, due: -30, points: 20, weight: 10, submissionType: 'both',
      instructions: 'Complete the lab task in **Your first program**. Submit `receipt.py` and paste one example run in the text box.\n\n**Marking (20)**: correct output and formatting (10), uses `float()` and an f-string to two decimals (5), clear variable names and a comment (5).' },
    { title: 'Lab 2: Grade calculator', module: 3, due: -9, points: 30, weight: 10, submissionType: 'both',
      instructions: 'Complete the lab task in **Validating input**. Submit `grade.py` and a table of your boundary tests (input, expected, actual).\n\n**Marking (30)**: correct bands including the supplementary range (12), handles non-numbers and out-of-range input (8), boundary test table (6), code quality (4). Late work loses 10% per day.' },
    { title: 'Lab 3: Functions and tests', module: 5, due: 10, points: 30, weight: 10, submissionType: 'file',
      instructions: 'Complete the lab task in **Testing your functions**. Submit `marks.py` and `test_marks.py` (a zip is fine).\n\n**Marking (30)**: each function correct (3 × 6), tests cover boundaries and the empty list (8), docstrings (4).' }
  ],
  DB201: [
    { title: 'Design assignment: library ERD', module: 1, due: -20, points: 50, weight: 15, submissionType: 'both',
      instructions: 'A small community library lends books to members. A book can have several copies and several authors; a member can borrow up to five copies at a time, and returns can be late.\n\n1. Draw an ERD (crow’s-foot notation) with all keys and cardinalities.\n2. Write the `CREATE TABLE` statements, with primary keys, foreign keys and at least three `CHECK` or `UNIQUE` constraints that enforce the rules.\n\nSubmit a PDF of the ERD and a `.sql` file.' },
    { title: 'SQL reporting assignment', module: 3, due: 5, points: 20, weight: 20, submissionType: 'both',
      instructions: 'Answer the five questions in **Lab: a results report**. Paste each query in the text box with a one-line explanation, and attach screenshots of the results.' }
  ],
  DE301: [
    { title: 'Pipeline design brief', module: 1, due: -12, points: 40, weight: 20, submissionType: 'both',
      instructions: 'A retailer exports orders from its point-of-sale system every night as CSV files that sometimes arrive late or twice. Write a two-page design for a pipeline that loads them into a warehouse.\n\nCover: bronze/silver/gold layers, how loads stay idempotent (duplicate and late files), the watermark, three data-quality tests that would stop publishing, and how you would backfill a month.' },
    { title: 'Modelling project: student success star schema', module: 2, due: 14, points: 60, weight: 30, submissionType: 'file',
      instructions: 'Design a star schema that lets the faculty analyse lesson completion, submissions and marks by student, course, programme and week.\n\nDeclare the grain of each fact table, list every dimension with its attributes, show which dimension needs Type 2 history and why, and include the SQL to create the tables. Submit a PDF and a `.sql` file.' }
  ],
  WD201: [
    { title: 'Project 1: Responsive profile page', module: 1, due: 8, points: 40, weight: 40, submissionType: 'both',
      instructions: 'Build a one-page professional profile with semantic HTML and CSS grid or flexbox. It must work from 360 px to 1440 px wide, have a contact form with labels, and pass the browser’s accessibility checker with no errors.\n\nSubmit a link to the page (GitHub Pages is fine) and a zip of the code.' }
  ]
};

// Quizzes and tests. opens/closes: days from now. Question answers use option ids.
const tf = (prompt, answer, points = 1, explanation) => ({ type: 'truefalse', prompt, answer, points, explanation });
const one = (prompt, options, answer, points = 1, explanation) => ({ type: 'single', prompt, options: options.map((text, i) => ({ id: 'abcdef'[i], text })), answer, points, explanation });
const many = (prompt, options, answer, points = 2, explanation) => ({ type: 'multiple', prompt, options: options.map((text, i) => ({ id: 'abcdef'[i], text })), answer, points, explanation });
const short = (prompt, answer, points = 1, explanation) => ({ type: 'short', prompt, answer, points, explanation });
const numeric = (prompt, value, tolerance = 0, points = 1, explanation) => ({ type: 'numeric', prompt, answer: { value, tolerance }, points, explanation });
const essay = (prompt, points = 5) => ({ type: 'essay', prompt, points });

export const QUIZZES = {
  CS101: [
    { title: 'Quiz 1: Python basics', kind: 'quiz', module: 2, opens: -32, closes: -24, timeLimitMin: 20, attemptsAllowed: 2, weight: 10, showAnswers: 'after_close', shuffleQuestions: true,
      description: 'Covers modules 1 and 2. Two attempts; your best counts.',
      questions: [
        one('What does `input()` return?', ['An int', 'A string', 'Whatever type the user typed', 'A float'], 'b', 1, 'input() always returns a string; convert it with int() or float().'),
        numeric('What is the value of `17 // 5`?', 3, 0, 1, '// is floor division.'),
        numeric('What is the value of `17 % 5`?', 2, 0, 1, '% gives the remainder.'),
        one('Which name is a valid Python variable?', ['2nd_mark', 'student-count', 'student_count', 'class'], 'c', 1, 'Names cannot start with a digit, contain hyphens or be keywords.'),
        tf('`"Age: " + 19` runs without an error.', false, 1, 'You cannot add a str and an int; use an f-string.'),
        short('Which built-in function gives the number of characters in a string?', ['len', 'len()'], 1)
      ] },
    { title: 'Quiz 2: Decisions and loops', kind: 'quiz', module: 4, opens: -5, closes: 4, timeLimitMin: 25, attemptsAllowed: 2, weight: 10, showAnswers: 'after_close', shuffleQuestions: true,
      description: 'Covers modules 3 and 4.',
      questions: [
        one('What does `range(2, 10, 3)` produce?', ['2, 5, 8', '2, 5, 8, 11', '3, 6, 9', '2, 4, 6, 8'], 'a', 1, 'Start 2, step 3, stop before 10.'),
        one('A mark of 75 is entered. What prints?\n\n```python\nif mark >= 50:\n    print("Pass")\nelif mark >= 75:\n    print("Distinction")\n```', ['Pass', 'Distinction', 'Pass and Distinction', 'Nothing'], 'a', 2, 'Only the first true branch runs, so the stricter test must come first.'),
        many('Which statements end or skip part of a loop?', ['break', 'continue', 'pass', 'return (inside a function)'], ['a', 'b', 'd'], 2, 'pass does nothing.'),
        tf('`0 <= mark <= 100` is valid Python.', true, 1, 'Python supports chained comparisons.'),
        numeric('How many times does `for i in range(5): for j in range(3): print(i, j)` print?', 15, 0, 1),
        short('Which exception does `int("abc")` raise?', ['ValueError'], 1)
      ] },
    { title: 'Test 1', kind: 'test', module: 4, opens: 12, closes: 13, timeLimitMin: 45, attemptsAllowed: 1, weight: 20, showAnswers: 'after_close', shuffleQuestions: false,
      description: 'Covers modules 1–4. One attempt, 45 minutes, closed book. Make sure your connection is stable before you start: the timer keeps running if you leave the page.',
      questions: [
        one('Which loop is best for "keep asking until the input is valid"?', ['for', 'while', 'range', 'if'], 'b', 2),
        numeric('What is `2 ** 3 + 10 % 4`?', 10, 0, 2),
        tf('`round(2.5)` gives 3 in Python.', false, 2, 'Python rounds halves to the nearest even number (banker’s rounding), so round(2.5) is 2.'),
        many('Which of these are bool values in Python?', ['True', 'true', 'False', '0'], ['a', 'c'], 2),
        essay('Explain the difference between `=` and `==`, with an example of a bug caused by mixing them up.', 4)
      ] }
  ],
  DB201: [
    { title: 'Quiz 1: Keys and SELECT', kind: 'quiz', module: 2, opens: -24, closes: -15, timeLimitMin: 20, attemptsAllowed: 2, weight: 7.5, showAnswers: 'after_close', shuffleQuestions: true,
      description: 'Covers modules 1 and 2.',
      questions: [
        one('A foreign key…', ['must be unique', 'refers to a primary key in another table', 'can never be NULL', 'is the same as an index'], 'b', 1),
        short('Which keyword filters rows before grouping?', ['WHERE'], 1),
        one('Which condition finds rows with no phone number?', ['phone = NULL', 'phone IS NULL', "phone = ''", 'phone == NULL'], 'b', 1),
        one('Which data type should store money?', ['FLOAT', 'DECIMAL(12,2)', 'NVARCHAR(20)', 'REAL'], 'b', 1, 'FLOAT is approximate.'),
        many('Which queries return students with no enrolments?', ['LEFT JOIN enrolments … WHERE e.enrolment_id IS NULL', 'INNER JOIN enrolments … WHERE e.enrolment_id IS NULL', 'WHERE NOT EXISTS (SELECT 1 FROM enrolments e WHERE e.student_id = s.student_id)', 'WHERE student_id <> ALL enrolments'], ['a', 'c'], 2)
      ] },
    { title: 'Midterm test', kind: 'test', module: 4, opens: -4, closes: -3, timeLimitMin: 60, attemptsAllowed: 1, weight: 20, showAnswers: 'after_close', shuffleQuestions: false,
      description: 'Modules 1–4. 60 minutes, one attempt. The design question is marked by your lecturer.',
      questions: [
        one('In which logical order does SQL process these clauses?', ['SELECT, FROM, WHERE, GROUP BY', 'FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY', 'FROM, SELECT, WHERE, ORDER BY', 'WHERE, FROM, GROUP BY, SELECT'], 'b', 2),
        tf('A table in 2NF can still have a non-key column that depends on another non-key column.', true, 2, 'That is a transitive dependency, removed by 3NF.'),
        one('A many-to-many relationship between students and courses becomes…', ['a foreign key in students', 'a foreign key in courses', 'a junction table with two foreign keys', 'a CHECK constraint'], 'c', 2),
        numeric('A query joins 200 students to 15 courses with no join condition. How many rows?', 3000, 0, 2),
        essay('A hospital records each patient visit with the patient’s name, address, the doctor’s name and specialisation, and the medicines prescribed. Normalise this to 3NF: list your tables with their keys and explain each step.', 8)
      ] },
    { title: 'Quiz 2: Transactions and indexes', kind: 'quiz', module: 5, opens: 20, closes: 27, timeLimitMin: 20, attemptsAllowed: 2, weight: 7.5, showAnswers: 'after_close', shuffleQuestions: true,
      description: 'Covers module 5.',
      questions: [
        short('Which letter of ACID means "all or nothing"?', ['A', 'Atomicity'], 1),
        one('An index on (course_id, status) helps which filter most?', ['status only', 'course_id only, or course_id and status', 'neither', 'only ORDER BY'], 'b', 1),
        tf('Indexes make inserts faster.', false, 1, 'Every index must be updated on insert.')
      ] }
  ],
  DE301: [
    { title: 'Quiz: Pipelines and modelling', kind: 'quiz', module: 2, opens: -6, closes: 5, timeLimitMin: 20, attemptsAllowed: 1, weight: 10, showAnswers: 'after_close', shuffleQuestions: true,
      description: 'Covers modules 1 and 2. One attempt.',
      questions: [
        one('A pipeline is idempotent when…', ['it runs in under a minute', 'running it twice gives the same result as once', 'it only uses SQL', 'it never fails'], 'b', 2),
        one('Which slowly-changing-dimension type keeps history by adding rows?', ['Type 0', 'Type 1', 'Type 2', 'Type 3'], 'c', 1),
        many('Which measures are additive across every dimension?', ['Sales amount', 'Units sold', 'Account balance', 'Profit margin %'], ['a', 'b'], 2),
        short('What should you declare before designing a fact table?', ['grain', 'the grain'], 1)
      ] },
    { title: 'Test: Data engineering', kind: 'test', module: 3, opens: 7, closes: 8, timeLimitMin: 60, attemptsAllowed: 1, weight: 40, showAnswers: 'never', shuffleQuestions: false,
      description: 'All modules. 60 minutes.',
      questions: [
        one('A file is loaded twice by mistake. Which approach avoids duplicates?', ['INSERT every row', 'MERGE on the business key', 'TRUNCATE the source', 'Add an index'], 'b', 2),
        essay('Design quality gates for a daily sales pipeline: which tests run, where they run, and what happens when one fails.', 10)
      ] }
  ],
  WD201: [
    { title: 'Quiz: HTML and CSS', kind: 'quiz', module: 1, opens: -3, closes: 6, timeLimitMin: 15, attemptsAllowed: 3, weight: 20, showAnswers: 'immediately', shuffleQuestions: true,
      description: 'Three attempts; you see the answers straight after each attempt.',
      questions: [
        one('Which element should wrap the main navigation links?', ['<div>', '<nav>', '<menu>', '<section>'], 'b', 1),
        tf('Browser validation (required, type="email") means the server does not need to validate.', false, 1),
        one('Which CSS creates as many 240px+ columns as fit?', ['grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))', 'display: flex; width: 240px', 'columns: 240px', 'float: left'], 'a', 1),
        short('Which attribute gives an image its text alternative?', ['alt'], 1)
      ] }
  ]
};

export const ANNOUNCEMENTS = [
  { course: null, author: 'admin', days: -2, pinned: true, title: 'Exam timetable published', body: 'The semester 1 examination timetable is now available. Check your venues and times, and report any clashes to the faculty office by Friday.' },
  { course: 'CS101', author: 'nkosi', days: -1, pinned: true, title: 'Quiz 2 is open', body: 'Quiz 2 (decisions and loops) is open until Sunday 23:59. You have two attempts and your best counts. Revise the boundary-testing lab first.' },
  { course: 'CS101', author: 'nkosi', days: -16, pinned: false, title: 'Lab 1 marks released', body: 'Lab 1 is marked. Most of you lost marks on number formatting: use f"{total:.2f}". Feedback is on each submission.' },
  { course: 'DB201', author: 'naidoo', days: -3, pinned: true, title: 'Midterm results and essay marking', body: 'The automatically marked part of the midterm is released. I am marking the normalisation question this week.' },
  { course: 'DB201', author: 'naidoo', days: -10, pinned: false, title: 'Extra SQL Server lab session', body: 'Extra lab on Thursday 16:00 in Lab 3.12 for anyone struggling with joins.' },
  { course: 'DE301', author: 'vdmerwe', days: -4, pinned: false, title: 'Guest lecture: a bank’s data platform', body: 'Next Friday a data engineering lead from a South African bank joins us to talk about running pipelines in production.' },
  { course: 'WD201', author: 'mokoena', days: -6, pinned: false, title: 'Welcome to WD201', body: 'Welcome! Start with the HTML lesson and set up GitHub Pages before the first lab.' }
];

export const THREADS = [
  { course: 'CS101', author: 0, days: -6, title: 'Why does int(input()) crash when I press Enter?', body: 'My grade calculator crashes with ValueError when the user just presses Enter. How do I stop that?',
    replies: [{ author: 'nkosi', days: -6, body: 'Pressing Enter gives an empty string, and int("") raises ValueError. Wrap the conversion in try/except, or check `if text.strip() == ""` first. The Validating input lesson has an example.', answer: true }, { author: 3, days: -5, body: 'The try/except fixed it for me, thanks!' }] },
  { course: 'CS101', author: 5, days: -3, title: 'for vs while for the average calculator?', body: 'Is it wrong to use a for loop when the user decides how many marks to enter?',
    replies: [{ author: 2, days: -3, body: 'You don’t know the count in advance, so while True with a break is cleaner.' }] },
  { course: 'DB201', author: 1, days: -9, title: 'LEFT JOIN returning too many rows', body: 'My LEFT JOIN between students and results returns more rows than there are students. Is that normal?',
    replies: [{ author: 'naidoo', days: -9, body: 'Yes: a student with three results appears three times. Group by the student, or join to an aggregated subquery if you need one row per student.', answer: true }] },
  { course: 'DE301', author: 4, days: -2, title: 'Watermark vs replacing partitions?', body: 'When would you choose a watermark over replacing a whole day partition?', replies: [] }
];
