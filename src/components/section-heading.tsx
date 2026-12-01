import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Consistent section header with an optional eyebrow and action. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  action,
  as = "h2",
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  as?: "h1" | "h2";
  className?: string;
}) {
  const Heading = as;

  return (
    <div
      className={cn(
        "mb-6 flex flex-wrap items-end justify-between gap-4",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && (
          <div className="mb-2 flex items-center gap-2">
            <span className="bg-primary h-1.5 w-1.5 rounded-full" />
            <p className="text-primary text-[11px] font-semibold tracking-[0.18em] uppercase">
              {eyebrow}
            </p>
          </div>
        )}
        <Heading
          id={id}
          className={cn(
            "font-semibold tracking-tight",
            as === "h1" ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl",
          )}
        >
          {title}
        </Heading>
        {description && (
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm sm:text-base">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
