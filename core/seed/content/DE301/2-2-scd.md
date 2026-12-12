---
module: Modelling for analytics
title: Slowly changing dimensions
kind: reading
minutes: 25
---
# Slowly changing dimensions

Dimension attributes change: a student changes programme, a product changes category. How should history be kept?

## Type 1: overwrite

Replace the old value. History is lost: last year's report now shows this year's programme. Fine for corrections (a misspelt name).

## Type 2: keep history with new rows

Add a new row for each change and mark which row was valid when:

| student_key | student_id | programme | valid_from | valid_to | is_current |
|---|---|---|---|---|---|
| 101 | S1 | BCom | 2024-02-01 | 2025-01-31 | 0 |
| 245 | S1 | BIT | 2025-02-01 | 9999-12-31 | 1 |

Facts point to the **surrogate key** (`student_key`) that was current when the event happened, so old facts keep their old context and reports stay true to history.

## Detecting changes

Compare a hash of the tracked columns between the incoming record and the current dimension row:

```sql
HASHBYTES('SHA2_256', CONCAT(programme, '|', faculty))
```

If the hash differs, close the current row (`valid_to = load_date - 1`, `is_current = 0`) and insert a new one. Do both steps **in one transaction** so the dimension is never left with zero or two current rows.
