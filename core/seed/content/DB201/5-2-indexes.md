---
module: Transactions and performance
title: Indexes and query plans
kind: reading
minutes: 20
---
# Indexes and query plans

Without an index, finding one student by email means reading **every** row (a *table scan*). An **index** is a sorted structure (usually a B-tree) that lets the database jump straight to the matching rows, like the index at the back of a textbook.

```sql
CREATE INDEX ix_students_email ON students (email);
```

Primary keys and `UNIQUE` constraints create indexes automatically.

## What to index

- Columns used to **filter** (`WHERE email = ...`).
- Columns used to **join** (foreign keys such as `enrolments.course_id`).
- Columns used to **sort** large results.

A **composite index** on `(course_id, status)` helps queries that filter on `course_id`, or on both columns, but not on `status` alone: the column order matters.

## The cost of indexes

Every `INSERT`, `UPDATE` and `DELETE` must also update every index on the table, and indexes take disk space. Index what your queries actually need, then measure.

## Reading a query plan

In SQL Server Management Studio, press **Ctrl + M** (*Include Actual Execution Plan*) before running a query. Look for:

- **Index Seek:** good, the index was used to jump to rows;
- **Table/Clustered Index Scan** on a big table: often a missing index;
- thick arrows: many rows flowing between steps.

Always check the plan with realistic amounts of data: everything is fast with ten rows.
