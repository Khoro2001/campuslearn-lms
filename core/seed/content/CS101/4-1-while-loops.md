---
module: Loops
title: Repeating with while
kind: reading
minutes: 20
---
# Repeating with while

A `while` loop repeats a block **as long as** its condition stays true:

```python
count = 1
while count <= 5:
    print("Lap", count)
    count += 1      # same as count = count + 1
```

If nothing inside the loop ever makes the condition false, you get an **infinite loop**. Stop a runaway program with `Ctrl + C`.

## Loops that wait for good input

`while` is perfect when you do not know in advance how many repetitions you need:

```python
while True:
    text = input("Enter a mark (0-100): ")
    if text.isdigit() and 0 <= int(text) <= 100:
        mark = int(text)
        break           # leave the loop
    print("Try again.")
```

`break` exits the loop immediately; `continue` skips to the next round.

## Accumulating a total

```python
total = 0
count = 0
while True:
    text = input("Mark (blank to finish): ")
    if text == "":
        break
    total += int(text)
    count += 1

if count:
    print(f"Average: {total / count:.1f}")
```

`total` and `count` are **accumulators**: start them before the loop, update them inside it, use them after it.
