import { useState, useEffect } from "react";
import { Link, useNavigate } from "@remix-run/react";
import type { MetaFunction } from "@remix-run/node";
import { Plus, FileText, Trash2, Eye, BarChart2, Clock, Layers } from "lucide-react";
import { loadForms, deleteForm, saveForm, cleanupOrphanedResponses } from "~/utils/storage";
import { createNewForm, generateFormId, generateFieldId } from "~/utils/formUtils";
import { PREDEFINED_TEMPLATES } from "~/utils/templates";
import { ConfirmDialog } from "~/components/ui/ConfirmDialog";
import type { Form } from "~/types/form.types";

export const meta: MetaFunction = () => [
  { title: "Form Builder" },
];

export default function Index() {
  const navigate = useNavigate();
  const [forms, setForms] = useState<Form[] | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    cleanupOrphanedResponses();
    setForms(loadForms());
  }, []);

  function handleCreate() {
    const form = createNewForm();
    navigate(`/builder/${form.id}`);
  }

  function handleDelete(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setPendingDeleteId(id);
  }

  function confirmDelete() {
    if (!pendingDeleteId) return;
    deleteForm(pendingDeleteId);
    setForms((prev) => prev?.filter((f) => f.id !== pendingDeleteId) ?? null);
    setPendingDeleteId(null);
  }

  function handleLoadTemplate(template: Form) {
    const form: Form = {
      ...template,
      id: generateFormId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      fields: template.fields.map((f) => ({ ...f, id: generateFieldId() })),
    };
    saveForm(form);
    setShowTemplates(false);
    navigate(`/builder/${form.id}`);
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers size={20} className="text-primary-600" />
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Form Builder</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowTemplates(true)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Templates
            </button>
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
            >
              <Plus size={16} /> New Form
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {forms === null ? null : forms.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
            <FileText size={48} className="text-gray-300 dark:text-gray-700" />
            <p className="text-lg font-medium text-gray-500 dark:text-gray-400">No forms yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">Create a new form or start from a template</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowTemplates(true)}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300"
              >
                Browse templates
              </button>
              <button
                onClick={handleCreate}
                className="flex items-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
              >
                <Plus size={16} /> Create form
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Your Forms ({forms.length})
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {forms.map((form) => (
                <FormCard key={form.id} form={form} onDelete={handleDelete} />
              ))}
            </div>
          </>
        )}
      </main>

      {showTemplates && (
        <TemplateModal onClose={() => setShowTemplates(false)} onSelect={handleLoadTemplate} />
      )}

      {pendingDeleteId && (
        <ConfirmDialog
          title="Delete form?"
          message="This will permanently delete the form and all its responses."
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}
    </div>
  );
}

function FormCard({
  form,
  onDelete,
}: {
  form: Form;
  onDelete: (id: string, e: React.MouseEvent) => void;
}) {
  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-900">
      <Link to={`/builder/${form.id}`} className="flex-1 p-5">
        <h2 className="mb-1 font-semibold text-gray-900 dark:text-white">
          {form.title || "Untitled Form"}
        </h2>
        <p className="mb-3 text-xs text-gray-400">
          {form.fields.length} field{form.fields.length !== 1 ? "s" : ""}
          {form.isMultiStep && form.steps.length > 0 && ` · ${form.steps.length} steps`}
        </p>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Clock size={11} />
          <span>
            {new Date(form.updatedAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      </Link>

      <div className="flex gap-1 border-t border-gray-100 p-3 dark:border-gray-800">
        <Link
          to={`/builder/${form.id}`}
          className="flex-1 rounded-lg py-1.5 text-center text-xs font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
        >
          Edit
        </Link>
        <Link
          to={`/forms/${form.id}`}
          className="flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
        >
          <Eye size={12} /> Fill
        </Link>
        <Link
          to={`/responses/${form.id}`}
          className="flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
        >
          <BarChart2 size={12} /> Responses
        </Link>
        <button
          onClick={(e) => onDelete(form.id, e)}
          className="rounded-lg px-2 py-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

function TemplateModal({
  onClose,
  onSelect,
}: {
  onClose: () => void;
  onSelect: (t: Form) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-1 text-lg font-bold text-gray-900 dark:text-white">
          Start from a template
        </h2>
        <p className="mb-4 text-sm text-gray-500">Pick a template to pre-fill fields</p>
        <div className="flex flex-col gap-2">
          {PREDEFINED_TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => onSelect(t)}
              className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-left transition-colors hover:border-primary-300 hover:bg-primary-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-primary-700 dark:hover:bg-primary-900/20"
            >
              <FileText size={18} className="mt-0.5 shrink-0 text-primary-500" />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{t.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{t.description}</p>
                <p className="mt-1 text-xs text-gray-400">{t.fields.length} fields</p>
              </div>
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-4 w-full rounded-lg border border-gray-200 py-2 text-sm text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
