import { X, Plus, Trash2 } from "lucide-react";
import { useFormStore } from "~/store/formStore";

const TEXT_TYPES = ["text", "textarea"];
const OPTION_TYPES = ["dropdown", "checkbox"];
const FIELD_LABELS: Record<string, string> = {
  text: "Short Text", textarea: "Long Text", email: "Email",
  phone: "Phone", date: "Date", dropdown: "Dropdown", checkbox: "Checkbox",
};

export function FieldConfigPanel() {
  const selectedFieldId = useFormStore((s) => s.selectedFieldId);
  const currentForm = useFormStore((s) => s.currentForm);
  const updateField = useFormStore((s) => s.updateField);
  const setSelectedField = useFormStore((s) => s.setSelectedField);
  const setActiveStepIndex = useFormStore((s) => s.setActiveStepIndex);

  if (!selectedFieldId || !currentForm) return null;
  const field = currentForm.fields.find((f) => f.id === selectedFieldId);
  if (!field) return null;

  const isTextType = TEXT_TYPES.includes(field.type);
  const isOptionType = OPTION_TYPES.includes(field.type);
  const options = field.validation.options ?? [];

  function updateValidation(patch: object) {
    updateField(selectedFieldId!, {
      validation: { ...field!.validation, ...patch },
    });
  }

  function updateOption(index: number, value: string) {
    const next = [...options];
    next[index] = value;
    updateValidation({ options: next });
  }

  function addOption() {
    let n = options.length + 1;
    while (options.includes(`Option ${n}`)) n++;
    updateValidation({ options: [...options, `Option ${n}`] });
  }

  function removeOption(index: number) {
    updateValidation({ options: options.filter((_, i) => i !== index) });
  }

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-l border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
        <span className="text-sm font-semibold text-gray-900 dark:text-white capitalize">
          {FIELD_LABELS[field.type] ?? field.type}
        </span>
        <button
          onClick={() => setSelectedField(null)}
          className="rounded p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <X size={16} />
        </button>
      </div>

      {/* Config fields */}
      <div className="flex flex-col gap-4 overflow-y-auto p-4">
        {/* Label */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Label</label>
          <input
            type="text"
            value={field.label}
            onChange={(e) => updateField(selectedFieldId, { label: e.target.value })}
            className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          />
        </div>

        {/* Placeholder */}
        {field.type !== "checkbox" && (
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Placeholder</label>
            <input
              type="text"
              value={field.placeholder ?? ""}
              onChange={(e) => updateField(selectedFieldId, { placeholder: e.target.value })}
              className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
        )}

        {/* Help text */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Help text</label>
          <input
            type="text"
            value={field.helpText ?? ""}
            onChange={(e) => updateField(selectedFieldId, { helpText: e.target.value })}
            className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          />
        </div>

        {/* Required */}
        <label className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Required</span>
          <input
            type="checkbox"
            checked={field.validation.required ?? false}
            onChange={(e) => updateValidation({ required: e.target.checked })}
            className="h-4 w-4 accent-primary-600"
          />
        </label>

        {/* Step assignment (multi-step only) */}
        {currentForm?.isMultiStep && currentForm.steps.length > 0 && (
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Step</label>
            <select
              value={field.stepIndex ?? 0}
              onChange={(e) => {
                const newStep = Number(e.target.value);
                updateField(selectedFieldId!, { stepIndex: newStep });
                setActiveStepIndex(newStep);
              }}
              className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            >
              {currentForm.steps.map((step, i) => (
                <option key={step.id} value={i}>{step.title}</option>
              ))}
            </select>
          </div>
        )}

        {/* Min / Max length for text types */}
        {isTextType && (
          <div className="flex gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Min length</label>
              <input
                type="number"
                min={0}
                value={field.validation.minLength ?? ""}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : undefined;
                  const patch: Record<string, number | undefined> = { minLength: val };
                  if (val !== undefined && field.validation.maxLength !== undefined && val > field.validation.maxLength) {
                    patch.maxLength = val;
                  }
                  updateValidation(patch);
                }}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Max length</label>
              <input
                type="number"
                min={0}
                value={field.validation.maxLength ?? ""}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : undefined;
                  const patch: Record<string, number | undefined> = { maxLength: val };
                  if (val !== undefined && field.validation.minLength !== undefined && val < field.validation.minLength) {
                    patch.minLength = val;
                  }
                  updateValidation(patch);
                }}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>
        )}

        {/* Options for dropdown / checkbox */}
        {isOptionType && (
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Options</label>
            {options.map((opt, i) => (
              <div key={i} className="flex items-center gap-1">
                <input
                  type="text"
                  value={opt}
                  onFocus={(e) => { e.currentTarget.dataset.original = opt; }}
                  onChange={(e) => updateOption(i, e.target.value)}
                  onBlur={(e) => {
                    const trimmed = e.target.value.trim();
                    const original = e.currentTarget.dataset.original ?? opt;
                    if (!trimmed) {
                      if (options.length > 1) removeOption(i);
                      else updateOption(i, original);
                    } else if (options.some((o, j) => j !== i && o === trimmed)) {
                      updateOption(i, original); // duplicate — revert to pre-edit value
                    } else if (trimmed !== opt) {
                      updateOption(i, trimmed);
                    }
                  }}
                  className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />
                <button
                  onClick={() => removeOption(i)}
                  disabled={options.length <= 1}
                  className="rounded p-1 text-gray-400 hover:text-red-500 disabled:opacity-30"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <button
              onClick={addOption}
              className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700"
            >
              <Plus size={14} /> Add option
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
