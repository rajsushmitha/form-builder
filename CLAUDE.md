# Form Builder

Read this file before writing any code.

---

## What This Is

A form builder SPA — users drag fields onto a canvas, configure them, preview across device
sizes, share a public link, and view submitted responses. localStorage is the data layer;
no backend required.

**Full requirements:** [`requirements.md`](./requirements.md)

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Remix v2 (Vite) |
| Styling | Tailwind CSS v3 (`darkMode: 'class'`) |
| State | Zustand (`app/store/formStore.ts`) |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| Icons | lucide-react |
| IDs | nanoid |
| Data | localStorage via `utils/storage.ts` |
| Language | TypeScript strict; `~/` → `app/` |

---

## Routes

| Path | File | Purpose |
|---|---|---|
| `/` | `routes/_index.tsx` | Dashboard |
| `/builder/:formId` | `routes/builder.$formId.tsx` | Form builder |
| `/forms/:formId` | `routes/forms.$formId.tsx` | Public form filler |
| `/responses/:formId` | `routes/responses.$formId.tsx` | Responses viewer |

---

## Folder Map

```
app/
├── routes/
├── components/
│   ├── builder/       ← docs/builder/builder.md
│   ├── fields/        shared field components (TextField, Dropdown, etc.)
│   ├── preview/       ← docs/preview/preview.md
│   ├── multistep/     ← docs/multistep/multistep.md
│   ├── templates/     ← docs/templates/templates.md
│   ├── responses/     ← docs/responses/responses.md
│   └── ui/            Tailwind primitives (Button, Input, Modal…)
├── store/
│   └── formStore.ts   Zustand — formSlice + undoSlice + uiSlice
├── hooks/             useFormBuilder, useAutoSave, useUndoRedo, useTheme
├── types/
│   └── form.types.ts  single source of truth for all shared types
├── utils/
│   ├── storage.ts     all localStorage I/O
│   ├── validation.ts  validateField / validateStep / validateForm
│   ├── formUtils.ts   ID generation, getDefaultField, createNewForm
│   └── templates.ts   predefined Form objects
└── styles/tailwind.css
docs/                  flat spec docs for complex features (builder.md, multistep.md, share.md)
```

---

## Feature Specs

Spec docs are created on demand for complex features only.

| Feature | Spec |
|---|---|
| Builder | `docs/builder.md` |
| Multi-Step | `docs/multistep.md` |
| Share | `docs/share.md` |

---

## Foundation Contracts

### Types
All types live in `app/types/form.types.ts`. Nothing defines its own local types.
Key shapes: `FieldType`, `FormField`, `FormStep`, `Form`, `FormResponse`, `PreviewMode`, `Theme`.

### Storage
All localStorage I/O goes through `utils/storage.ts`. Never call `localStorage` directly.
Keys: `fb:forms`, `fb:responses:<formId>`, `fb:theme`.
Always wrap `JSON.parse` in try/catch.

### Store (Zustand)
Three slices in `app/store/formStore.ts`:
- **formSlice** — `currentForm`, `addField`, `removeField`, `updateField`, `reorderFields`, `addStep`, `removeStep`
- **undoSlice** — `history[]`, `pushHistory`, `undo`, `redo`, `canUndo`, `canRedo` (max 20)
- **uiSlice** — `selectedFieldId`, `previewMode`, `theme`, `isDirty`

Every formSlice mutation calls `pushHistory` **before** applying the change.

### Validation
`utils/validation.ts` → `validateField(field, value): { valid, error }`.
Reused by both FormPreview (on submit) and StepNavigation (before advancing steps).
Pattern shortcuts: `'email'`, `'phone'`, or any raw regex string.

### Field Components
Each field type has one component in `components/fields/`. All accept:
`{ field, value, onChange, error?, readOnly? }`.
Pass `readOnly={true}` in the builder canvas, `readOnly={false}` in preview and filler.

---

## Changelog

| Date | Change |
|---|---|
| 2026-06-11 | Scaffold complete — routes, config, entry files, docs/ structure |

---

## Running

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # tsc --noEmit
```
