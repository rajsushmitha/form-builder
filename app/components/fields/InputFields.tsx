import { FieldWrapper } from "./FieldWrapper";
import type { FieldProps } from "./types";

const inputClass =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500";

export function TextField({ field, value, onChange, error, readOnly }: FieldProps) {
  return (
    <FieldWrapper label={field.label} helpText={field.helpText} error={error} required={field.validation.required}>
      <input
        type="text"
        placeholder={field.placeholder}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        className={inputClass}
      />
    </FieldWrapper>
  );
}

export function TextareaField({ field, value, onChange, error, readOnly }: FieldProps) {
  return (
    <FieldWrapper label={field.label} helpText={field.helpText} error={error} required={field.validation.required}>
      <textarea
        placeholder={field.placeholder}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        rows={4}
        className={`${inputClass} resize-y`}
      />
    </FieldWrapper>
  );
}

export function EmailField({ field, value, onChange, error, readOnly }: FieldProps) {
  return (
    <FieldWrapper label={field.label} helpText={field.helpText} error={error} required={field.validation.required}>
      <input
        type="email"
        placeholder={field.placeholder}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        className={inputClass}
      />
    </FieldWrapper>
  );
}

export function PhoneField({ field, value, onChange, error, readOnly }: FieldProps) {
  return (
    <FieldWrapper label={field.label} helpText={field.helpText} error={error} required={field.validation.required}>
      <input
        type="tel"
        placeholder={field.placeholder}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        className={inputClass}
      />
    </FieldWrapper>
  );
}

export function DateField({ field, value, onChange, error, readOnly }: FieldProps) {
  return (
    <FieldWrapper label={field.label} helpText={field.helpText} error={error} required={field.validation.required}>
      <input
        type="date"
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        className={inputClass}
      />
    </FieldWrapper>
  );
}
