import { useDraggable } from "@dnd-kit/core";
import {
  Type, AlignLeft, ChevronDown, CheckSquare, Calendar,
  Mail, Phone,
} from "lucide-react";
import type { FieldType } from "~/types/form.types";

const FIELD_TYPES: { type: FieldType; label: string; icon: React.ReactNode }[] = [
  { type: "text",     label: "Short Text",  icon: <Type size={16} /> },
  { type: "textarea", label: "Long Text",   icon: <AlignLeft size={16} /> },
  { type: "email",    label: "Email",       icon: <Mail size={16} /> },
  { type: "phone",    label: "Phone",       icon: <Phone size={16} /> },
  { type: "date",     label: "Date",        icon: <Calendar size={16} /> },
  { type: "dropdown", label: "Dropdown",    icon: <ChevronDown size={16} /> },
  { type: "checkbox", label: "Checkbox",    icon: <CheckSquare size={16} /> },
];

function PaletteChip({ type, label, icon }: { type: FieldType; label: string; icon: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { source: "palette", fieldType: type },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`flex cursor-grab items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 active:cursor-grabbing dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-primary-600 dark:hover:bg-primary-900/20 ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <span className="text-gray-400 dark:text-gray-500">{icon}</span>
      {label}
    </div>
  );
}

export function FieldPalette() {
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col gap-3 border-r border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
        Fields
      </p>
      <div className="flex flex-col gap-1.5">
        {FIELD_TYPES.map((f) => (
          <PaletteChip key={f.type} {...f} />
        ))}
      </div>
    </aside>
  );
}
