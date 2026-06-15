import { useEffect } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useFormStore } from "~/store/formStore";
import { useAutoSave } from "~/hooks/useAutoSave";
import { useTheme } from "~/hooks/useTheme";
import { loadForm } from "~/utils/storage";
import { createNewForm } from "~/utils/formUtils";
import { FormMetaBar } from "./FormMetaBar";
import { FieldPalette } from "./FieldPalette";
import { FormCanvas } from "./FormCanvas";
import { FieldConfigPanel } from "./FieldConfigPanel";
import { FormPreview } from "~/components/preview/FormPreview";
import type { FieldType } from "~/types/form.types";

interface Props {
  formId: string;
}

export function BuilderLayout({ formId }: Props) {
  const setForm = useFormStore((s) => s.setForm);
  const setDirty = useFormStore((s) => s.setDirty);
  const addField = useFormStore((s) => s.addField);
  const reorderFields = useFormStore((s) => s.reorderFields);
  const selectedFieldId = useFormStore((s) => s.selectedFieldId);
  const isPreviewOpen = useFormStore((s) => s.isPreviewOpen);

  useAutoSave();
  useTheme();

  // Load or create form on mount.
  // Don't save immediately — only persist when the user makes their first edit.
  useEffect(() => {
    let form = loadForm(formId);
    if (!form) form = { ...createNewForm(), id: formId };
    setForm(form);
    setDirty(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formId]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const source = active.data.current?.source as string;

    if (source === "palette") {
      // Only add if dropped over the canvas area
      if (over.id === "canvas" || over.data.current?.source === "canvas") {
        addField(active.data.current?.fieldType as FieldType);
      }
    } else if (source === "canvas") {
      if (active.id !== over.id) {
        reorderFields(String(active.id), String(over.id));
      }
    }
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-gray-50 dark:bg-gray-950">
      <FormMetaBar />
      <div className="flex min-h-0 flex-1">
        {isPreviewOpen ? (
          <FormPreview />
        ) : (
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <FieldPalette />
            <FormCanvas />
            <DragOverlay />
          </DndContext>
        )}
        {!isPreviewOpen && selectedFieldId && <FieldConfigPanel />}
      </div>
    </div>
  );
}
