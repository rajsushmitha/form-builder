import { useState } from "react";
import { X } from "lucide-react";
import { useFormStore } from "~/store/formStore";
import { FieldComponents } from "~/components/fields";
import { validateStep } from "~/utils/validation";
import type { PreviewMode } from "~/types/form.types";

const DEVICE_WIDTHS: Record<PreviewMode, string> = {
  desktop: "w-full",
  tablet: "w-[768px] max-w-full",
  mobile: "w-[390px] max-w-full",
};

export function FormPreview() {
  const form = useFormStore((s) => s.currentForm);
  const previewMode = useFormStore((s) => s.previewMode);
  const setPreviewOpen = useFormStore((s) => s.setPreviewOpen);

  const [values, setValues] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [currentStep, setCurrentStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  if (!form) return null;

  const isMultiStep = form.isMultiStep && form.steps.length > 0;
  const totalSteps = isMultiStep ? form.steps.length : 1;
  const currentStepFields = isMultiStep
    ? form.fields.filter((f) => f.stepIndex === currentStep)
    : form.fields;

  function setValue(fieldId: string, value: unknown) {
    setValues((prev) => ({ ...prev, [fieldId]: value }));
    if (errors[fieldId]) {
      setErrors((prev) => { const next = { ...prev }; delete next[fieldId]; return next; });
    }
  }

  function handleNext() {
    const stepErrors = validateStep(currentStepFields, values);
    if (Object.keys(stepErrors).length > 0) { setErrors(stepErrors); return; }
    setErrors({});
    setCurrentStep((s) => s + 1);
  }

  function handleBack() {
    setErrors({});
    setCurrentStep((s) => s - 1);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const stepErrors = validateStep(currentStepFields, values);
    if (Object.keys(stepErrors).length > 0) { setErrors(stepErrors); return; }
    setSubmitted(true);
  }

  function reset() {
    setValues({});
    setErrors({});
    setCurrentStep(0);
    setSubmitted(false);
  }

  const isLastStep = !isMultiStep || currentStep === totalSteps - 1;

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-gray-100 dark:bg-gray-950">
      {/* Preview toolbar */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-2 text-xs text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
        <span className="font-medium capitalize">{previewMode} preview</span>
        <button
          onClick={() => setPreviewOpen(false)}
          className="flex items-center gap-1 rounded px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <X size={14} /> Close preview
        </button>
      </div>

      {/* Scrollable preview area */}
      <div className="flex flex-1 justify-center overflow-y-auto p-6">
        <div className={`${DEVICE_WIDTHS[previewMode]} transition-all duration-200`}>
          {submitted ? (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-gray-200 bg-white py-16 text-center dark:border-gray-700 dark:bg-gray-900">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30">
                ✓
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Preview submitted!</h2>
              <p className="text-sm text-gray-500">This is a preview — no data was saved.</p>
              <button
                onClick={reset}
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                Reset preview
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-gray-200 bg-white p-8 dark:border-gray-700 dark:bg-gray-900">
              {/* Step progress */}
              {isMultiStep && (
                <div className="mb-6">
                  <div className="mb-2 flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span className="font-medium">
                      {form.steps[currentStep]?.title ?? `Step ${currentStep + 1}`}
                    </span>
                    <span>{currentStep + 1} / {totalSteps}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                      className="h-full rounded-full bg-primary-500 transition-all duration-300"
                      style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
                    />
                  </div>
                  <div className="mt-3 flex justify-center gap-2">
                    {form.steps.map((_, i) => (
                      <div
                        key={i}
                        className={`h-2 w-2 rounded-full transition-colors ${
                          i < currentStep ? "bg-primary-500" : i === currentStep ? "bg-primary-600" : "bg-gray-300 dark:bg-gray-600"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 0 && (
                <div className="mb-6">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{form.title}</h1>
                  {form.description && (
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{form.description}</p>
                  )}
                </div>
              )}

              <form id="preview-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
                {currentStepFields.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">No fields in this step.</p>
                ) : (
                  currentStepFields.map((field) => {
                    const FieldComponent = FieldComponents[field.type];
                    if (!FieldComponent) return null;
                    return (
                      <FieldComponent
                        key={field.id}
                        field={field}
                        value={values[field.id]}
                        onChange={(v) => setValue(field.id, v)}
                        error={errors[field.id]}
                        readOnly={false}
                      />
                    );
                  })
                )}
              </form>

              <div className="mt-5 flex items-center gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                {isMultiStep && currentStep > 0 && (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
                  >
                    ← Back
                  </button>
                )}
                <div className="flex-1" />
                {isLastStep ? (
                  <button
                    type="submit"
                    form="preview-form"
                    className="rounded-lg bg-primary-600 px-6 py-2 text-sm font-medium text-white hover:bg-primary-700"
                  >
                    Submit
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="rounded-lg bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-700"
                  >
                    Next →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
