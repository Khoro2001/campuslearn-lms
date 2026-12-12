import{b as z,l as G,m as Y,r as j}from"./quizzes-CXT0vbab.js";import"./index-Cyg29TBr.js";const V={CS101:[{moduleIndex:1,position:1,module:"Getting started",title:"What a program is",kind:"reading",minutes:15,resources:[{label:"The Python Tutorial",url:"https://docs.python.org/3/tutorial/index.html"}],content:`# What a program is

A **program** is a list of precise instructions that a computer carries out in order. Computers are fast and never get bored, but they do exactly what they are told and nothing more. Programming is the skill of breaking a task into steps small and exact enough for a machine to follow.

## Why Python?

We use **Python** in this course because:

- its syntax is close to plain English, so you spend your time on ideas, not punctuation;
- it is used for real work everywhere: data engineering, web back-ends, automation, science and machine learning;
- it comes with a large standard library, so common jobs (dates, files, maths, CSV) are already solved.

## How Python runs your code

Python is an **interpreted** language. The Python interpreter reads your file from top to bottom and runs each statement as it reaches it. If it meets a line it cannot understand, it stops and shows an **error message** (a *traceback*) that names the line and the problem. Reading error messages calmly is one of the most valuable habits you can build.

## Algorithms before code

Before writing code, describe the steps in plain language. For example, *"work out a student's average mark"*:

1. Get all the marks.
2. Add them up.
3. Divide the total by how many marks there are.
4. Show the answer, rounded to one decimal place.

That description is an **algorithm**. In the next lesson you will turn steps like these into a running program.

> **Check yourself:** write the algorithm, in numbered steps, for deciding whether you need an umbrella today.`},{moduleIndex:1,position:2,module:"Getting started",title:"Your first program: print and input",kind:"lab",minutes:25,resources:[{label:"Built-in functions",url:"https://docs.python.org/3/library/functions.html"}],content:'# Your first program\n\nOpen a new file called `hello.py` and type:\n\n```python\nprint("Hello, CampusLearn!")\n```\n\nRun it with `python hello.py`. The `print` function writes text to the screen. Text in quotes is called a **string**.\n\n## Asking the user for something\n\n`input` shows a prompt, waits for the user to type and press Enter, and gives back what they typed **as a string**:\n\n```python\nname = input("What is your name? ")\nprint("Welcome,", name)\n```\n\n`name` is a **variable**: a label for a value we want to use again.\n\n## Turning text into numbers\n\nBecause `input` always returns a string, you must convert it before doing arithmetic:\n\n```python\nage_text = input("How old are you? ")\nage = int(age_text)          # "19" -> 19\nprint("Next year you will be", age + 1)\n```\n\nIf the user types `nineteen`, `int()` fails with a `ValueError`. Later in the course you will learn to handle that gracefully.\n\n## Comments\n\nAnything after `#` is a **comment**: Python ignores it, people read it. Use comments to explain *why*, not *what*.\n\n## Lab task\n\nWrite `receipt.py` that asks for an item name, its price and the quantity, then prints a line such as:\n\n```\n3 x Notebook @ R25.50 = R76.50\n```\n\nHint: use `float()` for the price and format money with `f"{total:.2f}"`.'},{moduleIndex:2,position:1,module:"Variables, types and expressions",title:"Variables and data types",kind:"reading",minutes:20,resources:[],content:'# Variables and data types\n\nA variable is created the first time you assign to it with `=`:\n\n```python\ncourse = "CS101"\ncredits = 12\naverage = 67.5\npassed = True\n```\n\nRead `=` as *"now refers to"*, not *"equals"*. The statement `credits = credits + 4` is perfectly valid: take the current value, add 4, and store the result.\n\n## The core types\n\n| Type | Example | Used for |\n|---|---|---|\n| `int` | `42`, `-7` | whole numbers, counts |\n| `float` | `3.14`, `0.5` | measurements, averages |\n| `str` | `"Pretoria"` | text |\n| `bool` | `True`, `False` | yes/no facts |\n\n`type(value)` tells you the type. Python decides types at run time (it is *dynamically typed*), but every value still has exactly one type.\n\n## Naming rules and good names\n\n- Letters, digits and `_`, not starting with a digit.\n- Case matters: `Total` and `total` are different.\n- Use `snake_case` and descriptive names: `student_count` beats `sc`.\n\n## Converting between types\n\n```python\nint("12")      # 12\nfloat("7.5")   # 7.5\nstr(3)         # "3"\nint(9.99)      # 9  (cuts off, does not round)\nround(9.99)    # 10\n```\n\nA common bug is joining a number to a string with `+`: `"Age: " + 19` fails. Use `f"Age: {19}"` instead.'},{moduleIndex:2,position:2,module:"Variables, types and expressions",title:"Expressions and operators",kind:"reading",minutes:20,resources:[],content:'# Expressions and operators\n\nAn **expression** is anything that produces a value: `2 + 3`, `price * qty`, `name.upper()`.\n\n## Arithmetic\n\n| Operator | Meaning | Example | Result |\n|---|---|---|---|\n| `+ - *` | add, subtract, multiply | `7 * 3` | `21` |\n| `/` | true division (always a float) | `7 / 2` | `3.5` |\n| `//` | floor division | `7 // 2` | `3` |\n| `%` | remainder (modulo) | `7 % 2` | `1` |\n| `**` | power | `2 ** 10` | `1024` |\n\nPython follows the usual order of operations: brackets, powers, `* / // %`, then `+ -`. When in doubt, add brackets: they cost nothing and make intent obvious.\n\n## Useful patterns\n\n```python\nminutes = 135\nhours = minutes // 60       # 2\nrest = minutes % 60         # 15\nis_even = minutes % 2 == 0  # False\n```\n\n`%` is the classic way to test divisibility and to wrap around (e.g. days of the week).\n\n## Working with strings\n\n```python\ncode = "cs101"\ncode.upper()        # "CS101"\nlen(code)           # 5\ncode[0]             # "c"   (indexing starts at 0)\ncode[2:]            # "101" (slicing)\n"101" in code       # True\nf"{code.upper()} has {12} credits"\n```\n\n## Floating-point surprises\n\n`0.1 + 0.2` gives `0.30000000000000004`. Computers store most decimals approximately. For display, round: `round(x, 2)` or `f"{x:.2f}"`. For money in real systems, use the `decimal` module or store cents as integers.'},{moduleIndex:3,position:1,module:"Making decisions",title:"Conditions and if statements",kind:"reading",minutes:25,resources:[],content:'# Conditions and if statements\n\nPrograms become useful when they can choose. A **condition** is an expression that is `True` or `False`:\n\n```python\nmark >= 50\nname == "Thandi"\nage != 18\n```\n\nNote the double `==` for comparison; a single `=` assigns.\n\n## if, elif, else\n\n```python\nmark = int(input("Mark: "))\n\nif mark >= 75:\n    print("Distinction")\nelif mark >= 50:\n    print("Pass")\nelse:\n    print("Fail")\n```\n\nPython checks each condition from the top and runs **only the first** block whose condition is true. The indentation (4 spaces) *is* the syntax: it tells Python which lines belong to which branch.\n\n## Combining conditions\n\n- `and`: both must be true. `mark >= 50 and attendance >= 80`\n- `or`: at least one must be true. `day == "Sat" or day == "Sun"`\n- `not`: flips a condition. `not is_registered`\n\nPython also allows chained comparisons: `0 <= mark <= 100`.\n\n## Common mistakes\n\n1. Forgetting the colon `:` at the end of `if`, `elif` and `else` lines.\n2. Testing ranges in the wrong order: put the strictest test (`>= 75`) first.\n3. Comparing a string to a number: `input()` gives text, so convert first.\n\n> **Try it:** a learner qualifies for exam entry with a class mark of at least 40 **and** at least 80% attendance, unless they have a medical certificate. Write the condition.'},{moduleIndex:3,position:2,module:"Making decisions",title:"Validating input",kind:"lab",minutes:30,resources:[],content:'# Validating input\n\nReal users type unexpected things. A robust program checks input before using it.\n\n## Checking ranges\n\n```python\nmark = int(input("Mark (0-100): "))\nif mark < 0 or mark > 100:\n    print("That is not a valid mark.")\nelse:\n    print("Saved.")\n```\n\n## Handling text that is not a number\n\n`int("abc")` raises a `ValueError`. Catch it with `try` / `except`:\n\n```python\ntext = input("Mark: ")\ntry:\n    mark = int(text)\nexcept ValueError:\n    print(f"\'{text}\' is not a whole number.")\nelse:\n    print("You entered", mark)\n```\n\nOnly wrap the line that can fail; a bare `except:` hides real bugs.\n\n## Lab task: grade calculator\n\nWrite `grade.py` that:\n\n1. asks for a mark;\n2. prints an error if it is not a whole number or not between 0 and 100;\n3. otherwise prints the result band: **Distinction** (75+), **Pass** (50–74) or **Fail** (below 50);\n4. also prints `Supplementary exam` for marks from 45 to 49.\n\nTest it with at least these inputs: `100`, `75`, `74`, `50`, `49`, `45`, `44`, `0`, `-1`, `101`, `abc`. Choosing test values on both sides of each boundary is called **boundary testing**.'},{moduleIndex:4,position:1,module:"Loops",title:"Repeating with while",kind:"reading",minutes:20,resources:[],content:`# Repeating with while

A \`while\` loop repeats a block **as long as** its condition stays true:

\`\`\`python
count = 1
while count <= 5:
    print("Lap", count)
    count += 1      # same as count = count + 1
\`\`\`

If nothing inside the loop ever makes the condition false, you get an **infinite loop**. Stop a runaway program with \`Ctrl + C\`.

## Loops that wait for good input

\`while\` is perfect when you do not know in advance how many repetitions you need:

\`\`\`python
while True:
    text = input("Enter a mark (0-100): ")
    if text.isdigit() and 0 <= int(text) <= 100:
        mark = int(text)
        break           # leave the loop
    print("Try again.")
\`\`\`

\`break\` exits the loop immediately; \`continue\` skips to the next round.

## Accumulating a total

\`\`\`python
total = 0
count = 0
while True:
    text = input("Mark (blank to finish): ")
    if text == "":
        break
    total += int(text)
    count += 1

if count:
    print(f"Average: {total / count:.1f}")
\`\`\`

\`total\` and \`count\` are **accumulators**: start them before the loop, update them inside it, use them after it.`},{moduleIndex:4,position:2,module:"Loops",title:"for loops and range",kind:"reading",minutes:25,resources:[],content:`# for loops and range

A \`for\` loop visits each item of a sequence in turn:

\`\`\`python
for name in ["Sipho", "Lerato", "Johan"]:
    print("Hello", name)
\`\`\`

## range

\`range\` produces a sequence of whole numbers:

| Call | Values |
|---|---|
| \`range(5)\` | 0, 1, 2, 3, 4 |
| \`range(1, 6)\` | 1, 2, 3, 4, 5 |
| \`range(0, 20, 5)\` | 0, 5, 10, 15 |
| \`range(10, 0, -2)\` | 10, 8, 6, 4, 2 |

The end value is **never** included.

\`\`\`python
for n in range(1, 11):
    print(f"{n} x 7 = {n * 7}")
\`\`\`

## Looping over strings

\`\`\`python
word = "database"
vowels = 0
for ch in word:
    if ch in "aeiou":
        vowels += 1
print(vowels)   # 4
\`\`\`

## for or while?

- Use **for** when you are walking through a known collection or a fixed count.
- Use **while** when you repeat *until something happens* (valid input, a sensor value, the user quitting).

## Nested loops

A loop inside a loop runs the inner loop completely for every round of the outer one. That is how you print grids and compare every item with every other item, but the work grows quickly: 1 000 × 1 000 is a million steps.`},{moduleIndex:5,position:1,module:"Functions",title:"Writing your own functions",kind:"reading",minutes:25,resources:[{label:"Defining functions",url:"https://docs.python.org/3/tutorial/controlflow.html#defining-functions"}],content:`# Writing your own functions

A **function** is a named, reusable block of code. You have used many already: \`print\`, \`input\`, \`len\`. Now you will write your own.

\`\`\`python
def band(mark):
    """Return the result band for a mark from 0 to 100."""
    if mark >= 75:
        return "Distinction"
    if mark >= 50:
        return "Pass"
    return "Fail"

print(band(81))   # Distinction
\`\`\`

- \`def\` starts the definition; \`mark\` is a **parameter**.
- \`return\` sends a value back to the caller and ends the function.
- The triple-quoted line is a **docstring**: it documents what the function does.

## Why functions matter

1. **No repetition:** fix a bug once, not in five places.
2. **Readable code:** \`if band(mark) == "Pass"\` explains itself.
3. **Testable code:** you can check a function on its own with known inputs.

## Parameters and defaults

\`\`\`python
def average(values, places=1):
    return round(sum(values) / len(values), places)

average([60, 70, 85])      # 71.7
average([60, 70, 85], 0)   # 72.0
\`\`\`

## Scope

Variables created inside a function exist only inside it (they are **local**). Pass values in through parameters and get results out with \`return\`, rather than relying on global variables.`},{moduleIndex:5,position:2,module:"Functions",title:"Testing your functions",kind:"lab",minutes:30,resources:[],content:`# Testing your functions

A function that is never tested is a guess. The simplest test is an \`assert\`: it does nothing when its condition is true and stops the program with an \`AssertionError\` when it is false.

\`\`\`python
def band(mark):
    if mark >= 75:
        return "Distinction"
    if mark >= 50:
        return "Pass"
    return "Fail"

assert band(100) == "Distinction"
assert band(75) == "Distinction"
assert band(74) == "Pass"
assert band(50) == "Pass"
assert band(49) == "Fail"
print("All tests passed")
\`\`\`

Notice the tests sit on both sides of every boundary.

## Tests with pytest

In professional projects tests live in their own file and are run by a test runner such as **pytest**:

\`\`\`python
# test_marks.py
from marks import band

def test_boundaries():
    assert band(75) == "Distinction"
    assert band(74) == "Pass"
\`\`\`

Run \`pytest\` and it finds and runs every function whose name starts with \`test_\`.

## Lab task

Create \`marks.py\` with three functions and a test for each:

1. \`band(mark)\` as above.
2. \`average(marks)\` that returns \`None\` for an empty list instead of crashing.
3. \`class_report(marks)\` that returns a dictionary with the average, the highest mark and how many students passed.

Submit both files in the **Functions lab** assignment.`}],DB201:[{moduleIndex:1,position:1,module:"The relational model",title:"Tables, rows and keys",kind:"reading",minutes:20,resources:[{label:"SQL Server documentation",url:"https://learn.microsoft.com/en-us/sql/sql-server/"}],content:`# Tables, rows and keys

A **relational database** stores data in **tables** (relations). Each table describes one kind of thing (students, courses, enrolments). Each **row** is one instance and each **column** is one attribute with a fixed data type.

| student_id | first_name | last_name | email |
|---|---|---|---|
| 1 | Sipho | Dlamini | sipho@uni.ac.za |
| 2 | Lerato | Mokoena | lerato@uni.ac.za |

## Primary keys

A **primary key** uniquely identifies each row. It must be unique and never empty (\`NOT NULL\`). Good keys are stable: an email address can change, so many systems use a meaningless number (a **surrogate key**) such as \`student_id INT IDENTITY\`.

## Foreign keys

A **foreign key** is a column that refers to the primary key of another table. It is how tables are related:

\`\`\`sql
CREATE TABLE enrolments (
    enrolment_id INT IDENTITY PRIMARY KEY,
    student_id   INT NOT NULL REFERENCES students (student_id),
    course_id    INT NOT NULL REFERENCES courses (course_id),
    enrolled_on  DATE NOT NULL DEFAULT GETDATE()
);
\`\`\`

The database now **refuses** an enrolment for a student who does not exist. This is called **referential integrity**, and it is one of the biggest reasons to use a database instead of a spreadsheet.

## Constraints are business rules

- \`UNIQUE (student_id, course_id)\`: a student cannot enrol twice in the same course.
- \`CHECK (mark BETWEEN 0 AND 100)\`: no impossible marks.

Rules enforced by the database hold for every application, script and person that touches the data.`},{moduleIndex:1,position:2,module:"The relational model",title:"Choosing data types",kind:"reading",minutes:15,resources:[],content:"# Choosing data types\n\nEvery column has a data type. Choosing well saves space, prevents bad data and makes queries faster.\n\n| Need | SQL Server type | Notes |\n|---|---|---|\n| Whole numbers | `INT`, `BIGINT` | `INT` holds about ±2.1 billion |\n| Money | `DECIMAL(12,2)` | exact; never use `FLOAT` for money |\n| Measurements | `FLOAT` | approximate, fast |\n| Short text | `NVARCHAR(100)` | `N` = Unicode, so names like *Nqobile* or *Zoë* work |\n| Long text | `NVARCHAR(MAX)` | essays, descriptions |\n| Dates | `DATE`, `DATETIME2` | store dates as dates, not text |\n| Yes/no | `BIT` | 0 or 1 |\n\n## NULL\n\n`NULL` means *unknown* or *not applicable*. It is not zero and not an empty string. Any comparison with `NULL` using `=` is unknown, so you must write `IS NULL` / `IS NOT NULL`:\n\n```sql\nSELECT * FROM students WHERE phone IS NULL;\n```\n\nDecide for every column whether it may be missing, and add `NOT NULL` when it may not.\n\n## Why types matter\n\nStoring dates as text (`'03/04/2026'`) looks harmless until you sort them, or someone types `'2026-04-03'`. A `DATE` column sorts correctly, rejects `'31/02/2026'` and works with date functions such as `DATEADD` and `DATEDIFF`."},{moduleIndex:2,position:1,module:"Querying with SQL",title:"SELECT, WHERE and ORDER BY",kind:"reading",minutes:25,resources:[],content:"# SELECT, WHERE and ORDER BY\n\n`SELECT` reads data. Its simplest form lists the columns you want and the table they come from:\n\n```sql\nSELECT first_name, last_name, email\nFROM students;\n```\n\nAvoid `SELECT *` in real code: name the columns you need, so the query keeps working when columns are added.\n\n## Filtering rows with WHERE\n\n```sql\nSELECT first_name, last_name\nFROM students\nWHERE enrolment_year = 2026\n  AND programme = 'BIT';\n```\n\nUseful operators:\n\n- `=`, `<>`, `<`, `>`, `<=`, `>=`\n- `BETWEEN 50 AND 74` (inclusive)\n- `IN ('BIT', 'BCom')`\n- `LIKE 'Mo%'` (`%` = any characters, `_` = one character)\n- `IS NULL`\n\n## Sorting with ORDER BY\n\n```sql\nSELECT student_id, mark\nFROM results\nORDER BY mark DESC, student_id;\n```\n\nWithout `ORDER BY`, a database may return rows in **any** order, even if it looks sorted today.\n\n## Limiting rows\n\n```sql\nSELECT TOP (10) student_id, mark\nFROM results\nORDER BY mark DESC;            -- SQL Server\n\n-- PostgreSQL / MySQL: ... ORDER BY mark DESC LIMIT 10;\n```\n\n## The logical order of a query\n\nYou *write* `SELECT … FROM … WHERE … ORDER BY`, but the database *processes* it as **FROM → WHERE → SELECT → ORDER BY**. That is why you cannot use a column alias from `SELECT` inside `WHERE`."},{moduleIndex:2,position:2,module:"Querying with SQL",title:"Joining tables",kind:"reading",minutes:30,resources:[],content:`# Joining tables

Normalised data is spread across tables, so most real questions need a **join**.

\`\`\`sql
SELECT s.first_name, s.last_name, c.code, e.enrolled_on
FROM enrolments AS e
JOIN students   AS s ON s.student_id = e.student_id
JOIN courses    AS c ON c.course_id  = e.course_id
WHERE c.code = 'DB201';
\`\`\`

The \`ON\` clause says which rows belong together. Table aliases (\`e\`, \`s\`, \`c\`) keep the query short.

## INNER JOIN vs LEFT JOIN

- **INNER JOIN** (or just \`JOIN\`) keeps only rows that have a match in both tables.
- **LEFT JOIN** keeps **every** row from the left table and fills the right side with \`NULL\` where there is no match.

Which students have never enrolled in anything?

\`\`\`sql
SELECT s.student_id, s.first_name
FROM students AS s
LEFT JOIN enrolments AS e ON e.student_id = s.student_id
WHERE e.enrolment_id IS NULL;
\`\`\`

This **anti-join** pattern is one of the most useful in SQL.

## A common mistake

Forgetting or getting the \`ON\` condition wrong produces a **Cartesian product**: every row matched with every row. 1 000 students × 50 courses suddenly becomes 50 000 rows. If a result is far bigger than you expected, check your joins first.`},{moduleIndex:3,position:1,module:"Aggregation and reporting",title:"GROUP BY and aggregate functions",kind:"reading",minutes:25,resources:[],content:`# GROUP BY and aggregate functions

Aggregate functions summarise many rows into one value:

| Function | Returns |
|---|---|
| \`COUNT(*)\` | number of rows |
| \`COUNT(col)\` | number of non-NULL values |
| \`SUM\`, \`AVG\` | total, average |
| \`MIN\`, \`MAX\` | smallest, largest |

## GROUP BY

\`GROUP BY\` splits rows into groups and calculates the aggregate per group:

\`\`\`sql
SELECT c.code,
       COUNT(*)                 AS students,
       AVG(CAST(r.mark AS DECIMAL(5,2))) AS average_mark,
       MAX(r.mark)              AS top_mark
FROM results AS r
JOIN courses AS c ON c.course_id = r.course_id
GROUP BY c.code
ORDER BY average_mark DESC;
\`\`\`

Every column in \`SELECT\` must either be in \`GROUP BY\` or inside an aggregate.

\`AVG\` of an \`INT\` column in SQL Server returns an integer, which silently drops the decimals. Casting to \`DECIMAL\` gives the true average.

## Filtering groups with HAVING

\`WHERE\` filters **rows before** grouping; \`HAVING\` filters **groups after** grouping:

\`\`\`sql
SELECT course_id, COUNT(*) AS students
FROM enrolments
WHERE status = 'active'
GROUP BY course_id
HAVING COUNT(*) >= 30;
\`\`\`

The full logical order is now: **FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY**.`},{moduleIndex:3,position:2,module:"Aggregation and reporting",title:"Lab: a results report",kind:"lab",minutes:45,resources:[],content:`# Lab: a results report

You are given three tables:

\`\`\`sql
students (student_id, first_name, last_name, programme)
courses  (course_id, code, title, credits)
results  (student_id, course_id, mark)
\`\`\`

Write one query for each question. Run each query, check the result makes sense, and paste the SQL and a screenshot into the **SQL reporting** assignment.

1. List every student with their programme, sorted by last name then first name.
2. For each course, show the number of students, the average mark (two decimals) and the pass rate as a percentage (a pass is 50 or more).
   *Hint:* \`AVG(CASE WHEN mark >= 50 THEN 100.0 ELSE 0 END)\`.
3. Show students whose average across all their courses is 75 or more (distinction candidates).
4. Show courses that **no** student has passed.
5. Show each student's best course (the course with their highest mark). If there is a tie, show both.
   *Hint:* a window function, \`RANK() OVER (PARTITION BY student_id ORDER BY mark DESC)\`, makes this easy.

## Marking

Each query is worth 4 marks: correct result (2), readable SQL with aliases and sensible column names (1), and a one-line explanation of your approach (1).`},{moduleIndex:4,position:1,module:"Database design",title:"Normalisation: 1NF to 3NF",kind:"reading",minutes:30,resources:[],content:`# Normalisation: 1NF to 3NF

**Normalisation** organises tables so each fact is stored once. It prevents *update anomalies*: changing a lecturer's email in one row but not another, or losing a course's details when its last student leaves.

Start with this badly designed table:

| student | courses | lecturer_email |
|---|---|---|
| Sipho | DB201, CS101 | naidoo@uni, nkosi@uni |

## First normal form (1NF)

Each cell holds **one** value and there are no repeating groups. Split the lists into rows:

| student | course | lecturer_email |
|---|---|---|
| Sipho | DB201 | naidoo@uni |
| Sipho | CS101 | nkosi@uni |

## Second normal form (2NF)

1NF, and every non-key column depends on the **whole** key. Here the key is (student, course), but \`lecturer_email\` depends only on \`course\`. Move it to a \`courses\` table.

## Third normal form (3NF)

2NF, and no non-key column depends on **another non-key column**. If \`courses\` stores \`lecturer_name\` *and* \`lecturer_email\`, the email depends on the lecturer, not the course. Move lecturers into their own table and keep \`lecturer_id\` in \`courses\`.

The result:

- \`students(student_id, name)\`
- \`lecturers(lecturer_id, name, email)\`
- \`courses(course_id, code, lecturer_id)\`
- \`enrolments(student_id, course_id)\`

A handy summary of 3NF: *every non-key column depends on the key, the whole key, and nothing but the key.*

## When to denormalise

Reporting databases (data warehouses) deliberately **denormalise** into star schemas because reads matter more than updates there. Normalise operational systems; denormalise for analytics, on purpose and with care.`},{moduleIndex:4,position:2,module:"Database design",title:"Entity relationship diagrams",kind:"reading",minutes:20,resources:[],content:`# Entity relationship diagrams

An **ERD** is a picture of the data: entities (boxes), their attributes and the relationships (lines) between them. Draw one before you write any \`CREATE TABLE\`.

## Cardinality

| Relationship | Example | How it becomes tables |
|---|---|---|
| One-to-one | student – student card | foreign key with a \`UNIQUE\` constraint |
| One-to-many | lecturer – courses | foreign key on the *many* side (\`courses.lecturer_id\`) |
| Many-to-many | students – courses | a **junction table** (\`enrolments\`) with two foreign keys |

In crow's-foot notation the "foot" sits on the *many* end of the line.

## From ERD to SQL

A many-to-many relationship often carries its own data. An enrolment has a date and a status, so the junction table becomes a real entity:

\`\`\`sql
CREATE TABLE enrolments (
    student_id  INT NOT NULL REFERENCES students (student_id),
    course_id   INT NOT NULL REFERENCES courses (course_id),
    status      NVARCHAR(20) NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'dropped', 'completed')),
    enrolled_on DATE NOT NULL,
    PRIMARY KEY (student_id, course_id)
);
\`\`\`

## Checklist for a good design

- Every table has a primary key.
- Every relationship is enforced with a foreign key.
- Business rules are \`CHECK\`, \`UNIQUE\` and \`NOT NULL\` constraints, not comments.
- Names are consistent: singular or plural, \`snake_case\` or \`PascalCase\`, but not a mix.`},{moduleIndex:5,position:1,module:"Transactions and performance",title:"Transactions and ACID",kind:"reading",minutes:25,resources:[],content:`# Transactions and ACID

A **transaction** groups statements so that they succeed or fail **together**. The classic example is a bank transfer: debiting one account without crediting the other must never happen.

\`\`\`sql
BEGIN TRANSACTION;

UPDATE accounts SET balance = balance - 500 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 500 WHERE account_id = 2;

COMMIT;   -- or ROLLBACK to undo everything since BEGIN
\`\`\`

## ACID

- **Atomicity:** all or nothing.
- **Consistency:** constraints hold before and after.
- **Isolation:** concurrent transactions do not see each other's half-finished work.
- **Durability:** once committed, data survives a crash.

## Concurrency problems

When two users work at once, weaker isolation allows:

- **dirty reads:** seeing uncommitted changes;
- **non-repeatable reads:** reading a row twice and getting different values;
- **phantoms:** a repeated query returns new rows.

Higher isolation levels (\`REPEATABLE READ\`, \`SERIALIZABLE\`) prevent more problems but make transactions wait for each other more often.

## A real example: the last seat

Two students try to take the last seat in a course at the same moment. Both read "29 of 30 taken", both insert, and now there are 31. The fix: check and insert **inside one transaction** at an isolation level that stops the second student reading the count until the first has finished (or lock the course row first). CampusLearn's own enrolment works exactly this way.`},{moduleIndex:5,position:2,module:"Transactions and performance",title:"Indexes and query plans",kind:"reading",minutes:20,resources:[],content:`# Indexes and query plans

Without an index, finding one student by email means reading **every** row (a *table scan*). An **index** is a sorted structure (usually a B-tree) that lets the database jump straight to the matching rows, like the index at the back of a textbook.

\`\`\`sql
CREATE INDEX ix_students_email ON students (email);
\`\`\`

Primary keys and \`UNIQUE\` constraints create indexes automatically.

## What to index

- Columns used to **filter** (\`WHERE email = ...\`).
- Columns used to **join** (foreign keys such as \`enrolments.course_id\`).
- Columns used to **sort** large results.

A **composite index** on \`(course_id, status)\` helps queries that filter on \`course_id\`, or on both columns, but not on \`status\` alone: the column order matters.

## The cost of indexes

Every \`INSERT\`, \`UPDATE\` and \`DELETE\` must also update every index on the table, and indexes take disk space. Index what your queries actually need, then measure.

## Reading a query plan

In SQL Server Management Studio, press **Ctrl + M** (*Include Actual Execution Plan*) before running a query. Look for:

- **Index Seek:** good, the index was used to jump to rows;
- **Table/Clustered Index Scan** on a big table: often a missing index;
- thick arrows: many rows flowing between steps.

Always check the plan with realistic amounts of data: everything is fast with ten rows.`}],DE301:[{moduleIndex:1,position:1,module:"Pipelines",title:"What data engineers build",kind:"reading",minutes:20,resources:[],content:`# What data engineers build

Analysts and data scientists need data that is **complete, correct, on time and easy to query**. Data engineers build and run the systems that deliver it.

A typical **data pipeline**:

1. **Extract** data from sources: application databases, APIs, files, event streams.
2. **Load** it into a central store: a data warehouse or a data lake.
3. **Transform** it into clean, modelled tables ready for reporting.
4. **Serve** it to dashboards, machine-learning models and other systems.
5. **Monitor** it: freshness, volume, failures and quality checks.

## Batch and streaming

- **Batch:** process data in chunks on a schedule (every night, every hour). Simple and cheap; most reporting works this way.
- **Streaming:** process events within seconds of them happening (card payments, sensor readings). Needed when a decision cannot wait, such as blocking a fraudulent payment.

## The layers of a modern platform

Many teams organise their storage in layers, often called the **medallion architecture**:

| Layer | Contents |
|---|---|
| Bronze (raw) | data exactly as it arrived, kept for replay and audit |
| Silver (clean) | typed, deduplicated, validated records |
| Gold (business) | modelled tables and metrics for reporting |

Keeping the raw copy means you can fix a transformation bug and rebuild everything downstream without asking the source system for the data again.`},{moduleIndex:1,position:2,module:"Pipelines",title:"ETL, ELT and idempotent loads",kind:"reading",minutes:25,resources:[],content:`# ETL, ELT and idempotent loads

**ETL** transforms data *before* loading it into the warehouse. **ELT** loads raw data first and transforms it *inside* the warehouse with SQL. Cloud warehouses made ELT the default: storage is cheap, and SQL transformations are easy to version, test and rerun.

## Full and incremental loads

- **Full load:** copy everything every time. Simple, but slow and expensive as data grows.
- **Incremental load:** copy only what changed since the last run, usually tracked with a **watermark** such as the highest \`updated_at\` seen so far.

\`\`\`sql
SELECT *
FROM source.orders
WHERE updated_at > @last_watermark;
\`\`\`

## Idempotency: the most important property

A pipeline is **idempotent** if running it twice gives the same result as running it once. Failures and retries are normal, so this property is essential.

Appending blindly is *not* idempotent: a retry duplicates rows. Instead, **upsert** (merge) on a business key:

\`\`\`sql
MERGE INTO warehouse.orders AS t
USING staging.orders AS s ON t.order_id = s.order_id
WHEN MATCHED THEN UPDATE SET t.status = s.status, t.updated_at = s.updated_at
WHEN NOT MATCHED THEN INSERT (order_id, status, updated_at)
                      VALUES (s.order_id, s.status, s.updated_at);
\`\`\`

Or process data by partition (for example one day) and **replace** that whole partition on every run.

## Late-arriving data

Records sometimes arrive days late. Reprocess a sliding window (say, the last three days) on every run so late records are picked up, and idempotent loads make that reprocessing safe.`},{moduleIndex:2,position:1,module:"Modelling for analytics",title:"Facts, dimensions and the star schema",kind:"reading",minutes:30,resources:[],content:`# Facts, dimensions and the star schema

Operational databases are normalised for fast, safe updates. Analytical databases are shaped for fast, simple **reads**. The most common shape is the **star schema**.

- A **fact table** holds measurable events at a declared **grain**: one row per order line, one row per lesson completed, one row per payment.
- **Dimension tables** hold the descriptive context used to filter and group: date, customer, product, course, student.

\`\`\`
              dim_date
                 |
dim_student — fact_enrolment — dim_course
                 |
            dim_programme
\`\`\`

## Declare the grain first

*"One row per student per course per term"* is a grain. Every column in the fact table must be true at that grain. Mixing grains (some rows per day, some per month) is the most common modelling mistake and leads to double counting.

## Facts are additive, or not

- **Additive:** can be summed across every dimension (\`amount\`, \`units\`).
- **Semi-additive:** can be summed across some dimensions but not time (an account balance).
- **Non-additive:** must never be summed (percentages, ratios). Store the numerator and denominator instead and calculate the ratio in the report.

## A date dimension

Create one row per calendar day with helpful columns: \`year\`, \`month_name\`, \`week_of_year\`, \`is_weekend\`, \`is_public_holiday\`, \`academic_term\`. Reports then group by term or exclude public holidays with a simple join, instead of complicated date logic in every query.`},{moduleIndex:2,position:2,module:"Modelling for analytics",title:"Slowly changing dimensions",kind:"reading",minutes:25,resources:[],content:`# Slowly changing dimensions

Dimension attributes change: a student changes programme, a product changes category. How should history be kept?

## Type 1: overwrite

Replace the old value. History is lost: last year's report now shows this year's programme. Fine for corrections (a misspelt name).

## Type 2: keep history with new rows

Add a new row for each change and mark which row was valid when:

| student_key | student_id | programme | valid_from | valid_to | is_current |
|---|---|---|---|---|---|
| 101 | S1 | BCom | 2024-02-01 | 2025-01-31 | 0 |
| 245 | S1 | BIT | 2025-02-01 | 9999-12-31 | 1 |

Facts point to the **surrogate key** (\`student_key\`) that was current when the event happened, so old facts keep their old context and reports stay true to history.

## Detecting changes

Compare a hash of the tracked columns between the incoming record and the current dimension row:

\`\`\`sql
HASHBYTES('SHA2_256', CONCAT(programme, '|', faculty))
\`\`\`

If the hash differs, close the current row (\`valid_to = load_date - 1\`, \`is_current = 0\`) and insert a new one. Do both steps **in one transaction** so the dimension is never left with zero or two current rows.`},{moduleIndex:3,position:1,module:"Data quality and operations",title:"Testing data, not just code",kind:"reading",minutes:25,resources:[],content:`# Testing data, not just code

Your code can be perfect and the data still wrong: a source system sends duplicates, a column suddenly arrives empty, a currency changes. **Data tests** catch these before anyone sees a wrong number.

## Tests every table should have

| Test | Catches |
|---|---|
| \`unique\` on the key | duplicated loads, broken joins |
| \`not_null\` on required columns | missing values upstream |
| \`accepted_values\` | new, unexpected codes (\`status = 'REFUNDED?'\`) |
| \`relationships\` | facts pointing to dimension rows that do not exist |
| freshness | the pipeline silently stopped yesterday |
| row-count change | today's load is 90% smaller than usual |

In SQL, a test is simply a query that should return **zero rows**:

\`\`\`sql
-- duplicate keys
SELECT order_id, COUNT(*) FROM gold.orders GROUP BY order_id HAVING COUNT(*) > 1;
\`\`\`

Tools such as **dbt** and **Great Expectations** let you declare these tests next to your models and run them on every load.

## Quality gates

Run the tests **before** publishing. If a critical test fails, stop the pipeline and keep yesterday's good data in place rather than publishing bad numbers. A stale dashboard with a warning is better than a confident wrong one.`},{moduleIndex:3,position:2,module:"Data quality and operations",title:"Orchestration and scheduling",kind:"reading",minutes:20,resources:[],content:`# Orchestration and scheduling

Real pipelines have many steps with dependencies: load the customers before the orders, transform both, run the tests, then refresh the dashboard. An **orchestrator** (Apache Airflow, Azure Data Factory, Dagster, Prefect, or GitHub Actions for small projects) runs these steps as a **DAG**, a directed acyclic graph.

\`\`\`
extract_customers ─┐
                   ├─> transform ─> test ─> publish
extract_orders ────┘
\`\`\`

## What an orchestrator gives you

- **Scheduling:** run at 02:00 every day, or when a file lands.
- **Dependencies:** a step only runs when its upstream steps succeeded.
- **Retries:** transient failures (a network timeout) are retried automatically. This is why every step must be idempotent.
- **Backfills:** rerun a date range after fixing a bug.
- **Alerting and history:** who failed, when, and with what error.

## Design tips

1. Keep each task small and focused; it is easier to retry and debug.
2. Pass **dates or partitions** into tasks (\`run_date = 2026-03-02\`), never "now". Then a backfill of last month is just the same tasks with different dates.
3. Make failures loud: an alert to a channel people actually read.`}],WD201:[{moduleIndex:1,position:1,module:"Structure and style",title:"Semantic HTML",kind:"reading",minutes:20,resources:[{label:"MDN: HTML basics",url:"https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/HTML_basics"}],content:`# Semantic HTML

HTML describes the **structure and meaning** of content. Browsers, search engines and screen readers all rely on that meaning, so choose elements for what the content *is*, not how it should look.

\`\`\`html
<header>
  <h1>CampusLearn</h1>
  <nav><a href="/courses">Courses</a></nav>
</header>
<main>
  <article>
    <h2>Database Systems</h2>
    <p>Learn to design and query relational databases.</p>
  </article>
</main>
<footer>&copy; 2026</footer>
\`\`\`

## Rules of thumb

- One \`<h1>\` per page; headings in order (\`h2\` then \`h3\`), never chosen for size.
- Use \`<button>\` for actions and \`<a>\` for navigation.
- Every image needs \`alt\` text describing it (or \`alt=""\` if it is decorative).
- Every form input needs a \`<label>\`.

## Forms

\`\`\`html
<form action="/register" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>
  <button>Create account</button>
</form>
\`\`\`

\`type="email"\` and \`required\` give you browser validation for free, but **always validate again on the server**: anyone can bypass the browser.`},{moduleIndex:1,position:2,module:"Structure and style",title:"CSS layout with flexbox and grid",kind:"reading",minutes:25,resources:[],content:`# CSS layout with flexbox and grid

CSS controls presentation. Modern layouts rely on two tools.

## Flexbox: one direction

\`\`\`css
.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}
\`\`\`

Use flexbox for rows of buttons, navigation bars and centring things.

## Grid: two dimensions

\`\`\`css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
\`\`\`

That one rule creates a card layout that shows as many columns as fit, from one on a phone to four on a wide screen, **without any media queries**.

## Responsive design

Design for small screens first, then add rules for larger ones:

\`\`\`css
.layout { display: grid; gap: 16px; }
@media (min-width: 900px) {
  .layout { grid-template-columns: 240px 1fr; }
}
\`\`\`

Always include \`<meta name="viewport" content="width=device-width, initial-scale=1">\` so phones do not zoom out to a desktop-sized page.`},{moduleIndex:2,position:1,module:"Interactivity",title:"JavaScript and the DOM",kind:"reading",minutes:25,resources:[],content:`# JavaScript and the DOM

The browser turns HTML into the **DOM** (Document Object Model), a tree of objects that JavaScript can read and change.

\`\`\`html
<button id="like">Like</button> <span id="count">0</span>
<script>
  const button = document.querySelector('#like');
  const count = document.querySelector('#count');
  let likes = 0;
  button.addEventListener('click', () => {
    likes += 1;
    count.textContent = likes;
  });
<\/script>
\`\`\`

## Key ideas

- \`document.querySelector\` finds elements with CSS selectors.
- \`addEventListener\` runs a function when something happens (click, input, submit).
- \`textContent\` sets plain text. Prefer it to \`innerHTML\` for user-supplied text: \`innerHTML\` would run any HTML or script inside it (a **cross-site scripting** hole).

## Fetching data

\`\`\`js
const response = await fetch('/api/courses');
if (!response.ok) throw new Error('Could not load courses');
const courses = await response.json();
\`\`\`

\`fetch\` returns a promise; \`await\` waits for it without freezing the page. Always handle the failure case: networks drop and servers return errors.`},{moduleIndex:2,position:2,module:"Interactivity",title:"HTTP and REST APIs",kind:"reading",minutes:20,resources:[],content:"# HTTP and REST APIs\n\nThe web runs on **HTTP**: a client sends a request, a server sends a response.\n\n| Method | Typical use | Example |\n|---|---|---|\n| `GET` | read | `GET /api/courses/12` |\n| `POST` | create | `POST /api/courses` |\n| `PUT` / `PATCH` | update | `PUT /api/courses/12` |\n| `DELETE` | remove | `DELETE /api/courses/12` |\n\n## Status codes\n\n- `200 OK`, `201 Created`: success.\n- `400 Bad Request`: the input is invalid.\n- `401 Unauthorized`: not signed in. `403 Forbidden`: signed in but not allowed.\n- `404 Not Found`, `409 Conflict` (for example, already enrolled).\n- `500 Internal Server Error`: a bug on the server.\n\n## Authentication with tokens\n\nAfter sign-in, many APIs return a **JSON Web Token (JWT)**. The client sends it with every request:\n\n```\nAuthorization: Bearer eyJhbGciOi...\n```\n\nThe server checks the token's signature and expiry on every request, and must **still check permissions**: a valid student token must not be able to mark assignments."}]},U="Demo1234",J=[{key:"admin",email:"admin@campuslearn.ac.za",role:"admin",title:null,firstName:"Zanele",lastName:"Dube",department:"Academic Administration"},{key:"nkosi",email:"thabo.nkosi@campuslearn.ac.za",role:"lecturer",title:"Dr",firstName:"Thabo",lastName:"Nkosi",department:"Computer Science",bio:"Teaches programming and software engineering. Research interests: computing education and automated feedback."},{key:"naidoo",email:"sarah.naidoo@campuslearn.ac.za",role:"lecturer",title:"Prof",firstName:"Sarah",lastName:"Naidoo",department:"Information Systems",bio:"Database systems and data governance. Fifteen years in banking IT before joining the university."},{key:"vdmerwe",email:"pieter.vandermerwe@campuslearn.ac.za",role:"lecturer",title:"Dr",firstName:"Pieter",lastName:"van der Merwe",department:"Data Science",bio:"Data engineering and cloud data platforms."},{key:"mokoena",email:"lerato.mokoena@campuslearn.ac.za",role:"lecturer",title:"Ms",firstName:"Lerato",lastName:"Mokoena",department:"Computer Science",bio:"Web development and user experience design."},{key:"botha",email:"johan.botha@campuslearn.ac.za",role:"lecturer",title:"Mr",firstName:"Johan",lastName:"Botha",department:"Data Science",bio:"Machine learning engineer, part-time lecturer."}],K=[["Naledi","Khumalo"],["Sipho","Dlamini"],["Ayesha","Patel"],["Johan","Pretorius"],["Lindiwe","Sithole"],["Kagiso","Molefe"],["Megan","Fourie"],["Tshepo","Mabena"],["Zinhle","Ngcobo"],["Ruan","Venter"],["Anele","Mthembu"],["Priya","Govender"],["Thato","Ramaphosa"],["Chloé","du Plessis"],["Mpho","Letsoalo"],["Bongani","Zulu"],["Fatima","Ismail"],["Lwazi","Ndlovu"],["Keabetswe","Modise"],["Daniel","Kruger"],["Nomvula","Shabalala"],["Ethan","Naidu"],["Refilwe","Maseko"],["Sibusiso","Cele"]],Z=[{code:"CS101",title:"Introduction to Programming with Python",lecturer:"nkosi",department:"Computer Science",credits:16,level:"Undergraduate",term:"Semester 1, 2026",capacity:120,schedule:"Mon & Wed 08:00–09:30",location:"Lecture Hall B2",summary:"Variables, decisions, loops and functions in Python, with weekly labs and automatic feedback.",description:`A first course in programming for students with no prior experience. You will learn to break problems into steps, express them in Python, and test that your code works.

**Outcomes**
- Write programs that read input, make decisions and repeat work
- Structure code into functions and test them
- Read error messages and debug systematically

**Assessment**: three labs (30%), two quizzes (20%), a test (20%) and a final exam (30%, written in the exam period).`,modules:[{title:"Getting started",summary:"What programming is, and your first Python programs.",unlockDays:-42},{title:"Variables, types and expressions",summary:"Storing values and calculating with them.",unlockDays:-35},{title:"Making decisions",summary:"Conditions, if statements and validating input.",unlockDays:-28},{title:"Loops",summary:"Repeating work with while and for.",unlockDays:-14},{title:"Functions",summary:"Reusable, testable code.",unlockDays:6}]},{code:"DB201",title:"Database Systems",lecturer:"naidoo",department:"Information Systems",credits:16,level:"Undergraduate",term:"Semester 1, 2026",capacity:90,schedule:"Tue 10:00–12:00, Thu 14:00–15:00",location:"Lab 3.12",summary:"Relational design, SQL from SELECT to window functions, normalisation, transactions and indexing on SQL Server.",description:`How relational databases store, protect and serve data. The course is hands-on: every week you write SQL against a real SQL Server database.

**Outcomes**
- Design a normalised schema from requirements and draw its ERD
- Write correct, readable SQL for reporting questions
- Explain transactions, isolation and indexes, and use them

**Assessment**: design assignment (15%), SQL reporting assignment (20%), quizzes (15%), midterm test (20%), final exam (30%).`,modules:[{title:"The relational model",summary:"Tables, keys, constraints and data types.",unlockDays:-42},{title:"Querying with SQL",summary:"SELECT, filtering, sorting and joins.",unlockDays:-35},{title:"Aggregation and reporting",summary:"GROUP BY, HAVING and building reports.",unlockDays:-24},{title:"Database design",summary:"Normalisation and ERDs.",unlockDays:-14},{title:"Transactions and performance",summary:"ACID, concurrency and indexes.",unlockDays:-2}]},{code:"DE301",title:"Data Engineering Fundamentals",lecturer:"vdmerwe",department:"Data Science",credits:20,level:"Undergraduate",term:"Semester 1, 2026",capacity:60,schedule:"Fri 09:00–12:00",location:"Data Lab 1",summary:"Pipelines, idempotent loads, dimensional modelling, data quality and orchestration.",description:`How data gets from source systems to trustworthy dashboards. Prerequisite: DB201.

**Outcomes**
- Design batch pipelines that can be safely re-run
- Model data as star schemas with slowly changing dimensions
- Build data quality gates and schedule pipelines with an orchestrator

**Assessment**: design brief (20%), modelling project (30%), quiz (10%), test (40%).`,modules:[{title:"Pipelines",summary:"What data engineers build; ETL, ELT and idempotency.",unlockDays:-40},{title:"Modelling for analytics",summary:"Star schemas and slowly changing dimensions.",unlockDays:-20},{title:"Data quality and operations",summary:"Data tests, quality gates and orchestration.",unlockDays:-3}]},{code:"WD201",title:"Web Development Fundamentals",lecturer:"mokoena",department:"Computer Science",credits:12,level:"Undergraduate",term:"Semester 1, 2026",capacity:80,schedule:"Wed 13:00–16:00",location:"Lab 2.04",summary:"Semantic HTML, responsive CSS, JavaScript and talking to APIs.",description:`Build accessible, responsive web pages and make them interactive.

**Assessment**: profile page project (40%), quiz (20%), final project (40%).`,modules:[{title:"Structure and style",summary:"HTML and CSS layout.",unlockDays:-21},{title:"Interactivity",summary:"The DOM, events and HTTP APIs.",unlockDays:-7}]},{code:"AI301",title:"Introduction to Machine Learning",lecturer:null,department:"Data Science",credits:20,level:"Undergraduate",term:"Semester 2, 2026",capacity:60,schedule:"To be confirmed",location:null,status:"draft",summary:"Supervised learning, model evaluation and responsible AI. Opens in semester 2.",description:"Draft course: waiting for a lecturer to be assigned and the content to be built.",modules:[]},{code:"CS100",title:"Computer Literacy (2025)",lecturer:"nkosi",department:"Computer Science",credits:8,level:"Undergraduate",term:"Semester 2, 2025",capacity:200,schedule:"Archived",location:null,status:"archived",summary:"Last year’s computer literacy course, kept for records.",description:"Archived.",modules:[]}],X={CS101:[{title:"Lab 1: Receipt printer",module:1,due:-30,points:20,weight:10,submissionType:"both",instructions:"Complete the lab task in **Your first program**. Submit `receipt.py` and paste one example run in the text box.\n\n**Marking (20)**: correct output and formatting (10), uses `float()` and an f-string to two decimals (5), clear variable names and a comment (5)."},{title:"Lab 2: Grade calculator",module:3,due:-9,points:30,weight:10,submissionType:"both",instructions:"Complete the lab task in **Validating input**. Submit `grade.py` and a table of your boundary tests (input, expected, actual).\n\n**Marking (30)**: correct bands including the supplementary range (12), handles non-numbers and out-of-range input (8), boundary test table (6), code quality (4). Late work loses 10% per day."},{title:"Lab 3: Functions and tests",module:5,due:10,points:30,weight:10,submissionType:"file",instructions:"Complete the lab task in **Testing your functions**. Submit `marks.py` and `test_marks.py` (a zip is fine).\n\n**Marking (30)**: each function correct (3 × 6), tests cover boundaries and the empty list (8), docstrings (4)."}],DB201:[{title:"Design assignment: library ERD",module:1,due:-20,points:50,weight:15,submissionType:"both",instructions:"A small community library lends books to members. A book can have several copies and several authors; a member can borrow up to five copies at a time, and returns can be late.\n\n1. Draw an ERD (crow’s-foot notation) with all keys and cardinalities.\n2. Write the `CREATE TABLE` statements, with primary keys, foreign keys and at least three `CHECK` or `UNIQUE` constraints that enforce the rules.\n\nSubmit a PDF of the ERD and a `.sql` file."},{title:"SQL reporting assignment",module:3,due:5,points:20,weight:20,submissionType:"both",instructions:"Answer the five questions in **Lab: a results report**. Paste each query in the text box with a one-line explanation, and attach screenshots of the results."}],DE301:[{title:"Pipeline design brief",module:1,due:-12,points:40,weight:20,submissionType:"both",instructions:`A retailer exports orders from its point-of-sale system every night as CSV files that sometimes arrive late or twice. Write a two-page design for a pipeline that loads them into a warehouse.

Cover: bronze/silver/gold layers, how loads stay idempotent (duplicate and late files), the watermark, three data-quality tests that would stop publishing, and how you would backfill a month.`},{title:"Modelling project: student success star schema",module:2,due:14,points:60,weight:30,submissionType:"file",instructions:"Design a star schema that lets the faculty analyse lesson completion, submissions and marks by student, course, programme and week.\n\nDeclare the grain of each fact table, list every dimension with its attributes, show which dimension needs Type 2 history and why, and include the SQL to create the tables. Submit a PDF and a `.sql` file."}],WD201:[{title:"Project 1: Responsive profile page",module:1,due:8,points:40,weight:40,submissionType:"both",instructions:`Build a one-page professional profile with semantic HTML and CSS grid or flexbox. It must work from 360 px to 1440 px wide, have a contact form with labels, and pass the browser’s accessibility checker with no errors.

Submit a link to the page (GitHub Pages is fine) and a zip of the code.`}]},L=(a,d,y=1,s)=>({type:"truefalse",prompt:a,answer:d,points:y,explanation:s}),u=(a,d,y,s=1,i)=>({type:"single",prompt:a,options:d.map((v,p)=>({id:"abcdef"[p],text:v})),answer:y,points:s,explanation:i}),N=(a,d,y,s=2,i)=>({type:"multiple",prompt:a,options:d.map((v,p)=>({id:"abcdef"[p],text:v})),answer:y,points:s,explanation:i}),x=(a,d,y=1,s)=>({type:"short",prompt:a,answer:d,points:y,explanation:s}),I=(a,d,y=0,s=1,i)=>({type:"numeric",prompt:a,answer:{value:d,tolerance:y},points:s,explanation:i}),_=(a,d=5)=>({type:"essay",prompt:a,points:d}),$={CS101:[{title:"Quiz 1: Python basics",kind:"quiz",module:2,opens:-32,closes:-24,timeLimitMin:20,attemptsAllowed:2,weight:10,showAnswers:"after_close",shuffleQuestions:!0,description:"Covers modules 1 and 2. Two attempts; your best counts.",questions:[u("What does `input()` return?",["An int","A string","Whatever type the user typed","A float"],"b",1,"input() always returns a string; convert it with int() or float()."),I("What is the value of `17 // 5`?",3,0,1,"// is floor division."),I("What is the value of `17 % 5`?",2,0,1,"% gives the remainder."),u("Which name is a valid Python variable?",["2nd_mark","student-count","student_count","class"],"c",1,"Names cannot start with a digit, contain hyphens or be keywords."),L('`"Age: " + 19` runs without an error.',!1,1,"You cannot add a str and an int; use an f-string."),x("Which built-in function gives the number of characters in a string?",["len","len()"],1)]},{title:"Quiz 2: Decisions and loops",kind:"quiz",module:4,opens:-5,closes:4,timeLimitMin:25,attemptsAllowed:2,weight:10,showAnswers:"after_close",shuffleQuestions:!0,description:"Covers modules 3 and 4.",questions:[u("What does `range(2, 10, 3)` produce?",["2, 5, 8","2, 5, 8, 11","3, 6, 9","2, 4, 6, 8"],"a",1,"Start 2, step 3, stop before 10."),u(`A mark of 75 is entered. What prints?

\`\`\`python
if mark >= 50:
    print("Pass")
elif mark >= 75:
    print("Distinction")
\`\`\``,["Pass","Distinction","Pass and Distinction","Nothing"],"a",2,"Only the first true branch runs, so the stricter test must come first."),N("Which statements end or skip part of a loop?",["break","continue","pass","return (inside a function)"],["a","b","d"],2,"pass does nothing."),L("`0 <= mark <= 100` is valid Python.",!0,1,"Python supports chained comparisons."),I("How many times does `for i in range(5): for j in range(3): print(i, j)` print?",15,0,1),x('Which exception does `int("abc")` raise?',["ValueError"],1)]},{title:"Test 1",kind:"test",module:4,opens:12,closes:13,timeLimitMin:45,attemptsAllowed:1,weight:20,showAnswers:"after_close",shuffleQuestions:!1,description:"Covers modules 1–4. One attempt, 45 minutes, closed book. Make sure your connection is stable before you start: the timer keeps running if you leave the page.",questions:[u('Which loop is best for "keep asking until the input is valid"?',["for","while","range","if"],"b",2),I("What is `2 ** 3 + 10 % 4`?",10,0,2),L("`round(2.5)` gives 3 in Python.",!1,2,"Python rounds halves to the nearest even number (banker’s rounding), so round(2.5) is 2."),N("Which of these are bool values in Python?",["True","true","False","0"],["a","c"],2),_("Explain the difference between `=` and `==`, with an example of a bug caused by mixing them up.",4)]}],DB201:[{title:"Quiz 1: Keys and SELECT",kind:"quiz",module:2,opens:-24,closes:-15,timeLimitMin:20,attemptsAllowed:2,weight:7.5,showAnswers:"after_close",shuffleQuestions:!0,description:"Covers modules 1 and 2.",questions:[u("A foreign key…",["must be unique","refers to a primary key in another table","can never be NULL","is the same as an index"],"b",1),x("Which keyword filters rows before grouping?",["WHERE"],1),u("Which condition finds rows with no phone number?",["phone = NULL","phone IS NULL","phone = ''","phone == NULL"],"b",1),u("Which data type should store money?",["FLOAT","DECIMAL(12,2)","NVARCHAR(20)","REAL"],"b",1,"FLOAT is approximate."),N("Which queries return students with no enrolments?",["LEFT JOIN enrolments … WHERE e.enrolment_id IS NULL","INNER JOIN enrolments … WHERE e.enrolment_id IS NULL","WHERE NOT EXISTS (SELECT 1 FROM enrolments e WHERE e.student_id = s.student_id)","WHERE student_id <> ALL enrolments"],["a","c"],2)]},{title:"Midterm test",kind:"test",module:4,opens:-4,closes:-3,timeLimitMin:60,attemptsAllowed:1,weight:20,showAnswers:"after_close",shuffleQuestions:!1,description:"Modules 1–4. 60 minutes, one attempt. The design question is marked by your lecturer.",questions:[u("In which logical order does SQL process these clauses?",["SELECT, FROM, WHERE, GROUP BY","FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY","FROM, SELECT, WHERE, ORDER BY","WHERE, FROM, GROUP BY, SELECT"],"b",2),L("A table in 2NF can still have a non-key column that depends on another non-key column.",!0,2,"That is a transitive dependency, removed by 3NF."),u("A many-to-many relationship between students and courses becomes…",["a foreign key in students","a foreign key in courses","a junction table with two foreign keys","a CHECK constraint"],"c",2),I("A query joins 200 students to 15 courses with no join condition. How many rows?",3e3,0,2),_("A hospital records each patient visit with the patient’s name, address, the doctor’s name and specialisation, and the medicines prescribed. Normalise this to 3NF: list your tables with their keys and explain each step.",8)]},{title:"Quiz 2: Transactions and indexes",kind:"quiz",module:5,opens:20,closes:27,timeLimitMin:20,attemptsAllowed:2,weight:7.5,showAnswers:"after_close",shuffleQuestions:!0,description:"Covers module 5.",questions:[x('Which letter of ACID means "all or nothing"?',["A","Atomicity"],1),u("An index on (course_id, status) helps which filter most?",["status only","course_id only, or course_id and status","neither","only ORDER BY"],"b",1),L("Indexes make inserts faster.",!1,1,"Every index must be updated on insert.")]}],DE301:[{title:"Quiz: Pipelines and modelling",kind:"quiz",module:2,opens:-6,closes:5,timeLimitMin:20,attemptsAllowed:1,weight:10,showAnswers:"after_close",shuffleQuestions:!0,description:"Covers modules 1 and 2. One attempt.",questions:[u("A pipeline is idempotent when…",["it runs in under a minute","running it twice gives the same result as once","it only uses SQL","it never fails"],"b",2),u("Which slowly-changing-dimension type keeps history by adding rows?",["Type 0","Type 1","Type 2","Type 3"],"c",1),N("Which measures are additive across every dimension?",["Sales amount","Units sold","Account balance","Profit margin %"],["a","b"],2),x("What should you declare before designing a fact table?",["grain","the grain"],1)]},{title:"Test: Data engineering",kind:"test",module:3,opens:7,closes:8,timeLimitMin:60,attemptsAllowed:1,weight:40,showAnswers:"never",shuffleQuestions:!1,description:"All modules. 60 minutes.",questions:[u("A file is loaded twice by mistake. Which approach avoids duplicates?",["INSERT every row","MERGE on the business key","TRUNCATE the source","Add an index"],"b",2),_("Design quality gates for a daily sales pipeline: which tests run, where they run, and what happens when one fails.",10)]}],WD201:[{title:"Quiz: HTML and CSS",kind:"quiz",module:1,opens:-3,closes:6,timeLimitMin:15,attemptsAllowed:3,weight:20,showAnswers:"immediately",shuffleQuestions:!0,description:"Three attempts; you see the answers straight after each attempt.",questions:[u("Which element should wrap the main navigation links?",["<div>","<nav>","<menu>","<section>"],"b",1),L('Browser validation (required, type="email") means the server does not need to validate.',!1,1),u("Which CSS creates as many 240px+ columns as fit?",["grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))","display: flex; width: 240px","columns: 240px","float: left"],"a",1),x("Which attribute gives an image its text alternative?",["alt"],1)]}]},ee=[{course:null,author:"admin",days:-2,pinned:!0,title:"Exam timetable published",body:"The semester 1 examination timetable is now available. Check your venues and times, and report any clashes to the faculty office by Friday."},{course:"CS101",author:"nkosi",days:-1,pinned:!0,title:"Quiz 2 is open",body:"Quiz 2 (decisions and loops) is open until Sunday 23:59. You have two attempts and your best counts. Revise the boundary-testing lab first."},{course:"CS101",author:"nkosi",days:-16,pinned:!1,title:"Lab 1 marks released",body:'Lab 1 is marked. Most of you lost marks on number formatting: use f"{total:.2f}". Feedback is on each submission.'},{course:"DB201",author:"naidoo",days:-3,pinned:!0,title:"Midterm results and essay marking",body:"The automatically marked part of the midterm is released. I am marking the normalisation question this week."},{course:"DB201",author:"naidoo",days:-10,pinned:!1,title:"Extra SQL Server lab session",body:"Extra lab on Thursday 16:00 in Lab 3.12 for anyone struggling with joins."},{course:"DE301",author:"vdmerwe",days:-4,pinned:!1,title:"Guest lecture: a bank’s data platform",body:"Next Friday a data engineering lead from a South African bank joins us to talk about running pipelines in production."},{course:"WD201",author:"mokoena",days:-6,pinned:!1,title:"Welcome to WD201",body:"Welcome! Start with the HTML lesson and set up GitHub Pages before the first lab."}],ne=[{course:"CS101",author:0,days:-6,title:"Why does int(input()) crash when I press Enter?",body:"My grade calculator crashes with ValueError when the user just presses Enter. How do I stop that?",replies:[{author:"nkosi",days:-6,body:'Pressing Enter gives an empty string, and int("") raises ValueError. Wrap the conversion in try/except, or check `if text.strip() == ""` first. The Validating input lesson has an example.',answer:!0},{author:3,days:-5,body:"The try/except fixed it for me, thanks!"}]},{course:"CS101",author:5,days:-3,title:"for vs while for the average calculator?",body:"Is it wrong to use a for loop when the user decides how many marks to enter?",replies:[{author:2,days:-3,body:"You don’t know the count in advance, so while True with a break is cleaner."}]},{course:"DB201",author:1,days:-9,title:"LEFT JOIN returning too many rows",body:"My LEFT JOIN between students and results returns more rows than there are students. Is that normal?",replies:[{author:"naidoo",days:-9,body:"Yes: a student with three results appears three times. Group by the student, or join to an aggregated subquery if you need one row per student.",answer:!0}]},{course:"DE301",author:4,days:-2,title:"Watermark vs replacing partitions?",body:"When would you choose a watermark over replacing a whole day partition?",replies:[]}],D=864e5,B=["I tested every boundary listed in the brief and included the table below. The trickiest part was the supplementary range.","My solution is attached. I added comments explaining each step and tested it with the examples from class.","Please see the attached file. I was not sure about the last part, so I explained my assumptions in the document.","Attached. I used the approach from the lesson and checked the output against the expected values."],te=["Excellent, well structured and fully tested.","Good work. Check your edge cases more carefully.","Solid attempt; the formatting needs attention.","Some parts are missing. Come to consultation hours if you are stuck.","Clear and correct. Nice use of functions."];async function oe(a,{now:d=new Date,hashRounds:y=8}={}){var q,P,W;const s=(e,l=9)=>{const m=new Date(d.getTime()+e*D);return m.setUTCHours(l,0,0,0),m.toISOString()},i=j(20260308),v=await z.hash(U,y),p={};for(const e of J)p[e.key]=await a.insert("users",{email:e.email,passwordHash:v,role:e.role,title:e.title,firstName:e.firstName,lastName:e.lastName,department:e.department,bio:e.bio||null,studentNumber:null,active:!0,createdAt:s(-120),lastLoginAt:s(-1,7)});const T=[];for(const[e,[l,m]]of K.entries()){const w=`${l}.${m}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z.]/g,""),k=await a.insert("users",{email:`${w}@student.campuslearn.ac.za`,passwordHash:v,role:"student",title:null,firstName:l,lastName:m,studentNumber:`2026${String(1001+e)}`,department:e%3===0?"Information Systems":"Computer Science",bio:null,active:e!==23,createdAt:s(-60),lastLoginAt:e<18?s(-Math.floor(i()*6),8+e%10):s(-25)});k.ability=e===0?.86:e===7||e===15?.32:.45+i()*.5,k.engagement=e===7||e===15?.25:.55+i()*.45,T.push(k)}const O=e=>typeof e=="number"?T[e]:p[e],C={};for(const e of Z){const l=await a.insert("courses",{code:e.code,title:e.title,summary:e.summary,description:e.description,department:e.department,credits:e.credits,level:e.level,term:e.term,capacity:e.capacity,startDate:s(-45),endDate:s(60),schedule:e.schedule,location:e.location,enrolmentOpen:e.status!=="archived",lecturerId:e.lecturer?p[e.lecturer].id:null,status:e.status||"published",createdAt:s(-90)});if(C[e.code]=l.id,l.status!=="published")continue;const m=[];for(const[n,o]of e.modules.entries())m.push(await a.insert("modules",{courseId:l.id,title:o.title,summary:o.summary,position:n+1,published:!0,unlockAt:s(o.unlockDays,6)}));const w=[];for(const n of V[e.code]||[]){const o=m[n.moduleIndex-1];w.push(await a.insert("lessons",{courseId:l.id,moduleId:o.id,title:n.title,kind:n.kind,content:n.content,videoUrl:null,durationMin:n.minutes,resources:n.resources,position:n.position,published:!0}))}const k=T.filter((n,o)=>e.code==="CS101"?o<22:e.code==="DB201"?o%4!==3||o===0:e.code==="DE301"?o<12&&o!==6:o%2===0);for(const n of k)await a.insert("enrolments",{courseId:l.id,userId:n.id,status:"active",enrolledAt:s(-44+Math.floor(i()*5))});const Q=d.toISOString(),F=w.filter(n=>m.find(o=>o.id===n.moduleId).unlockAt<=Q);for(const n of k){const o=Math.round(F.length*Math.min(1,n.engagement*(.8+i()*.4)));for(const[c,S]of F.slice(0,o).entries()){const h=m.find(g=>g.id===S.moduleId).unlockAt,r=Math.min(d.getTime()-36e5,new Date(h).getTime()+(1+c%4+i()*5)*D);await a.insert("lessonProgress",{lessonId:S.id,userId:n.id,courseId:l.id,completedAt:new Date(r).toISOString()})}}for(const n of X[e.code]||[]){const o=await a.insert("assignments",{courseId:l.id,moduleId:((q=m[n.module-1])==null?void 0:q.id)||null,title:n.title,instructions:n.instructions,dueAt:s(n.due,21),points:n.points,weight:n.weight,submissionType:n.submissionType,allowLate:!0,latePenaltyPerDay:10,published:!0,createdAt:s(n.due-14)});for(const c of k){if(c===T[0]&&n.due>0)continue;const S=new Date(o.dueAt).getTime();if(!(n.due<0?i()<.55+c.engagement*.45:i()<(n.due<7?.35:.15)*c.engagement))continue;const r=n.due<0&&i()<.12?(1+Math.floor(i()*2))*D:0,g=new Date(Math.min(d.getTime()-36e5,S-(r?-r:(.2+i()*4)*D))).toISOString(),E=n.due<-5||n.due<0&&i()<.5,f=Math.round(n.points*Math.min(1,Math.max(.2,c.ability+(i()-.5)*.25))),A=G(o,g);await a.insert("submissions",{assignmentId:o.id,courseId:l.id,userId:c.id,attempt:1,text:B[Math.floor(i()*B.length)],files:[{name:`${n.title.split(":")[0].replace(/\W+/g,"_").toLowerCase()}_${c.lastName.toLowerCase().replace(/\W/g,"")}.pdf`,size:18,type:"application/pdf",data:"JVBERi0xLjQKJSBzYW1wbGU="}],submittedAt:g,late:g>o.dueAt,status:E?"graded":"submitted",rawScore:E?f:null,score:E?Math.round(f*(1-A/100)*10)/10:null,feedback:E?te[Math.min(4,Math.floor((1-c.ability)*5))]:null,gradedAt:E?s(Math.min(-1,n.due+4)):null,gradedBy:E?l.lecturerId:null})}}for(const n of $[e.code]||[]){const o=await a.insert("quizzes",{courseId:l.id,moduleId:((P=m[n.module-1])==null?void 0:P.id)||null,title:n.title,description:n.description,kind:n.kind,timeLimitMin:n.timeLimitMin,attemptsAllowed:n.attemptsAllowed,opensAt:s(n.opens,8),closesAt:s(n.closes,21),shuffleQuestions:n.shuffleQuestions,showAnswers:n.showAnswers,weight:n.weight,passMark:50,published:!0,createdAt:s(n.opens-7)}),c=[];for(const[h,r]of n.questions.entries()){const g=r.type==="short"?Array.isArray(r.answer)?r.answer:[r.answer]:r.type==="essay"?null:r.answer;c.push(await a.insert("questions",{quizId:o.id,position:h+1,type:r.type,prompt:r.prompt,options:r.options||null,answer:g,points:r.points,explanation:r.explanation||null}))}if(n.opens>0)continue;const S=c.reduce((h,r)=>h+r.points,0);for(const h of k){if(h===T[0]&&n.closes>0)continue;const r=n.closes<0?.6+h.engagement*.4:.25*h.engagement;if(i()>r)continue;const g=new Date(Math.min(d.getTime()-72e5,new Date(o.opensAt).getTime()+i()*(Math.min(d.getTime(),new Date(o.closesAt).getTime())-new Date(o.opensAt).getTime()))),E=Math.max(3,Math.round((n.timeLimitMin||30)*(.4+i()*.55))),f={};for(const t of c){const b=i()<h.ability;t.type==="single"?f[t.id]=b?t.answer:t.options.find(M=>M.id!==t.answer).id:t.type==="multiple"?f[t.id]=b?t.answer:[t.answer[0],(W=t.options.find(M=>!t.answer.includes(M.id)))==null?void 0:W.id].filter(Boolean):t.type==="truefalse"?f[t.id]=b?t.answer:!t.answer:t.type==="short"?f[t.id]=b?t.answer[0]:"not sure":t.type==="numeric"?f[t.id]=String(b?t.answer.value:t.answer.value+1):f[t.id]="In my answer I explain the main idea with an example from the course, then discuss where it can go wrong and how to avoid it."}const A={};let R=0,H=!1;for(const t of c){const b=Y(t,f[t.id]);b===null?n.closes<-2&&i()<.45?(A[t.id]=Math.round(t.points*Math.min(1,h.ability+(i()-.5)*.3)),R+=A[t.id]):H=!0:(A[t.id]=b,R+=b)}await a.insert("attempts",{quizId:o.id,userId:h.id,courseId:l.id,startedAt:g.toISOString(),deadlineAt:new Date(g.getTime()+(n.timeLimitMin||60)*6e4).toISOString(),submittedAt:new Date(g.getTime()+E*6e4).toISOString(),answers:f,questionOrder:c.map(t=>t.id),score:R,maxScore:S,marks:A,needsMarking:H})}}}for(const e of ee)await a.insert("announcements",{courseId:e.course?C[e.course]:null,authorId:p[e.author].id,title:e.title,body:e.body,pinned:e.pinned,createdAt:s(e.days,10)});for(const e of ne){const l=e.replies.length?e.replies[e.replies.length-1].days:e.days,m=await a.insert("threads",{courseId:C[e.course],authorId:O(e.author).id,title:e.title,body:e.body,pinned:!1,locked:!1,createdAt:s(e.days,11),lastActivityAt:s(l,15)});for(const w of e.replies)await a.insert("posts",{threadId:m.id,authorId:O(w.author).id,body:w.body,createdAt:s(w.days,15),editedAt:null,isAnswer:!!w.answer})}return await a.insert("auditLog",{userId:p.admin.id,action:"seed",entity:"system",entityId:null,detail:"Sample university created",at:d.toISOString()}),{password:U,accounts:[{role:"student",name:"Naledi Khumalo",email:T[0].email},{role:"lecturer",name:"Dr Thabo Nkosi",email:p.nkosi.email},{role:"lecturer",name:"Prof Sarah Naidoo",email:p.naidoo.email},{role:"admin",name:"Zanele Dube",email:p.admin.email}]}}export{U as PASSWORD,oe as seed};
