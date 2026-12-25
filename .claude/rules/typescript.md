---
paths:
  - '**/*.{ts,tsx}'
---

# TypeScript

- Data from outside the code is `unknown` until a Zod schema has checked it. That covers storage, form
  input, JSON and the environment. Check it once, where it enters.
- Let types come from schemas with `z.infer`. Do not write an interface beside a schema.
- Use `satisfies` to check a constant, such as `{ … } as const satisfies Record<Priority, string>`.
- Use a union of strings or of objects with a `kind` for states. No enums.
- Handle every case in a `switch`, without a `default`, so that a new case fails the check.
- `noUncheckedIndexedAccess` is on, so an item read by index can be `undefined`. Handle it. Do not
  silence it.
- `exactOptionalPropertyTypes` is on. Leave an optional property out instead of passing `undefined`.
- Ids have their own type. Get a `TaskId` from the schema, never from a plain string.
- `any`, `!`, `@ts-ignore` and type assertions are errors. If a library type is wrong, use
  `@ts-expect-error` with the reason, as close to the problem as possible.
- Name the return type of an exported function when it is not obvious from its last line.
