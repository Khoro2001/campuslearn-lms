---
module: Modelling for analytics
title: Facts, dimensions and the star schema
kind: reading
minutes: 30
---
# Facts, dimensions and the star schema

Operational databases are normalised for fast, safe updates. Analytical databases are shaped for fast, simple **reads**. The most common shape is the **star schema**.

- A **fact table** holds measurable events at a declared **grain**: one row per order line, one row per lesson completed, one row per payment.
- **Dimension tables** hold the descriptive context used to filter and group: date, customer, product, course, student.

```
              dim_date
                 |
dim_student — fact_enrolment — dim_course
                 |
            dim_programme
```

## Declare the grain first

*"One row per student per course per term"* is a grain. Every column in the fact table must be true at that grain. Mixing grains (some rows per day, some per month) is the most common modelling mistake and leads to double counting.

## Facts are additive, or not

- **Additive:** can be summed across every dimension (`amount`, `units`).
- **Semi-additive:** can be summed across some dimensions but not time (an account balance).
- **Non-additive:** must never be summed (percentages, ratios). Store the numerator and denominator instead and calculate the ratio in the report.

## A date dimension

Create one row per calendar day with helpful columns: `year`, `month_name`, `week_of_year`, `is_weekend`, `is_public_holiday`, `academic_term`. Reports then group by term or exclude public holidays with a simple join, instead of complicated date logic in every query.
