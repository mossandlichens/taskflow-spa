---
paths:
  - 'src/features/board/**'
  - 'e2e/drag-and-drop.spec.ts'
---

# Drag and drop

- Every move goes through the task rules, whether it comes from a mouse, touch, the keyboard or the
  Status field. No component changes a column by itself.
- dnd-kit stays inside the board feature. `use-board-drag.ts` holds the sensors, the announcements and
  the order shown during a drag.
- The store changes once, when the card is dropped. A cancelled drag has nothing to undo.
- Dragging starts only from the handle, so that swiping a card still scrolls the page. The handle is a
  button with a label that names the task.
- Use the mouse, touch and keyboard sensors. All three always work.
- Give `SortableContext` the ids in the order that is shown. Make each column a drop zone, so that an
  empty one works.
- Show a display-only card in the `DragOverlay`. The sortable card itself would repeat its id.
- Announcements use the names of the task and the column, never an id.
- While filters hide cards, place the dropped card next to the visible card it was dropped beside. The
  hidden cards keep their order.
- Muted text in the column under the card uses `text-foreground`, because muted text is too faint there.
- Reduce the drop animation when the device asks for less motion.
