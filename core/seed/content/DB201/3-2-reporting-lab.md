---
module: Aggregation and reporting
title: Lab: a results report
kind: lab
minutes: 45
---
# Lab: a results report

You are given three tables:

```sql
students (student_id, first_name, last_name, programme)
courses  (course_id, code, title, credits)
results  (student_id, course_id, mark)
```

Write one query for each question. Run each query, check the result makes sense, and paste the SQL and a screenshot into the **SQL reporting** assignment.

1. List every student with their programme, sorted by last name then first name.
2. For each course, show the number of students, the average mark (two decimals) and the pass rate as a percentage (a pass is 50 or more).
   *Hint:* `AVG(CASE WHEN mark >= 50 THEN 100.0 ELSE 0 END)`.
3. Show students whose average across all their courses is 75 or more (distinction candidates).
4. Show courses that **no** student has passed.
5. Show each student's best course (the course with their highest mark). If there is a tie, show both.
   *Hint:* a window function, `RANK() OVER (PARTITION BY student_id ORDER BY mark DESC)`, makes this easy.

## Marking

Each query is worth 4 marks: correct result (2), readable SQL with aliases and sensible column names (1), and a one-line explanation of your approach (1).
