import { FieldWrapper } from "./FieldWrapper";
import type { FieldProps } from "./types";

export function DropdownField({ field, value, onChange, error, readOnly }: FieldProps) {
  const options = [...new Set((field.validation.options ?? []).filter((o) => o.trim() !== ""))];
  return (
    <FieldWrapper label={field.label} helpText={field.helpText} error={error} required={field.validation.required}>
      <select
        value={typeof value === "string" ? value : ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={readOnly}
        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
      >
        <option value="">Select an option</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </FieldWrapper>
  );
}

export function CheckboxField({ field, value, onChange, error, readOnly }: FieldProps) {
  const options = [...new Set((field.validation.options ?? []).filter((o) => o.trim() !== ""))];
  const selected = Array.isArray(value) ? (value as string[]) : [];

  function toggle(opt: string) {
    onChange(
      selected.includes(opt)
        ? selected.filter((s) => s !== opt)
        : [...selected, opt]
    );
  }

  return (
    <FieldWrapper label={field.label} helpText={field.helpText} error={error} required={field.validation.required}>
      <div className="flex flex-col gap-2">
        {options.map((opt) => (
          <label key={opt} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              checked={selected.includes(opt)}
              onChange={() => toggle(opt)}
              disabled={readOnly}
              className="h-4 w-4 rounded accent-primary-600"
            />
            {opt}
          </label>
        ))}
        {options.length === 0 && (
          <p className="text-xs italic text-gray-400">No options added yet</p>
        )}
      </div>
    </FieldWrapper>
  );
}
