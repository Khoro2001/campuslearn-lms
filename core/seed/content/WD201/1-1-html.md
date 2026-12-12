---
module: Structure and style
title: Semantic HTML
kind: reading
minutes: 20
resources: MDN: HTML basics | https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/HTML_basics
---
# Semantic HTML

HTML describes the **structure and meaning** of content. Browsers, search engines and screen readers all rely on that meaning, so choose elements for what the content *is*, not how it should look.

```html
<header>
  <h1>CampusLearn</h1>
  <nav><a href="/courses">Courses</a></nav>
</header>
<main>
  <article>
    <h2>Database Systems</h2>
    <p>Learn to design and query relational databases.</p>
  </article>
</main>
<footer>&copy; 2026</footer>
```

## Rules of thumb

- One `<h1>` per page; headings in order (`h2` then `h3`), never chosen for size.
- Use `<button>` for actions and `<a>` for navigation.
- Every image needs `alt` text describing it (or `alt=""` if it is decorative).
- Every form input needs a `<label>`.

## Forms

```html
<form action="/register" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>
  <button>Create account</button>
</form>
```

`type="email"` and `required` give you browser validation for free, but **always validate again on the server**: anyone can bypass the browser.
