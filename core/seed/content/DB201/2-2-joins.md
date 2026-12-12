---
module: Querying with SQL
title: Joining tables
kind: reading
minutes: 30
---
# Joining tables

Normalised data is spread across tables, so most real questions need a **join**.

```sql
SELECT s.first_name, s.last_name, c.code, e.enrolled_on
FROM enrolments AS e
JOIN students   AS s ON s.student_id = e.student_id
JOIN courses    AS c ON c.course_id  = e.course_id
WHERE c.code = 'DB201';
```

The `ON` clause says which rows belong together. Table aliases (`e`, `s`, `c`) keep the query short.

## INNER JOIN vs LEFT JOIN

- **INNER JOIN** (or just `JOIN`) keeps only rows that have a match in both tables.
- **LEFT JOIN** keeps **every** row from the left table and fills the right side with `NULL` where there is no match.

Which students have never enrolled in anything?

```sql
SELECT s.student_id, s.first_name
FROM students AS s
LEFT JOIN enrolments AS e ON e.student_id = s.student_id
WHERE e.enrolment_id IS NULL;
```

This **anti-join** pattern is one of the most useful in SQL.

## A common mistake

Forgetting or getting the `ON` condition wrong produces a **Cartesian product**: every row matched with every row. 1 000 students × 50 courses suddenly becomes 50 000 rows. If a result is far bigger than you expected, check your joins first.
