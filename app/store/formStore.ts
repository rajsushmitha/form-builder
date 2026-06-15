import { create } from "zustand";
import { arrayMove } from "@dnd-kit/sortable";
import { nanoid } from "nanoid";
import type {
  Form,
  FormField,
  FormStep,
  FieldType,
  PreviewMode,
  Theme,
} from "~/types/form.types";
import { getDefaultField } from "~/utils/formUtils";

const MAX_HISTORY = 20;

// ── Slice types ──────────────────────────────────────────────────────────────

interface FormSlice {
  currentForm: Form | null;
  setForm: (form: Form) => void;
  updateFormMeta: (patch: Partial<Pick<Form, "title" | "description">>) => void;
  addField: (type: FieldType) => void;
  removeField: (fieldId: string) => void;
  updateField: (fieldId: string, patch: Partial<FormField>) => void;
  reorderFields: (activeId: string, overId: string) => void;
  addStep: () => void;
  removeStep: (stepId: string) => void;
  updateStep: (stepId: string, patch: Partial<FormStep>) => void;
  enableMultiStep: () => void;
  disableMultiStep: () => void;
}

interface UndoSlice {
  history: Form[];
  historyIndex: number;
  pushHistory: (form: Form) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

interface UiSlice {
  selectedFieldId: string | null;
  setSelectedField: (id: string | null) => void;
  previewMode: PreviewMode;
  setPreviewMode: (mode: PreviewMode) => void;
  isPreviewOpen: boolean;
  setPreviewOpen: (open: boolean) => void;
  activeStepIndex: number;
  setActiveStepIndex: (i: number) => void;
  theme: Theme;
  toggleTheme: () => void;
  isDirty: boolean;
  setDirty: (dirty: boolean) => void;
}

type StoreState = FormSlice & UndoSlice & UiSlice;

// ── Store ────────────────────────────────────────────────────────────────────

export const useFormStore = create<StoreState>((set, get) => ({
  // ── formSlice ──────────────────────────────────────────────────────────────

  currentForm: null,

  setForm: (form) => {
    get().pushHistory(form);
    set({ currentForm: form, isDirty: true });
  },

  updateFormMeta: (patch) => {
    const form = get().currentForm;
    if (!form) return;
    const updated = { ...form, ...patch, updatedAt: new Date().toISOString() };
    get().pushHistory(form);
    set({ currentForm: updated, isDirty: true });
  },

  addField: (type) => {
    const form = get().currentForm;
    if (!form) return;
    const order = form.fields.length;
    const field = getDefaultField(type, order);
    if (form.isMultiStep) {
      field.stepIndex = get().activeStepIndex;
    }
    const updated = {
      ...form,
      fields: [...form.fields, field],
      updatedAt: new Date().toISOString(),
    };
    get().pushHistory(form);
    set({ currentForm: updated, isDirty: true, selectedFieldId: field.id });
  },

  removeField: (fieldId) => {
    const form = get().currentForm;
    if (!form) return;
    const updated = {
      ...form,
      fields: form.fields
        .filter((f) => f.id !== fieldId)
        .map((f, i) => ({ ...f, order: i })),
      updatedAt: new Date().toISOString(),
    };
    get().pushHistory(form);
    set({
      currentForm: updated,
      isDirty: true,
      selectedFieldId:
        get().selectedFieldId === fieldId ? null : get().selectedFieldId,
    });
  },

  updateField: (fieldId, patch) => {
    const form = get().currentForm;
    if (!form) return;
    const updated = {
      ...form,
      fields: form.fields.map((f) =>
        f.id === fieldId ? { ...f, ...patch } : f
      ),
      updatedAt: new Date().toISOString(),
    };
    get().pushHistory(form);
    set({ currentForm: updated, isDirty: true });
  },

  reorderFields: (activeId, overId) => {
    const form = get().currentForm;
    if (!form) return;
    const oldIndex = form.fields.findIndex((f) => f.id === activeId);
    const newIndex = form.fields.findIndex((f) => f.id === overId);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(form.fields, oldIndex, newIndex).map(
      (f, i) => ({ ...f, order: i })
    );
    const updated = {
      ...form,
      fields: reordered,
      updatedAt: new Date().toISOString(),
    };
    get().pushHistory(form);
    set({ currentForm: updated, isDirty: true });
  },

  addStep: () => {
    const form = get().currentForm;
    if (!form) return;
    const step: FormStep = { id: nanoid(6), title: `Step ${form.steps.length + 1}` };
    const updated = {
      ...form,
      steps: [...form.steps, step],
      isMultiStep: true,
      updatedAt: new Date().toISOString(),
    };
    get().pushHistory(form);
    set({ currentForm: updated, isDirty: true });
  },

  removeStep: (stepId) => {
    const form = get().currentForm;
    if (!form) return;
    const removedIndex = form.steps.findIndex((s) => s.id === stepId);
    const newSteps = form.steps.filter((s) => s.id !== stepId);
    // Reassign fields from deleted step to step 0
    const newFields = form.fields.map((f) =>
      f.stepIndex === removedIndex
        ? { ...f, stepIndex: 0 }
        : f.stepIndex !== undefined && f.stepIndex > removedIndex
        ? { ...f, stepIndex: f.stepIndex - 1 }
        : f
    );
    const updated = {
      ...form,
      steps: newSteps,
      fields: newFields,
      isMultiStep: newSteps.length > 1,
      updatedAt: new Date().toISOString(),
    };
    get().pushHistory(form);
    const currentActive = get().activeStepIndex;
    set({
      currentForm: updated,
      isDirty: true,
      activeStepIndex: currentActive >= newSteps.length ? Math.max(0, newSteps.length - 1) : currentActive,
    });
  },

  enableMultiStep: () => {
    const form = get().currentForm;
    if (!form || form.isMultiStep) return;
    const step: FormStep = { id: nanoid(6), title: "Step 1" };
    const updated = {
      ...form,
      steps: [step],
      isMultiStep: true,
      fields: form.fields.map((f) => ({ ...f, stepIndex: 0 })),
      updatedAt: new Date().toISOString(),
    };
    get().pushHistory(form);
    set({ currentForm: updated, isDirty: true, activeStepIndex: 0 });
  },

  disableMultiStep: () => {
    const form = get().currentForm;
    if (!form || !form.isMultiStep) return;
    const updated = {
      ...form,
      steps: [],
      isMultiStep: false,
      fields: form.fields.map(({ stepIndex: _, ...f }) => f),
      updatedAt: new Date().toISOString(),
    };
    get().pushHistory(form);
    set({ currentForm: updated, isDirty: true, activeStepIndex: 0 });
  },

  updateStep: (stepId, patch) => {
    const form = get().currentForm;
    if (!form) return;
    const updated = {
      ...form,
      steps: form.steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s)),
      updatedAt: new Date().toISOString(),
    };
    get().pushHistory(form);
    set({ currentForm: updated, isDirty: true });
  },

  // ── undoSlice ──────────────────────────────────────────────────────────────

  history: [],
  historyIndex: -1,
  canUndo: false,
  canRedo: false,

  pushHistory: (form) => {
    const { history, historyIndex } = get();
    const truncated = history.slice(0, historyIndex + 1);
    const next = [...truncated, form].slice(-MAX_HISTORY);
    set({
      history: next,
      historyIndex: next.length - 1,
      canUndo: next.length > 0,
      canRedo: false,
    });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return;
    const newIndex = historyIndex - 1;
    set({
      currentForm: history[newIndex],
      historyIndex: newIndex,
      canUndo: newIndex > 0,
      canRedo: true,
      isDirty: true,
    });
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;
    const newIndex = historyIndex + 1;
    set({
      currentForm: history[newIndex],
      historyIndex: newIndex,
      canUndo: true,
      canRedo: newIndex < history.length - 1,
      isDirty: true,
    });
  },

  // ── uiSlice ────────────────────────────────────────────────────────────────

  selectedFieldId: null,
  setSelectedField: (id) => set({ selectedFieldId: id }),

  previewMode: "desktop",
  setPreviewMode: (mode) => set({ previewMode: mode }),

  isPreviewOpen: false,
  setPreviewOpen: (open) => set({ isPreviewOpen: open }),

  activeStepIndex: 0,
  setActiveStepIndex: (i) => set({ activeStepIndex: i }),

  theme: "light",
  toggleTheme: () =>
    set((s) => ({ theme: s.theme === "light" ? "dark" : "light" })),

  isDirty: false,
  setDirty: (dirty) => set({ isDirty: dirty }),
}));
