---
module: Data quality and operations
title: Testing data, not just code
kind: reading
minutes: 25
---
# Testing data, not just code

Your code can be perfect and the data still wrong: a source system sends duplicates, a column suddenly arrives empty, a currency changes. **Data tests** catch these before anyone sees a wrong number.

## Tests every table should have

| Test | Catches |
|---|---|
| `unique` on the key | duplicated loads, broken joins |
| `not_null` on required columns | missing values upstream |
| `accepted_values` | new, unexpected codes (`status = 'REFUNDED?'`) |
| `relationships` | facts pointing to dimension rows that do not exist |
| freshness | the pipeline silently stopped yesterday |
| row-count change | today's load is 90% smaller than usual |

In SQL, a test is simply a query that should return **zero rows**:

```sql
-- duplicate keys
SELECT order_id, COUNT(*) FROM gold.orders GROUP BY order_id HAVING COUNT(*) > 1;
```

Tools such as **dbt** and **Great Expectations** let you declare these tests next to your models and run them on every load.

## Quality gates

Run the tests **before** publishing. If a critical test fails, stop the pipeline and keep yesterday's good data in place rather than publishing bad numbers. A stale dashboard with a warning is better than a confident wrong one.
