---
module: Transactions and performance
title: Transactions and ACID
kind: reading
minutes: 25
---
# Transactions and ACID

A **transaction** groups statements so that they succeed or fail **together**. The classic example is a bank transfer: debiting one account without crediting the other must never happen.

```sql
BEGIN TRANSACTION;

UPDATE accounts SET balance = balance - 500 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 500 WHERE account_id = 2;

COMMIT;   -- or ROLLBACK to undo everything since BEGIN
```

## ACID

- **Atomicity:** all or nothing.
- **Consistency:** constraints hold before and after.
- **Isolation:** concurrent transactions do not see each other's half-finished work.
- **Durability:** once committed, data survives a crash.

## Concurrency problems

When two users work at once, weaker isolation allows:

- **dirty reads:** seeing uncommitted changes;
- **non-repeatable reads:** reading a row twice and getting different values;
- **phantoms:** a repeated query returns new rows.

Higher isolation levels (`REPEATABLE READ`, `SERIALIZABLE`) prevent more problems but make transactions wait for each other more often.

## A real example: the last seat

Two students try to take the last seat in a course at the same moment. Both read "29 of 30 taken", both insert, and now there are 31. The fix: check and insert **inside one transaction** at an isolation level that stops the second student reading the count until the first has finished (or lock the course row first). CampusLearn's own enrolment works exactly this way.
