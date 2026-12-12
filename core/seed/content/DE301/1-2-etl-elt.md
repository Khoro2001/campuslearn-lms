---
module: Pipelines
title: ETL, ELT and idempotent loads
kind: reading
minutes: 25
---
# ETL, ELT and idempotent loads

**ETL** transforms data *before* loading it into the warehouse. **ELT** loads raw data first and transforms it *inside* the warehouse with SQL. Cloud warehouses made ELT the default: storage is cheap, and SQL transformations are easy to version, test and rerun.

## Full and incremental loads

- **Full load:** copy everything every time. Simple, but slow and expensive as data grows.
- **Incremental load:** copy only what changed since the last run, usually tracked with a **watermark** such as the highest `updated_at` seen so far.

```sql
SELECT *
FROM source.orders
WHERE updated_at > @last_watermark;
```

## Idempotency: the most important property

A pipeline is **idempotent** if running it twice gives the same result as running it once. Failures and retries are normal, so this property is essential.

Appending blindly is *not* idempotent: a retry duplicates rows. Instead, **upsert** (merge) on a business key:

```sql
MERGE INTO warehouse.orders AS t
USING staging.orders AS s ON t.order_id = s.order_id
WHEN MATCHED THEN UPDATE SET t.status = s.status, t.updated_at = s.updated_at
WHEN NOT MATCHED THEN INSERT (order_id, status, updated_at)
                      VALUES (s.order_id, s.status, s.updated_at);
```

Or process data by partition (for example one day) and **replace** that whole partition on every run.

## Late-arriving data

Records sometimes arrive days late. Reprocess a sliding window (say, the last three days) on every run so late records are picked up, and idempotent loads make that reprocessing safe.
