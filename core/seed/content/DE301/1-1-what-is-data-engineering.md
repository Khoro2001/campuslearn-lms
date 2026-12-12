---
module: Pipelines
title: What data engineers build
kind: reading
minutes: 20
---
# What data engineers build

Analysts and data scientists need data that is **complete, correct, on time and easy to query**. Data engineers build and run the systems that deliver it.

A typical **data pipeline**:

1. **Extract** data from sources: application databases, APIs, files, event streams.
2. **Load** it into a central store: a data warehouse or a data lake.
3. **Transform** it into clean, modelled tables ready for reporting.
4. **Serve** it to dashboards, machine-learning models and other systems.
5. **Monitor** it: freshness, volume, failures and quality checks.

## Batch and streaming

- **Batch:** process data in chunks on a schedule (every night, every hour). Simple and cheap; most reporting works this way.
- **Streaming:** process events within seconds of them happening (card payments, sensor readings). Needed when a decision cannot wait, such as blocking a fraudulent payment.

## The layers of a modern platform

Many teams organise their storage in layers, often called the **medallion architecture**:

| Layer | Contents |
|---|---|
| Bronze (raw) | data exactly as it arrived, kept for replay and audit |
| Silver (clean) | typed, deduplicated, validated records |
| Gold (business) | modelled tables and metrics for reporting |

Keeping the raw copy means you can fix a transformation bug and rebuild everything downstream without asking the source system for the data again.
