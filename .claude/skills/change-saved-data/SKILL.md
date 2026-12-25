---
name: change-saved-data
description: Change the format of the board, theme or any other data saved in the browser, without losing what users already have. Use when a saved schema gains, loses or renames a field, or changes what a value means.
---

# Change the saved format

People already have boards in their browser. An older board must open after the change with nothing
lost.

1. Check that an agreed OpenSpec change covers the new behaviour. If not, propose one first.
2. Save an example of the current format as test data before you touch the schema. Use made-up tasks.
3. Decide whether the version has to change.
   - It has to when data saved by the current app would fail the new schema, or would mean something
     else.
   - It does not when the new schema still accepts the old data with the same meaning.
4. Write the test first. It loads the old example and expects every task, in the same column and order.
   Watch it fail.
5. Raise the version number by one. Add one upgrade step, from the previous version to the new one. It is
   a pure rule: it takes `unknown` data that the old schema has checked, and returns the new format.
6. Never edit or delete an older upgrade step. Someone may return after a year, and the steps then run in
   order.
7. Check these cases:
   - data from every older version loads
   - data that cannot be read still leads to a backup copy and a message
   - data from a newer version, such as in a tab that was not reloaded, is not overwritten
   - an emptied board stays empty
8. Try it in the running app. Save a board with the version on `main`, switch to your branch, and reload.
9. Run the `check-change` skill.
