# Form Builder — Requirements

Source: SDE Intern Frontend Assignment

---

## Core Tasks

### 1. Drag-and-Drop Field Addition
- [ ] Drag field types from a palette onto the form canvas
- [ ] Supported field types: Text, Textarea, Dropdown, Checkbox, Date, Email, Phone
  - Email, Phone: required by validation (pattern matching in task #4)

### 2. Reorder Fields
- [ ] Drag existing fields on the canvas to reorder them

### 3. Field Configuration
- [ ] Edit label
- [ ] Edit placeholder
- [ ] Toggle required
- [ ] Add help text
- [ ] Edit options (for Dropdown, Checkbox)

### 4. Real-Time Form Preview with Validation
- [ ] Preview panel updates live as fields are configured
- [ ] Validation for required fields
- [ ] Validation for min/max length
- [ ] Validation for pattern matching (email, phone)

### 5. Preview Modes
- [ ] Desktop preview
- [ ] Tablet preview
- [ ] Mobile preview

### 6. Template Loading and Saving
- [ ] Predefined templates (e.g., Contact Us, Job Application, Survey, Event Registration)
- [ ] Save form to localStorage
- [ ] (Optional stretch) Save via API

### 7. Multi-Step Form
- [ ] Split form fields across multiple steps
- [ ] Step navigation (Previous / Next / Submit)
- [ ] Validate current step fields before advancing to next
- [ ] Visual step progress indicator

### 8. Shareable Form ID
- [ ] Generate a unique Form ID on creation
- [ ] Produce a shareable URL: `/forms/:formId`
- [ ] Public "Form Filler" view — anyone with the link can fill and submit the form
- [ ] Load form from localStorage by ID in the filler view

---

## Bonus Tasks

- [ ] Auto-save to localStorage (debounced)
- [ ] Form creator can view submitted responses
  - [ ] List of responses per form
  - [ ] Field-by-field answer detail view
- [ ] Dark / Light theme toggle
- [ ] Undo / Redo (Cmd+Z / Cmd+Shift+Z)

---

## Tech Stack
| Layer | Choice |
|---|---|
| Framework | React Remix (Vite-based) |
| Styling | Tailwind CSS |
| State | Zustand |
| Drag & Drop | @dnd-kit |
| Data Layer | localStorage |

---

## Evaluation Criteria (from assignment)
- Frontend architecture
- State management approach
- Design thinking
- Scalability of the UI
