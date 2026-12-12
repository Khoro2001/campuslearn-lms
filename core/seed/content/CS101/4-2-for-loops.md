---
module: Loops
title: for loops and range
kind: reading
minutes: 25
---
# for loops and range

A `for` loop visits each item of a sequence in turn:

```python
for name in ["Sipho", "Lerato", "Johan"]:
    print("Hello", name)
```

## range

`range` produces a sequence of whole numbers:

| Call | Values |
|---|---|
| `range(5)` | 0, 1, 2, 3, 4 |
| `range(1, 6)` | 1, 2, 3, 4, 5 |
| `range(0, 20, 5)` | 0, 5, 10, 15 |
| `range(10, 0, -2)` | 10, 8, 6, 4, 2 |

The end value is **never** included.

```python
for n in range(1, 11):
    print(f"{n} x 7 = {n * 7}")
```

## Looping over strings

```python
word = "database"
vowels = 0
for ch in word:
    if ch in "aeiou":
        vowels += 1
print(vowels)   # 4
```

## for or while?

- Use **for** when you are walking through a known collection or a fixed count.
- Use **while** when you repeat *until something happens* (valid input, a sensor value, the user quitting).

## Nested loops

A loop inside a loop runs the inner loop completely for every round of the outer one. That is how you print grids and compare every item with every other item, but the work grows quickly: 1 000 × 1 000 is a million steps.
