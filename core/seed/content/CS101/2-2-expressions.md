---
module: Variables, types and expressions
title: Expressions and operators
kind: reading
minutes: 20
---
# Expressions and operators

An **expression** is anything that produces a value: `2 + 3`, `price * qty`, `name.upper()`.

## Arithmetic

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `+ - *` | add, subtract, multiply | `7 * 3` | `21` |
| `/` | true division (always a float) | `7 / 2` | `3.5` |
| `//` | floor division | `7 // 2` | `3` |
| `%` | remainder (modulo) | `7 % 2` | `1` |
| `**` | power | `2 ** 10` | `1024` |

Python follows the usual order of operations: brackets, powers, `* / // %`, then `+ -`. When in doubt, add brackets: they cost nothing and make intent obvious.

## Useful patterns

```python
minutes = 135
hours = minutes // 60       # 2
rest = minutes % 60         # 15
is_even = minutes % 2 == 0  # False
```

`%` is the classic way to test divisibility and to wrap around (e.g. days of the week).

## Working with strings

```python
code = "cs101"
code.upper()        # "CS101"
len(code)           # 5
code[0]             # "c"   (indexing starts at 0)
code[2:]            # "101" (slicing)
"101" in code       # True
f"{code.upper()} has {12} credits"
```

## Floating-point surprises

`0.1 + 0.2` gives `0.30000000000000004`. Computers store most decimals approximately. For display, round: `round(x, 2)` or `f"{x:.2f}"`. For money in real systems, use the `decimal` module or store cents as integers.
