---
module: Getting started
title: Your first program: print and input
kind: lab
minutes: 25
resources: Built-in functions | https://docs.python.org/3/library/functions.html
---
# Your first program

Open a new file called `hello.py` and type:

```python
print("Hello, CampusLearn!")
```

Run it with `python hello.py`. The `print` function writes text to the screen. Text in quotes is called a **string**.

## Asking the user for something

`input` shows a prompt, waits for the user to type and press Enter, and gives back what they typed **as a string**:

```python
name = input("What is your name? ")
print("Welcome,", name)
```

`name` is a **variable**: a label for a value we want to use again.

## Turning text into numbers

Because `input` always returns a string, you must convert it before doing arithmetic:

```python
age_text = input("How old are you? ")
age = int(age_text)          # "19" -> 19
print("Next year you will be", age + 1)
```

If the user types `nineteen`, `int()` fails with a `ValueError`. Later in the course you will learn to handle that gracefully.

## Comments

Anything after `#` is a **comment**: Python ignores it, people read it. Use comments to explain *why*, not *what*.

## Lab task

Write `receipt.py` that asks for an item name, its price and the quantity, then prints a line such as:

```
3 x Notebook @ R25.50 = R76.50
```

Hint: use `float()` for the price and format money with `f"{total:.2f}"`.
