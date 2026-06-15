interface FieldWrapperProps {
  label: string;
  helpText?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function FieldWrapper({ label, helpText, error, required, children }: FieldWrapperProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-red-500">{error}</p>
      ) : helpText ? (
        <p className="text-xs text-gray-400 dark:text-gray-500">{helpText}</p>
      ) : null}
    </div>
  );
}
