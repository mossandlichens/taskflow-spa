---
paths:
  - 'src/**/*.{tsx,css}'
---

# Tailwind

- Colours come from the theme tokens, such as `bg-card` and `text-muted-foreground`. No fixed colours,
  such as `bg-white`, `text-red-600` or `#fff`, and no `dark:` colours in a feature.
- Do not add a token. Five shadcn values are changed in `src/styles/index.css` so that they meet the
  contrast target. The comments there say which.
- Use the spacing and type scale. A one-off size, such as `w-[317px]`, needs a reason.
- Start with the phone layout, and add `sm:`, `md:` and `lg:` for wider screens.
- Write whole class names. Tailwind cannot find `bg-${colour}`. Map a value to a complete class or a
  variant instead.
- Merge classes with `cn` from `@/lib/utils`. When the same list of classes appears a second time, use a
  variant or a component.
- Put `motion-safe:` before an animation, or give it a `motion-reduce:` alternative.
- `!important` hides a problem. Fix the cause.
