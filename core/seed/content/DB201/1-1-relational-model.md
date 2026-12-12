---
module: The relational model
title: Tables, rows and keys
kind: reading
minutes: 20
resources: SQL Server documentation | https://learn.microsoft.com/en-us/sql/sql-server/
---
# Tables, rows and keys

A **relational database** stores data in **tables** (relations). Each table describes one kind of thing (students, courses, enrolments). Each **row** is one instance and each **column** is one attribute with a fixed data type.

| student_id | first_name | last_name | email |
|---|---|---|---|
| 1 | Sipho | Dlamini | sipho@uni.ac.za |
| 2 | Lerato | Mokoena | lerato@uni.ac.za |

## Primary keys

A **primary key** uniquely identifies each row. It must be unique and never empty (`NOT NULL`). Good keys are stable: an email address can change, so many systems use a meaningless number (a **surrogate key**) such as `student_id INT IDENTITY`.

## Foreign keys

A **foreign key** is a column that refers to the primary key of another table. It is how tables are related:

```sql
CREATE TABLE enrolments (
    enrolment_id INT IDENTITY PRIMARY KEY,
    student_id   INT NOT NULL REFERENCES students (student_id),
    course_id    INT NOT NULL REFERENCES courses (course_id),
    enrolled_on  DATE NOT NULL DEFAULT GETDATE()
);
```

The database now **refuses** an enrolment for a student who does not exist. This is called **referential integrity**, and it is one of the biggest reasons to use a database instead of a spreadsheet.

## Constraints are business rules

- `UNIQUE (student_id, course_id)`: a student cannot enrol twice in the same course.
- `CHECK (mark BETWEEN 0 AND 100)`: no impossible marks.

Rules enforced by the database hold for every application, script and person that touches the data.
