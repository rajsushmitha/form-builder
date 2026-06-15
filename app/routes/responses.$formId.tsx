import { useState, useEffect } from "react";
import type { MetaFunction } from "@remix-run/node";
import { useParams, Link } from "@remix-run/react";
import { ArrowLeft, ChevronDown, ChevronUp, Inbox, Trash2 } from "lucide-react";
import { loadForm, loadResponses, deleteResponse } from "~/utils/storage";
import { ConfirmDialog } from "~/components/ui/ConfirmDialog";
import type { Form, FormResponse } from "~/types/form.types";

export const meta: MetaFunction = () => [{ title: "Form Responses" }];

export default function ResponsesPage() {
  const { formId } = useParams();
  const [form, setForm] = useState<Form | null>(null);
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!formId) return;
    setForm(loadForm(formId));
    setResponses(loadResponses(formId));
  }, [formId]);

  function confirmDeleteResponse() {
    if (!formId || !pendingDeleteId) return;
    deleteResponse(formId, pendingDeleteId);
    setResponses((prev) => prev.filter((r) => r.id !== pendingDeleteId));
    if (expandedId === pendingDeleteId) setExpandedId(null);
    setPendingDeleteId(null);
  }

  return (
    <>
    <main className="min-h-screen bg-gray-50 py-10 dark:bg-gray-950">
      <div className="mx-auto max-w-2xl px-4">
        <Link
          to="/"
          className="mb-6 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <ArrowLeft size={14} /> Home
        </Link>

        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {form?.title ?? "Form"} — Responses
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {responses.length} response{responses.length !== 1 ? "s" : ""}
            </p>
          </div>
          {formId && (
            <Link
              to={`/forms/${formId}`}
              className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
            >
              Fill form
            </Link>
          )}
        </div>

        {responses.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white py-20 dark:border-gray-700 dark:bg-gray-900">
            <Inbox size={40} className="text-gray-300 dark:text-gray-600" />
            <p className="font-medium text-gray-500 dark:text-gray-400">No responses yet</p>
            <p className="text-sm text-gray-400">Share the form link to start collecting responses</p>
            {formId && (
              <Link
                to={`/forms/${formId}`}
                className="mt-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                View form
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {[...responses].reverse().map((response, index) => (
              <ResponseCard
                key={response.id}
                response={response}
                form={form}
                index={responses.length - index}
                expanded={expandedId === response.id}
                onToggle={() =>
                  setExpandedId((prev) => (prev === response.id ? null : response.id))
                }
                onDelete={() => setPendingDeleteId(response.id)}
              />
            ))}
          </div>
        )}
      </div>
    </main>

    {pendingDeleteId && (
      <ConfirmDialog
        title="Delete response?"
        message="This response will be permanently removed."
        confirmLabel="Delete"
        onConfirm={confirmDeleteResponse}
        onCancel={() => setPendingDeleteId(null)}
      />
    )}
    </>
  );
}

function ResponseCard({
  response,
  form,
  index,
  expanded,
  onToggle,
  onDelete,
}: {
  response: FormResponse;
  form: Form | null;
  index: number;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="flex items-center justify-between px-5 py-4">
        <button onClick={onToggle} className="flex flex-1 items-center gap-3 text-left">
          <span className="font-medium text-gray-900 dark:text-white">
            Response #{index}
          </span>
          <span className="text-xs text-gray-400">
            {new Date(response.submittedAt).toLocaleString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          {expanded ? (
            <ChevronUp size={16} className="ml-auto text-gray-400" />
          ) : (
            <ChevronDown size={16} className="ml-auto text-gray-400" />
          )}
        </button>
        <button
          onClick={onDelete}
          className="ml-3 shrink-0 rounded p-1 text-gray-400 hover:text-red-500 dark:hover:text-red-400"
          title="Delete response"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 px-5 py-4 dark:border-gray-800">
          {form ? (
            <div className="flex flex-col gap-4">
              {form.fields.map((field) => {
                const rawValue = response.data[field.id];
                const displayValue =
                  rawValue === undefined || rawValue === null || rawValue === "" || (Array.isArray(rawValue) && rawValue.length === 0)
                    ? <span className="italic text-gray-400">—</span>
                    : Array.isArray(rawValue)
                    ? (rawValue as string[]).join(", ")
                    : typeof rawValue === "boolean"
                    ? rawValue ? "Yes" : "No"
                    : String(rawValue);
                return (
                  <div key={field.id}>
                    <p className="mb-0.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                      {field.label}
                    </p>
                    <p className="text-sm text-gray-900 dark:text-white">{displayValue}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {Object.entries(response.data).map(([key, val]) => (
                <div key={key}>
                  <p className="text-xs text-gray-400">{key}</p>
                  <p className="text-sm text-gray-900 dark:text-white">{String(val)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
