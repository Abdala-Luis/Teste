import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";

export interface FormFieldProps {
  label?: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

/** Envolve um campo de formulário com label de 14px, dica e mensagem de validação acessível. */
export function FormField({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-sm font-medium text-[var(--text-primary)] leading-snug"
        >
          {label}
          {required && (
            <span className="ml-1 text-[var(--text-danger)]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className="text-xs text-[var(--text-muted)] leading-normal">
          {hint}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-danger)] leading-normal"
        >
          <Icon name="error" size="xs" className="shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
