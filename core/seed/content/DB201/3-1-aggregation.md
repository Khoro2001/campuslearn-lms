---
module: Aggregation and reporting
title: GROUP BY and aggregate functions
kind: reading
minutes: 25
---
# GROUP BY and aggregate functions

Aggregate functions summarise many rows into one value:

| Function | Returns |
|---|---|
| `COUNT(*)` | number of rows |
| `COUNT(col)` | number of non-NULL values |
| `SUM`, `AVG` | total, average |
| `MIN`, `MAX` | smallest, largest |

## GROUP BY

`GROUP BY` splits rows into groups and calculates the aggregate per group:

```sql
SELECT c.code,
       COUNT(*)                 AS students,
       AVG(CAST(r.mark AS DECIMAL(5,2))) AS average_mark,
       MAX(r.mark)              AS top_mark
FROM results AS r
JOIN courses AS c ON c.course_id = r.course_id
GROUP BY c.code
ORDER BY average_mark DESC;
```

Every column in `SELECT` must either be in `GROUP BY` or inside an aggregate.

`AVG` of an `INT` column in SQL Server returns an integer, which silently drops the decimals. Casting to `DECIMAL` gives the true average.

## Filtering groups with HAVING

`WHERE` filters **rows before** grouping; `HAVING` filters **groups after** grouping:

```sql
SELECT course_id, COUNT(*) AS students
FROM enrolments
WHERE status = 'active'
GROUP BY course_id
HAVING COUNT(*) >= 30;
```

The full logical order is now: **FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY**.
