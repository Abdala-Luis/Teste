import { cn } from "@/lib/cn";

export interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: "md" | "lg" | "xl" | "full";
}

const widths = {
  md: "max-w-3xl",
  lg: "max-w-5xl",
  xl: "max-w-7xl",
  full: "max-w-none",
};

/** Envolve o conteúdo de uma página com padding responsivo e sem overflow horizontal. */
export function PageContainer({
  children,
  className,
  maxWidth = "xl",
}: PageContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full min-w-0 px-4 py-6 sm:px-6 lg:px-8",
        widths[maxWidth],
        className
      )}
    >
      {children}
    </div>
  );
}
