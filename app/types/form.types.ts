export type FieldType =
  | "text"
  | "textarea"
  | "dropdown"
  | "checkbox"
  | "date"
  | "email"
  | "phone";

export interface FieldValidation {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: "email" | "phone" | string;
  options?: string[];
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  helpText?: string;
  validation: FieldValidation;
  order: number;
  stepIndex?: number;
}

export interface FormStep {
  id: string;
  title: string;
}

export interface Form {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
  steps: FormStep[];
  isMultiStep: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FormResponse {
  id: string;
  formId: string;
  submittedAt: string;
  data: Record<string, unknown>;
}

export type PreviewMode = "desktop" | "tablet" | "mobile";

export type Theme = "light" | "dark";
