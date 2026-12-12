---
module: Structure and style
title: CSS layout with flexbox and grid
kind: reading
minutes: 25
---
# CSS layout with flexbox and grid

CSS controls presentation. Modern layouts rely on two tools.

## Flexbox: one direction

```css
.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}
```

Use flexbox for rows of buttons, navigation bars and centring things.

## Grid: two dimensions

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
```

That one rule creates a card layout that shows as many columns as fit, from one on a phone to four on a wide screen, **without any media queries**.

## Responsive design

Design for small screens first, then add rules for larger ones:

```css
.layout { display: grid; gap: 16px; }
@media (min-width: 900px) {
  .layout { grid-template-columns: 240px 1fr; }
}
```

Always include `<meta name="viewport" content="width=device-width, initial-scale=1">` so phones do not zoom out to a desktop-sized page.
