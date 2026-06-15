import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { MousePointerClick, Plus, Trash2, Layers } from "lucide-react";
import { useFormStore } from "~/store/formStore";
import { DraggableFieldCard } from "./DraggableFieldCard";

export function FormCanvas() {
  const form = useFormStore((s) => s.currentForm);
  const activeStepIndex = useFormStore((s) => s.activeStepIndex);
  const setActiveStepIndex = useFormStore((s) => s.setActiveStepIndex);
  const enableMultiStep = useFormStore((s) => s.enableMultiStep);
  const disableMultiStep = useFormStore((s) => s.disableMultiStep);
  const addStep = useFormStore((s) => s.addStep);
  const removeStep = useFormStore((s) => s.removeStep);
  const updateStep = useFormStore((s) => s.updateStep);
  const updateFormMeta = useFormStore((s) => s.updateFormMeta);

  const { setNodeRef, isOver } = useDroppable({ id: "canvas" });

  if (!form) return null;

  const isMultiStep = form.isMultiStep && form.steps.length > 0;

  const visibleFields = isMultiStep
    ? [...form.fields]
        .filter((f) => f.stepIndex === activeStepIndex)
        .sort((a, b) => a.order - b.order)
    : [...form.fields].sort((a, b) => a.order - b.order);

  return (
    <main className="flex flex-1 flex-col overflow-hidden">
      {/* Step tabs */}
      {isMultiStep && (
        <div className="flex items-center gap-1 overflow-x-auto border-b border-gray-200 bg-white px-4 py-2 dark:border-gray-700 dark:bg-gray-900">
          {form.steps.map((step, i) => (
            <div key={step.id} className="flex items-center">
              <button
                onClick={() => setActiveStepIndex(i)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  i === activeStepIndex
                    ? "bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400"
                    : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                }`}
              >
                <input
                  value={step.title}
                  onChange={(e) => updateStep(step.id, { title: e.target.value })}
                  onClick={(e) => e.stopPropagation()}
                  className="w-16 bg-transparent text-sm font-medium outline-none"
                />
                <span className="rounded-full bg-gray-200 px-1.5 py-0.5 text-xs text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                  {form.fields.filter((f) => f.stepIndex === i).length}
                </span>
              </button>
              {form.steps.length > 1 && (
                <button
                  onClick={() => removeStep(step.id)}
                  className="ml-0.5 rounded p-0.5 text-gray-300 hover:text-red-500 dark:text-gray-600"
                  title="Remove step"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          ))}
          <button
            onClick={() => { addStep(); setActiveStepIndex(form.steps.length); }}
            className="ml-1 flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
          >
            <Plus size={13} /> Step
          </button>
          <div className="ml-auto">
            <button
              onClick={disableMultiStep}
              className="rounded px-2 py-1 text-xs text-gray-400 hover:text-red-500"
              title="Disable multi-step"
            >
              Disable
            </button>
          </div>
        </div>
      )}

      {/* Enable multi-step banner (single-step mode) */}
      {!isMultiStep && form.fields.length > 0 && (
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-6 py-2 dark:border-gray-800 dark:bg-gray-900/50">
          <span className="text-xs text-gray-400 dark:text-gray-500">Single-step form</span>
          <button
            onClick={enableMultiStep}
            className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400"
          >
            <Layers size={13} /> Enable multi-step
          </button>
        </div>
      )}

      {/* Canvas drop area */}
      <div
        ref={setNodeRef}
        className={`flex flex-1 flex-col gap-3 overflow-y-auto p-6 transition-colors ${
          isOver ? "bg-primary-50 dark:bg-primary-900/10" : ""
        }`}
      >
        {/* Form description */}
        {!isMultiStep && (
          <input
            type="text"
            value={form.description ?? ""}
            onChange={(e) => updateFormMeta({ description: e.target.value })}
            placeholder="Add a form description (optional)"
            className="w-full rounded-md border border-transparent bg-transparent px-2 py-1 text-sm text-gray-500 placeholder-gray-300 hover:border-gray-200 focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 dark:text-gray-400 dark:placeholder-gray-600 dark:hover:border-gray-700"
          />
        )}

        <SortableContext
          items={visibleFields.map((f) => f.id)}
          strategy={verticalListSortingStrategy}
        >
          {visibleFields.map((field) => (
            <DraggableFieldCard key={field.id} field={field} />
          ))}
        </SortableContext>

        {visibleFields.length === 0 && (
          <div className={`flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed transition-colors ${
            isOver
              ? "border-primary-400 bg-primary-50 dark:bg-primary-900/10"
              : "border-gray-200 dark:border-gray-700"
          }`}>
            <MousePointerClick size={32} className="text-gray-300 dark:text-gray-600" />
            <p className="text-sm text-gray-400 dark:text-gray-500">
              {isMultiStep
                ? `Drag a field here for ${form.steps[activeStepIndex]?.title ?? `Step ${activeStepIndex + 1}`}`
                : "Drag a field from the left panel"}
            </p>
            {!isMultiStep && (
              <button
                onClick={enableMultiStep}
                className="flex items-center gap-1 text-xs text-primary-600 hover:underline dark:text-primary-400"
              >
                <Layers size={12} /> or enable multi-step
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
