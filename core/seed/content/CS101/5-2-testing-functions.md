---
module: Functions
title: Testing your functions
kind: lab
minutes: 30
---
# Testing your functions

A function that is never tested is a guess. The simplest test is an `assert`: it does nothing when its condition is true and stops the program with an `AssertionError` when it is false.

```python
def band(mark):
    if mark >= 75:
        return "Distinction"
    if mark >= 50:
        return "Pass"
    return "Fail"

assert band(100) == "Distinction"
assert band(75) == "Distinction"
assert band(74) == "Pass"
assert band(50) == "Pass"
assert band(49) == "Fail"
print("All tests passed")
```

Notice the tests sit on both sides of every boundary.

## Tests with pytest

In professional projects tests live in their own file and are run by a test runner such as **pytest**:

```python
# test_marks.py
from marks import band

def test_boundaries():
    assert band(75) == "Distinction"
    assert band(74) == "Pass"
```

Run `pytest` and it finds and runs every function whose name starts with `test_`.

## Lab task

Create `marks.py` with three functions and a test for each:

1. `band(mark)` as above.
2. `average(marks)` that returns `None` for an empty list instead of crashing.
3. `class_report(marks)` that returns a dictionary with the average, the highest mark and how many students passed.

Submit both files in the **Functions lab** assignment.
