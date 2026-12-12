---
module: Making decisions
title: Conditions and if statements
kind: reading
minutes: 25
---
# Conditions and if statements

Programs become useful when they can choose. A **condition** is an expression that is `True` or `False`:

```python
mark >= 50
name == "Thandi"
age != 18
```

Note the double `==` for comparison; a single `=` assigns.

## if, elif, else

```python
mark = int(input("Mark: "))

if mark >= 75:
    print("Distinction")
elif mark >= 50:
    print("Pass")
else:
    print("Fail")
```

Python checks each condition from the top and runs **only the first** block whose condition is true. The indentation (4 spaces) *is* the syntax: it tells Python which lines belong to which branch.

## Combining conditions

- `and`: both must be true. `mark >= 50 and attendance >= 80`
- `or`: at least one must be true. `day == "Sat" or day == "Sun"`
- `not`: flips a condition. `not is_registered`

Python also allows chained comparisons: `0 <= mark <= 100`.

## Common mistakes

1. Forgetting the colon `:` at the end of `if`, `elif` and `else` lines.
2. Testing ranges in the wrong order: put the strictest test (`>= 75`) first.
3. Comparing a string to a number: `input()` gives text, so convert first.

> **Try it:** a learner qualifies for exam entry with a class mark of at least 40 **and** at least 80% attendance, unless they have a medical certificate. Write the condition.
