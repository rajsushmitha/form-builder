# Builder

## Overview
The form builder is a 3-column drag-and-drop editor. Users pick field types from a palette,
drop them onto a canvas, reorder them, click to configure, and see changes reflected live.
Covers requirements #1 (drag-and-drop), #2 (reorder), and #3 (field configuration).

## Layout

```
┌─────────────────────────────────────────────────────────────┐
│  FormMetaBar — title · undo/redo · preview mode · share     │
├──────────────┬──────────────────────────┬───────────────────┤
│FieldPalette  │      FormCanvas          │ FieldConfigPanel  │
│  (w-60)      │      (flex-1)            │    (w-72)         │
│              │                          │  shown only when  │
│  Text        │  ┌─ field card ─────┐    │  a field is       │
│  Textarea    │  │ ≡  Short Answer  │    │  selected         │
│  Email       │  └──────────────────┘    │                   │
│  …           │  ┌─ field card ─────┐    │                   │
│              │  │ ≡  Email         │    │                   │
└──────────────┴──────────────────────────┴───────────────────┘
```

## Components

| File | Role |
|---|---|
| `BuilderLayout.tsx` | DnDContext shell, 3-col grid, loads form on mount, mounts hooks |
| `FormMetaBar.tsx` | Top bar — title input, undo/redo, preview mode, theme, share |
| `FieldPalette.tsx` | Left sidebar — 7 draggable field type chips |
| `FormCanvas.tsx` | Centre — SortableContext drop zone, empty state |
| `DraggableFieldCard.tsx` | One field on canvas — drag handle, select, delete, readOnly render |
| `FieldConfigPanel.tsx` | Right sidebar — edit label, placeholder, helpText, required, options |

## DnD Architecture

Two drag scenarios share one `DndContext` in `BuilderLayout`. `onDragEnd` branches on
`event.active.data.current?.source`:

```
source = 'palette'  →  addField(fieldType)
source = 'canvas'   →  reorderFields(activeId, overId)
```

Palette chips use `useDraggable`. Canvas cards use `useSortable` (which also handles
the sortable drop logic). `FormCanvas` registers `useDroppable({ id: 'canvas' })` as
the drop target for palette drags.

## State (Zustand)

| Action | Triggered by |
|---|---|
| `addField(type)` | Palette chip dropped onto canvas |
| `removeField(id)` | Delete button on field card |
| `updateField(id, patch)` | Any input change in FieldConfigPanel |
| `reorderFields(activeId, overId)` | Canvas card drag end |
| `updateFormMeta({ title })` | Title input in FormMetaBar |
| `setSelectedField(id)` | Click on field card |
| `undo()` / `redo()` | Buttons or Ctrl+Z / Ctrl+Shift+Z |

## Integration Points
- **Upstream**: `formStore` (all state), `utils/storage` (load on mount), `utils/formUtils` (createNewForm)
- **Downstream**: `routes/builder.$formId.tsx` renders `<BuilderLayout formId={formId} />`
- **Field rendering**: `FieldComponents[field.type]` from `components/fields/index.ts` with `readOnly={true}`
