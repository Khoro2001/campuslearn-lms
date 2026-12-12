---
module: Data quality and operations
title: Orchestration and scheduling
kind: reading
minutes: 20
---
# Orchestration and scheduling

Real pipelines have many steps with dependencies: load the customers before the orders, transform both, run the tests, then refresh the dashboard. An **orchestrator** (Apache Airflow, Azure Data Factory, Dagster, Prefect, or GitHub Actions for small projects) runs these steps as a **DAG**, a directed acyclic graph.

```
extract_customers ─┐
                   ├─> transform ─> test ─> publish
extract_orders ────┘
```

## What an orchestrator gives you

- **Scheduling:** run at 02:00 every day, or when a file lands.
- **Dependencies:** a step only runs when its upstream steps succeeded.
- **Retries:** transient failures (a network timeout) are retried automatically. This is why every step must be idempotent.
- **Backfills:** rerun a date range after fixing a bug.
- **Alerting and history:** who failed, when, and with what error.

## Design tips

1. Keep each task small and focused; it is easier to retry and debug.
2. Pass **dates or partitions** into tasks (`run_date = 2026-03-02`), never "now". Then a backfill of last month is just the same tasks with different dates.
3. Make failures loud: an alert to a channel people actually read.
