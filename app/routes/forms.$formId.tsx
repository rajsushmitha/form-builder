import { useState, useEffect } from "react";
import type { MetaFunction } from "@remix-run/node";
import { useParams, Link } from "@remix-run/react";
import { ChevronLeft, ChevronRight, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react";
import { loadForm, addResponse } from "~/utils/storage";
import { validateStep, validateForm } from "~/utils/validation";
import { generateResponseId } from "~/utils/formUtils";
import { FieldComponents } from "~/components/fields";
import type { Form } from "~/types/form.types";

export const meta: MetaFunction = () => [{ title: "Fill Form" }];

export default function FormFillerPage() {
  const { formId } = useParams();
  const [form, setForm] = useState<Form | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [currentStep, setCurrentStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    if (!formId) return;
    const f = loadForm(formId);
    if (f) setForm(f);
    else setNotFound(true);
  }, [formId]);

  if (notFound) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <AlertCircle size={48} className="mx-auto mb-4 text-red-400" />
          <h1 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Form not found</h1>
          <p className="mt-2 text-sm text-gray-500">This form doesn't exist or has been deleted.</p>
          <Link to="/" className="mt-4 inline-block text-sm text-primary-600 hover:underline">
            Go home
          </Link>
        </div>
      </main>
    );
  }

  if (!form) return null;

  if (form.fields.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <AlertCircle size={48} className="mx-auto mb-4 text-gray-300 dark:text-gray-600" />
          <h1 className="text-xl font-semibold text-gray-700 dark:text-gray-200">No fields yet</h1>
          <p className="mt-2 text-sm text-gray-500">This form has no questions. Check back later.</p>
          <Link to="/" className="mt-4 inline-block text-sm text-primary-600 hover:underline">
            Go home
          </Link>
        </div>
      </main>
    );
  }

  const isMultiStep = form.isMultiStep && form.steps.length > 0;
  const totalSteps = isMultiStep ? form.steps.length : 1;
  const currentStepFields = isMultiStep
    ? form.fields.filter((f) => f.stepIndex === currentStep)
    : form.fields;

  function setValue(fieldId: string, value: unknown) {
    setValues((prev) => ({ ...prev, [fieldId]: value }));
    if (errors[fieldId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  }

  function handleNext() {
    const stepErrors = validateStep(currentStepFields, values);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setTransitioning(true);
    setCurrentStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setTransitioning(false), 400);
  }

  function handleBack() {
    setErrors({});
    setCurrentStep((s) => s - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const allErrors = isMultiStep
      ? validateStep(currentStepFields, values)
      : validateForm(form, values);
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      return;
    }
    addResponse({
      id: generateResponseId(),
      formId: form.id,
      submittedAt: new Date().toISOString(),
      data: values,
    });
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <CheckCircle size={56} className="mx-auto mb-4 text-green-500" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Submitted!</h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Your response has been recorded.</p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => {
                setValues({});
                setErrors({});
                setCurrentStep(0);
                setSubmitted(false);
              }}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300"
            >
              Submit another
            </button>
            <Link
              to="/"
              className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
            >
              Go home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isLastStep = !isMultiStep || currentStep === totalSteps - 1;

  return (
    <main className="min-h-screen bg-gray-50 py-10 dark:bg-gray-950">
      <div className="mx-auto max-w-xl px-4">
        <Link
          to="/"
          className="mb-6 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <ArrowLeft size={14} /> Home
        </Link>

        {/* Step progress indicator */}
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
            {/* Step dots */}
            <div className="mt-3 flex justify-center gap-2">
              {form.steps.map((_, i) => (
                <div
                  key={i}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    i < currentStep
                      ? "bg-primary-500"
                      : i === currentStep
                      ? "bg-primary-600"
                      : "bg-gray-300 dark:bg-gray-600"
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Form card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <div className="mb-6">
            {isMultiStep && (
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-primary-600 dark:text-primary-400">
                {form.steps[currentStep]?.title ?? `Step ${currentStep + 1}`}
              </p>
            )}
            {currentStep === 0 && (
              <>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{form.title}</h1>
                {form.description && (
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{form.description}</p>
                )}
              </>
            )}
          </div>

          {/* Fields-only form — no buttons inside to prevent accidental Enter submission */}
          <form id="fill-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
            {currentStepFields.length === 0 ? (
              <p className="text-sm text-gray-400">No fields in this step.</p>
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

          {/* Navigation — outside the form so Next/Back can never trigger onSubmit */}
          <div className="mt-5 flex items-center gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
            {isMultiStep && currentStep > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="flex items-center gap-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <ChevronLeft size={16} /> Back
              </button>
            )}
            <div className="flex-1" />
            {isLastStep ? (
              <button
                type="submit"
                form="fill-form"
                disabled={transitioning}
                className="rounded-lg bg-primary-600 px-6 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1 rounded-lg bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                Next <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
