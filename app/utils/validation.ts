import type { FormField, Form, FormStep } from "~/types/form.types";

export interface ValidationResult {
  valid: boolean;
  error: string | null;
}

const PATTERNS = {
  email: /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/,
  phone: /^(\+91|0)?[6-9]\d{9}$/,
};

export function validateField(
  field: FormField,
  value: unknown
): ValidationResult {
  const v = field.validation;

  if (v.required) {
    if (value === undefined || value === null || value === "") {
      return { valid: false, error: `${field.label} is required` };
    }
    if (typeof value === "boolean" && !value) {
      return { valid: false, error: `${field.label} must be checked` };
    }
    if (Array.isArray(value) && value.length === 0) {
      return { valid: false, error: `${field.label} is required` };
    }
  }

  if (typeof value === "string" && value.length > 0) {
    if (v.minLength !== undefined && value.length < v.minLength) {
      return {
        valid: false,
        error: `${field.label} must be at least ${v.minLength} characters`,
      };
    }
    if (v.maxLength !== undefined && value.length > v.maxLength) {
      return {
        valid: false,
        error: `${field.label} must be at most ${v.maxLength} characters`,
      };
    }
    if (v.pattern) {
      const regex =
        v.pattern === "email"
          ? PATTERNS.email
          : v.pattern === "phone"
          ? PATTERNS.phone
          : new RegExp(v.pattern);
      if (!regex.test(value)) {
        const label =
          v.pattern === "email"
            ? "a valid email"
            : v.pattern === "phone"
            ? "a valid phone number"
            : "the required format";
        return { valid: false, error: `${field.label} must be ${label}` };
      }
    }
  }

  return { valid: true, error: null };
}

export function validateStep(
  fields: FormField[],
  values: Record<string, unknown>
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const result = validateField(field, values[field.id]);
    if (!result.valid && result.error) {
      errors[field.id] = result.error;
    }
  }
  return errors;
}

export function validateForm(
  form: Form,
  values: Record<string, unknown>
): Record<string, string> {
  return validateStep(form.fields, values);
}

export function validateFormStep(
  form: Form,
  _step: FormStep,
  stepIndex: number,
  values: Record<string, unknown>
): Record<string, string> {
  const stepFields = form.fields.filter((f) => f.stepIndex === stepIndex);
  return validateStep(stepFields, values);
}
