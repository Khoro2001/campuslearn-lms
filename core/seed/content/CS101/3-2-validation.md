---
module: Making decisions
title: Validating input
kind: lab
minutes: 30
---
# Validating input

Real users type unexpected things. A robust program checks input before using it.

## Checking ranges

```python
mark = int(input("Mark (0-100): "))
if mark < 0 or mark > 100:
    print("That is not a valid mark.")
else:
    print("Saved.")
```

## Handling text that is not a number

`int("abc")` raises a `ValueError`. Catch it with `try` / `except`:

```python
text = input("Mark: ")
try:
    mark = int(text)
except ValueError:
    print(f"'{text}' is not a whole number.")
else:
    print("You entered", mark)
```

Only wrap the line that can fail; a bare `except:` hides real bugs.

## Lab task: grade calculator

Write `grade.py` that:

1. asks for a mark;
2. prints an error if it is not a whole number or not between 0 and 100;
3. otherwise prints the result band: **Distinction** (75+), **Pass** (50–74) or **Fail** (below 50);
4. also prints `Supplementary exam` for marks from 45 to 49.

Test it with at least these inputs: `100`, `75`, `74`, `50`, `49`, `45`, `44`, `0`, `-1`, `101`, `abc`. Choosing test values on both sides of each boundary is called **boundary testing**.
