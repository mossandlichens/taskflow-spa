---
paths:
  - 'src/**/*.tsx'
  - 'src/**/use-*.ts'
---

# React and shadcn

## Components

- Write function components with named exports. One main component in each file, with its props typed
  in the same file.
- Calculate values while rendering. Act in event handlers.
- Use an effect only to sync with something outside React, such as storage or the theme. Never copy one
  state into another. To reset a form, give it a `key`.
- Do not add `memo`, `useMemo` or `useCallback` without a measured need.
- The connected part reads the smallest piece of a store it needs. The display part takes plain props.

## shadcn

- Look for a shadcn component before you build one. Add it with the `add-ui-component` skill.
- Files in `components/ui` hold no task logic and know nothing about features.
- Change a look with a variant. Add a variant only when a look is used in more than one place.
- Base UI takes a `render` prop where Radix takes `asChild`.
- Build a form with `Field`, `FieldLabel` and `FieldError`, so that errors are linked to their inputs.
- Edit a shadcn file only when a prop or a variant cannot do it. Say why in a comment, so that the
  change survives an update.
- Icons come from Lucide. Hide an icon from screen readers when there is text beside it.
