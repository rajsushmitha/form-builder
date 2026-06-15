import { useEffect } from "react";
import { useFormStore } from "~/store/formStore";

export function useUndoRedo() {
  const undo = useFormStore((s) => s.undo);
  const redo = useFormStore((s) => s.redo);
  const canUndo = useFormStore((s) => s.canUndo);
  const canRedo = useFormStore((s) => s.canRedo);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey; // Cmd on Mac, Ctrl on Windows/Linux
      if (!mod) return;

      if (e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (e.key === "z" && e.shiftKey) {
        e.preventDefault();
        redo();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  return { canUndo, canRedo, undo, redo };
}
