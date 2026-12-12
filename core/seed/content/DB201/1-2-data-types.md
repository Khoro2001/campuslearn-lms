---
module: The relational model
title: Choosing data types
kind: reading
minutes: 15
---
# Choosing data types

Every column has a data type. Choosing well saves space, prevents bad data and makes queries faster.

| Need | SQL Server type | Notes |
|---|---|---|
| Whole numbers | `INT`, `BIGINT` | `INT` holds about ±2.1 billion |
| Money | `DECIMAL(12,2)` | exact; never use `FLOAT` for money |
| Measurements | `FLOAT` | approximate, fast |
| Short text | `NVARCHAR(100)` | `N` = Unicode, so names like *Nqobile* or *Zoë* work |
| Long text | `NVARCHAR(MAX)` | essays, descriptions |
| Dates | `DATE`, `DATETIME2` | store dates as dates, not text |
| Yes/no | `BIT` | 0 or 1 |

## NULL

`NULL` means *unknown* or *not applicable*. It is not zero and not an empty string. Any comparison with `NULL` using `=` is unknown, so you must write `IS NULL` / `IS NOT NULL`:

```sql
SELECT * FROM students WHERE phone IS NULL;
```

Decide for every column whether it may be missing, and add `NOT NULL` when it may not.

## Why types matter

Storing dates as text (`'03/04/2026'`) looks harmless until you sort them, or someone types `'2026-04-03'`. A `DATE` column sorts correctly, rejects `'31/02/2026'` and works with date functions such as `DATEADD` and `DATEDIFF`.
