---
module: Database design
title: Entity relationship diagrams
kind: reading
minutes: 20
---
# Entity relationship diagrams

An **ERD** is a picture of the data: entities (boxes), their attributes and the relationships (lines) between them. Draw one before you write any `CREATE TABLE`.

## Cardinality

| Relationship | Example | How it becomes tables |
|---|---|---|
| One-to-one | student – student card | foreign key with a `UNIQUE` constraint |
| One-to-many | lecturer – courses | foreign key on the *many* side (`courses.lecturer_id`) |
| Many-to-many | students – courses | a **junction table** (`enrolments`) with two foreign keys |

In crow's-foot notation the "foot" sits on the *many* end of the line.

## From ERD to SQL

A many-to-many relationship often carries its own data. An enrolment has a date and a status, so the junction table becomes a real entity:

```sql
CREATE TABLE enrolments (
    student_id  INT NOT NULL REFERENCES students (student_id),
    course_id   INT NOT NULL REFERENCES courses (course_id),
    status      NVARCHAR(20) NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'dropped', 'completed')),
    enrolled_on DATE NOT NULL,
    PRIMARY KEY (student_id, course_id)
);
```

## Checklist for a good design

- Every table has a primary key.
- Every relationship is enforced with a foreign key.
- Business rules are `CHECK`, `UNIQUE` and `NOT NULL` constraints, not comments.
- Names are consistent: singular or plural, `snake_case` or `PascalCase`, but not a mix.
