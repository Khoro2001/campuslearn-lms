---
module: Querying with SQL
title: SELECT, WHERE and ORDER BY
kind: reading
minutes: 25
---
# SELECT, WHERE and ORDER BY

`SELECT` reads data. Its simplest form lists the columns you want and the table they come from:

```sql
SELECT first_name, last_name, email
FROM students;
```

Avoid `SELECT *` in real code: name the columns you need, so the query keeps working when columns are added.

## Filtering rows with WHERE

```sql
SELECT first_name, last_name
FROM students
WHERE enrolment_year = 2026
  AND programme = 'BIT';
```

Useful operators:

- `=`, `<>`, `<`, `>`, `<=`, `>=`
- `BETWEEN 50 AND 74` (inclusive)
- `IN ('BIT', 'BCom')`
- `LIKE 'Mo%'` (`%` = any characters, `_` = one character)
- `IS NULL`

## Sorting with ORDER BY

```sql
SELECT student_id, mark
FROM results
ORDER BY mark DESC, student_id;
```

Without `ORDER BY`, a database may return rows in **any** order, even if it looks sorted today.

## Limiting rows

```sql
SELECT TOP (10) student_id, mark
FROM results
ORDER BY mark DESC;            -- SQL Server

-- PostgreSQL / MySQL: ... ORDER BY mark DESC LIMIT 10;
```

## The logical order of a query

You *write* `SELECT … FROM … WHERE … ORDER BY`, but the database *processes* it as **FROM → WHERE → SELECT → ORDER BY**. That is why you cannot use a column alias from `SELECT` inside `WHERE`.
