// src/components/ui/Input.jsx

import { forwardRef } from 'react';

const Input = forwardRef(
  (
    {
      label,
      name,
      id,
      error,
      required = false,
      className = '',
      containerClassName = '',
      ...rest
    },
    ref
  ) => {
    const inputId = id || name;

    return (
      <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-[#111827] dark:text-white"
          >
            {label}
            {required && <span className="ml-0.5 text-red-500">*</span>}
          </label>
        )}

        <input
          id={inputId}
          name={name}
          ref={ref}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`
            w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#111827]
            placeholder:text-[#6b7280] dark:bg-[#111827] dark:text-white dark:placeholder:text-white/40
            focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-[#0b0b0f]
            disabled:cursor-not-allowed disabled:bg-[#f3f4f6] disabled:text-[#6b7280] disabled:opacity-80
            dark:disabled:bg-[#1f2937] dark:disabled:text-white/50
            transition-colors duration-150
            ${
              error
                ? 'border-red-400 focus:ring-red-400 dark:border-red-400'
                : 'border-[#d1d5db] focus:ring-[#2563eb] dark:border-white/20'
            }
            ${className}
          `}
          {...rest}
        />

        {error && (
          <p id={`${inputId}-error`} role="alert" className="text-xs font-medium text-red-600 dark:text-red-300">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;