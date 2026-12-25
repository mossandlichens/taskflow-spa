---
paths:
  - 'src/**/*.{tsx,css}'
  - 'index.html'
---

# Accessibility

The target is WCAG 2.2 level AA, in both themes.

- Use the right element first: a button for an action, a heading for a title, a list for cards. Add ARIA
  only where HTML has no way to say it.
- Everything works by keyboard, in an order that matches the screen. Focus is always visible.
- When a dialog closes, focus returns to what opened it. If that is gone, as after a delete, move focus
  to the nearest sensible place.
- Every control has a name. An icon button needs a label that says what it acts on, such as
  "Edit Book the venue".
- A form error is text, linked to its field, and announced.
- Colour never carries meaning alone. A priority and a due date are shown as text too.
- Text has a contrast of at least 4.5 to 1. Large text, field borders and focus rings have at least 3
  to 1.
- A target for touch is at least 24 by 24 px, and larger where there is room.
- Messages that appear by themselves use a live region.
- Nothing needs dragging. The Status field in the dialog always does the same job.
- Reduce animation when the device asks for it.
- The page works at 320 px wide, and at 200% zoom, with no sideways scrolling.
