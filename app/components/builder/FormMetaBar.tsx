import { Undo2, Redo2, Sun, Moon, Monitor, Tablet, Smartphone, Share2, Check, Eye, EyeOff, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { Link } from "@remix-run/react";
import { useFormStore } from "~/store/formStore";
import { useUndoRedo } from "~/hooks/useUndoRedo";
import { useTheme } from "~/hooks/useTheme";
import { generateShareUrl } from "~/utils/formUtils";
import type { PreviewMode } from "~/types/form.types";

const PREVIEW_MODES: { mode: PreviewMode; icon: React.ReactNode; label: string }[] = [
  { mode: "desktop", icon: <Monitor size={16} />, label: "Desktop" },
  { mode: "tablet", icon: <Tablet size={16} />, label: "Tablet" },
  { mode: "mobile", icon: <Smartphone size={16} />, label: "Mobile" },
];

export function FormMetaBar() {
  const currentForm = useFormStore((s) => s.currentForm);
  const updateFormMeta = useFormStore((s) => s.updateFormMeta);
  const previewMode = useFormStore((s) => s.previewMode);
  const setPreviewMode = useFormStore((s) => s.setPreviewMode);
  const isDirty = useFormStore((s) => s.isDirty);
  const isPreviewOpen = useFormStore((s) => s.isPreviewOpen);
  const setPreviewOpen = useFormStore((s) => s.setPreviewOpen);
  const { canUndo, canRedo, undo, redo } = useUndoRedo();
  const { theme, toggleTheme } = useTheme();
  const [copied, setCopied] = useState(false);

  if (!currentForm) return null;

  function handleShare() {
    const url = window.location.origin + generateShareUrl(currentForm!.id);
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-2 dark:border-gray-700 dark:bg-gray-900">
      {/* Home */}
      <Link
        to="/"
        title="Back to dashboard"
        className="shrink-0 rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
      >
        <ChevronLeft size={16} />
      </Link>

      {/* Title */}
      <input
        type="text"
        value={currentForm.title}
        onChange={(e) => updateFormMeta({ title: e.target.value })}
        className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-gray-900 hover:border-gray-300 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white dark:hover:border-gray-600"
      />

      {/* Save status */}
      <span className="shrink-0 text-xs text-gray-400">
        {isDirty ? "Saving…" : "Saved"}
      </span>

      {/* Undo / Redo */}
      <div className="flex items-center gap-1">
        <button
          onClick={undo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className="rounded p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-gray-800"
        >
          <Undo2 size={16} />
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
          className="rounded p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-gray-800"
        >
          <Redo2 size={16} />
        </button>
      </div>

      {/* Preview toggle */}
      <button
        onClick={() => setPreviewOpen(!isPreviewOpen)}
        title={isPreviewOpen ? "Close preview" : "Preview form"}
        className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
          isPreviewOpen
            ? "border-primary-500 bg-primary-50 text-primary-600 dark:border-primary-600 dark:bg-primary-900/30 dark:text-primary-400"
            : "border-gray-200 text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
        }`}
      >
        {isPreviewOpen ? <EyeOff size={14} /> : <Eye size={14} />}
        {isPreviewOpen ? "Close" : "Preview"}
      </button>

      {/* Preview mode — only visible when preview panel is open */}
      {isPreviewOpen && (
        <div className="flex items-center rounded-md border border-gray-200 dark:border-gray-700">
          {PREVIEW_MODES.map(({ mode, icon, label }) => (
            <button
              key={mode}
              onClick={() => setPreviewMode(mode)}
              title={label}
              className={`px-2 py-1.5 text-gray-500 transition-colors first:rounded-l-md last:rounded-r-md dark:text-gray-400 ${
                previewMode === mode
                  ? "bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400"
                  : "hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              {icon}
            </button>
          ))}
        </div>
      )}

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        title="Toggle theme"
        className="rounded p-1.5 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
      >
        {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      {/* Share */}
      <button
        onClick={handleShare}
        className="flex items-center gap-1.5 rounded-md bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-700"
      >
        {copied ? <Check size={14} /> : <Share2 size={14} />}
        {copied ? "Copied!" : "Share"}
      </button>
    </div>
  );
}
