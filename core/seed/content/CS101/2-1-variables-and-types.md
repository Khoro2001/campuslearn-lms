---
module: Variables, types and expressions
title: Variables and data types
kind: reading
minutes: 20
---
# Variables and data types

A variable is created the first time you assign to it with `=`:

```python
course = "CS101"
credits = 12
average = 67.5
passed = True
```

Read `=` as *"now refers to"*, not *"equals"*. The statement `credits = credits + 4` is perfectly valid: take the current value, add 4, and store the result.

## The core types

| Type | Example | Used for |
|---|---|---|
| `int` | `42`, `-7` | whole numbers, counts |
| `float` | `3.14`, `0.5` | measurements, averages |
| `str` | `"Pretoria"` | text |
| `bool` | `True`, `False` | yes/no facts |

`type(value)` tells you the type. Python decides types at run time (it is *dynamically typed*), but every value still has exactly one type.

## Naming rules and good names

- Letters, digits and `_`, not starting with a digit.
- Case matters: `Total` and `total` are different.
- Use `snake_case` and descriptive names: `student_count` beats `sc`.

## Converting between types

```python
int("12")      # 12
float("7.5")   # 7.5
str(3)         # "3"
int(9.99)      # 9  (cuts off, does not round)
round(9.99)    # 10
```

A common bug is joining a number to a string with `+`: `"Age: " + 19` fails. Use `f"Age: {19}"` instead.
