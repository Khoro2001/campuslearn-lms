---
module: Database design
title: Normalisation: 1NF to 3NF
kind: reading
minutes: 30
---
# Normalisation: 1NF to 3NF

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

1NF, and every non-key column depends on the **whole** key. Here the key is (student, course), but `lecturer_email` depends only on `course`. Move it to a `courses` table.

## Third normal form (3NF)

2NF, and no non-key column depends on **another non-key column**. If `courses` stores `lecturer_name` *and* `lecturer_email`, the email depends on the lecturer, not the course. Move lecturers into their own table and keep `lecturer_id` in `courses`.

The result:

- `students(student_id, name)`
- `lecturers(lecturer_id, name, email)`
- `courses(course_id, code, lecturer_id)`
- `enrolments(student_id, course_id)`

A handy summary of 3NF: *every non-key column depends on the key, the whole key, and nothing but the key.*

## When to denormalise

Reporting databases (data warehouses) deliberately **denormalise** into star schemas because reads matter more than updates there. Normalise operational systems; denormalise for analytics, on purpose and with care.
