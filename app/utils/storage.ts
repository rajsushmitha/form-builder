import type { Form, FormResponse, FieldType } from "~/types/form.types";

const VALID_FIELD_TYPES: FieldType[] = [
  "text", "textarea", "email", "phone", "date", "dropdown", "checkbox",
];

function sanitizeForm(form: Form): Form {
  return {
    ...form,
    fields: form.fields.filter((f) =>
      (VALID_FIELD_TYPES as string[]).includes(f.type)
    ),
  };
}

const KEYS = {
  forms: "fb:forms",
  responses: (formId: string) => `fb:responses:${formId}`,
  theme: "fb:theme",
} as const;

export function loadForms(): Form[] {
  try {
    const raw = localStorage.getItem(KEYS.forms);
    return raw ? (JSON.parse(raw) as Form[]).map(sanitizeForm) : [];
  } catch {
    return [];
  }
}

export function saveForms(forms: Form[]): void {
  localStorage.setItem(KEYS.forms, JSON.stringify(forms));
}

export function loadForm(formId: string): Form | null {
  return loadForms().find((f) => f.id === formId) ?? null;
}

export function saveForm(form: Form): void {
  const forms = loadForms();
  const idx = forms.findIndex((f) => f.id === form.id);
  if (idx >= 0) {
    forms[idx] = form;
  } else {
    forms.push(form);
  }
  saveForms(forms);
}

export function deleteForm(formId: string): void {
  saveForms(loadForms().filter((f) => f.id !== formId));
  localStorage.removeItem(KEYS.responses(formId));
}

export function loadResponses(formId: string): FormResponse[] {
  try {
    const raw = localStorage.getItem(KEYS.responses(formId));
    return raw ? (JSON.parse(raw) as FormResponse[]) : [];
  } catch {
    return [];
  }
}

export function addResponse(response: FormResponse): void {
  const responses = loadResponses(response.formId);
  responses.push(response);
  localStorage.setItem(
    KEYS.responses(response.formId),
    JSON.stringify(responses)
  );
}

export function deleteResponse(formId: string, responseId: string): void {
  const responses = loadResponses(formId).filter((r) => r.id !== responseId);
  localStorage.setItem(KEYS.responses(formId), JSON.stringify(responses));
}

export function cleanupOrphanedResponses(): void {
  const formIds = new Set(loadForms().map((f) => f.id));
  const toRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("fb:responses:")) {
      const formId = key.slice("fb:responses:".length);
      if (!formIds.has(formId)) toRemove.push(key);
    }
  }
  toRemove.forEach((key) => localStorage.removeItem(key));
}

export function loadTheme(): string | null {
  return localStorage.getItem(KEYS.theme);
}

export function saveTheme(theme: string): void {
  localStorage.setItem(KEYS.theme, theme);
}
