import { useEffect, useRef } from "react";
import { useFormStore } from "~/store/formStore";
import { saveForm } from "~/utils/storage";

const DEBOUNCE_MS = 1000;

export function useAutoSave() {
  const currentForm = useFormStore((s) => s.currentForm);
  const isDirty = useFormStore((s) => s.isDirty);
  const setDirty = useFormStore((s) => s.setDirty);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isDirty || !currentForm) return;

    if (timer.current) clearTimeout(timer.current);

    timer.current = setTimeout(() => {
      saveForm(currentForm);
      setDirty(false);
    }, DEBOUNCE_MS);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [currentForm, isDirty, setDirty]);

  // Flush save immediately on unmount so navigating away never loses changes
  useEffect(() => {
    return () => {
      const form = useFormStore.getState().currentForm;
      const dirty = useFormStore.getState().isDirty;
      if (dirty && form) saveForm(form);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
