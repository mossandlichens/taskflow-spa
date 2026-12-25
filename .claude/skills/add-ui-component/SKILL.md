---
name: add-ui-component
description: Add a shadcn component to src/components/ui, or update one, and check its types, both themes and keyboard use. Use when the interface needs a component that is not in the repository yet.
---

# Add a shadcn component

1. Check `src/components/ui` first. The component, or one that can be composed into it, may be there.
2. See what will change before anything is written:
   ```sh
   npx shadcn add <name> --dry-run
   ```
   If it wants to overwrite a file that is already here, compare the two with `--diff` and keep our
   changes. Do not pass `--overwrite` without reading the difference.
3. Add it with `npx shadcn add <name>`.
4. Look at `git diff package.json`. Every new package needs a reason in the pull request.
   - Pin the exact version.
   - The `sonner` component brings in `next-themes`. Remove that package, and pass the theme from the
     theme store as a prop.
5. Look at `git diff src/styles/index.css`. The tokens must not change. Undo any change to them.
6. Run `npm run format`, `npm run typecheck` and `npm run lint`. Fix a type problem in the component
   itself. If that is not possible, explain the exception in a comment.
7. Show the component in the running app, and check:
   - light and dark theme
   - every state in use: hover, focus, disabled and invalid
   - keyboard: it can be reached, used and left, and focus is visible
   - 320 px wide, and with text enlarged to 200%
8. Keep task logic out of it. A component that knows about tasks belongs in `src/features`.
9. Run the `check-change` skill before the pull request.
