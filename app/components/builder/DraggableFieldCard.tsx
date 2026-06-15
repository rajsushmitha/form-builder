import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { useFormStore } from "~/store/formStore";
import { FieldComponents } from "~/components/fields";
import type { FormField } from "~/types/form.types";

interface Props {
  field: FormField;
}

export function DraggableFieldCard({ field }: Props) {
  const selectedFieldId = useFormStore((s) => s.selectedFieldId);
  const setSelectedField = useFormStore((s) => s.setSelectedField);
  const removeField = useFormStore((s) => s.removeField);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: field.id, data: { source: "canvas" } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const isSelected = selectedFieldId === field.id;
  const FieldComponent = FieldComponents[field.type];
  if (!FieldComponent) return null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => setSelectedField(field.id)}
      className={`group relative flex items-start gap-2 rounded-lg border bg-white p-3 transition-colors dark:bg-gray-800 ${
        isSelected
          ? "border-primary-500 ring-1 ring-primary-500"
          : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
      }`}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="mt-1 shrink-0 cursor-grab text-gray-300 hover:text-gray-500 active:cursor-grabbing dark:text-gray-600"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical size={16} />
      </button>

      {/* Field preview (read-only) */}
      <div className="min-w-0 flex-1 pointer-events-none">
        <FieldComponent field={field} value={undefined} onChange={() => {}} readOnly />
      </div>

      {/* Delete button */}
      <button
        onClick={(e) => { e.stopPropagation(); removeField(field.id); }}
        className="mt-1 shrink-0 text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400"
        title="Delete field"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}
