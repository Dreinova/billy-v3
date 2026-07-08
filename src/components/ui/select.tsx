import { cn } from "@/lib/utils";
import { type SelectHTMLAttributes, forwardRef } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, id, children, ...props }, ref) => {
    const selectId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={selectId} className="text-sm font-semibold text-grey-dark">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          aria-invalid={!!error}
          aria-describedby={error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined}
          className={cn(
            "w-full rounded-lg border bg-white px-3 py-2 text-sm text-dark",
            "transition-colors duration-150",
            "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary",
            error
              ? "border-error focus:ring-error/30"
              : "border-light hover:border-grey-light",
            "disabled:bg-grey-dark/5 disabled:cursor-not-allowed",
            className
          )}
          {...props}
        >
          {children}
        </select>
        {error && (
          <p id={`${selectId}-error`} className="text-xs text-error font-medium">
            {error}
          </p>
        )}
        {!error && hint && (
          <p id={`${selectId}-hint`} className="text-xs text-grey">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";
