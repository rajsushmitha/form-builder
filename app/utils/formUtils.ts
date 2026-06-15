import { nanoid } from "nanoid";
import type { FieldType, FormField, Form } from "~/types/form.types";

export function generateFormId(): string {
  return nanoid(10);
}

export function generateFieldId(): string {
  return nanoid(8);
}

export function generateResponseId(): string {
  return nanoid(8);
}

export function generateShareUrl(formId: string): string {
  return `/forms/${formId}`;
}

export function getDefaultField(type: FieldType, order = 0): FormField {
  const base: FormField = {
    id: generateFieldId(),
    type,
    label: defaultLabel(type),
    placeholder: defaultPlaceholder(type),
    helpText: "",
    validation: { required: false },
    order,
  };

  if (type === "dropdown" || type === "checkbox") {
    base.validation.options = ["Option 1", "Option 2", "Option 3"];
  }
  if (type === "email") {
    base.validation.pattern = "email";
  }
  if (type === "phone") {
    base.validation.pattern = "phone";
  }

  return base;
}

export function createNewForm(): Form {
  const now = new Date().toISOString();
  return {
    id: generateFormId(),
    title: "Untitled Form",
    description: "",
    fields: [],
    steps: [],
    isMultiStep: false,
    createdAt: now,
    updatedAt: now,
  };
}

function defaultLabel(type: FieldType): string {
  const labels: Record<FieldType, string> = {
    text: "Short Answer",
    textarea: "Long Answer",
    dropdown: "Dropdown",
    checkbox: "Checkbox",
    date: "Date",
    email: "Email",
    phone: "Phone Number",
  };
  return labels[type];
}

function defaultPlaceholder(type: FieldType): string {
  const placeholders: Record<FieldType, string> = {
    text: "Enter your answer",
    textarea: "Enter your answer",
    dropdown: "",
    checkbox: "",
    date: "",
    email: "you@example.com",
    phone: "+91 XXXXXXXXXX",
  };
  return placeholders[type];
}
