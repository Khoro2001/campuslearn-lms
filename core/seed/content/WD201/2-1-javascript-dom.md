---
module: Interactivity
title: JavaScript and the DOM
kind: reading
minutes: 25
---
# JavaScript and the DOM

The browser turns HTML into the **DOM** (Document Object Model), a tree of objects that JavaScript can read and change.

```html
<button id="like">Like</button> <span id="count">0</span>
<script>
  const button = document.querySelector('#like');
  const count = document.querySelector('#count');
  let likes = 0;
  button.addEventListener('click', () => {
    likes += 1;
    count.textContent = likes;
  });
</script>
```

## Key ideas

- `document.querySelector` finds elements with CSS selectors.
- `addEventListener` runs a function when something happens (click, input, submit).
- `textContent` sets plain text. Prefer it to `innerHTML` for user-supplied text: `innerHTML` would run any HTML or script inside it (a **cross-site scripting** hole).

## Fetching data

```js
const response = await fetch('/api/courses');
if (!response.ok) throw new Error('Could not load courses');
const courses = await response.json();
```

`fetch` returns a promise; `await` waits for it without freezing the page. Always handle the failure case: networks drop and servers return errors.
