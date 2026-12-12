---
module: Functions
title: Writing your own functions
kind: reading
minutes: 25
resources: Defining functions | https://docs.python.org/3/tutorial/controlflow.html#defining-functions
---
# Writing your own functions

A **function** is a named, reusable block of code. You have used many already: `print`, `input`, `len`. Now you will write your own.

```python
def band(mark):
    """Return the result band for a mark from 0 to 100."""
    if mark >= 75:
        return "Distinction"
    if mark >= 50:
        return "Pass"
    return "Fail"

print(band(81))   # Distinction
```

- `def` starts the definition; `mark` is a **parameter**.
- `return` sends a value back to the caller and ends the function.
- The triple-quoted line is a **docstring**: it documents what the function does.

## Why functions matter

1. **No repetition:** fix a bug once, not in five places.
2. **Readable code:** `if band(mark) == "Pass"` explains itself.
3. **Testable code:** you can check a function on its own with known inputs.

## Parameters and defaults

```python
def average(values, places=1):
    return round(sum(values) / len(values), places)

average([60, 70, 85])      # 71.7
average([60, 70, 85], 0)   # 72.0
```

## Scope

Variables created inside a function exist only inside it (they are **local**). Pass values in through parameters and get results out with `return`, rather than relying on global variables.
