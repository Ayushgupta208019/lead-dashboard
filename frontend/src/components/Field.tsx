import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export const Field = ({ label, error, id, className = "", ...props }: FieldProps) => (
  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200" htmlFor={id}>
    {label}
    <input
      id={id}
      className={`mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-950 outline-none transition focus:border-mint focus:ring-2 focus:ring-mint/20 dark:border-gray-700 dark:bg-gray-950 dark:text-white ${className}`}
      {...props}
    />
    {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
  </label>
);

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  options: Array<{ label: string; value: string }>;
};

export const SelectField = ({ label, error, id, options, className = "", ...props }: SelectFieldProps) => (
  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200" htmlFor={id}>
    {label}
    <select
      id={id}
      className={`mt-1 h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-950 outline-none transition focus:border-mint focus:ring-2 focus:ring-mint/20 dark:border-gray-700 dark:bg-gray-950 dark:text-white ${className}`}
      {...props}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
  </label>
);

