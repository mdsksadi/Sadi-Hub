import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "bg-background/90 border-border/80 focus:border-primary/50 focus:bg-background focus:ring-primary/15 w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition-all focus:ring-2 focus:outline-none",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
