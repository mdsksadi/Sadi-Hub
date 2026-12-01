import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "bg-muted/70 text-muted-foreground ring-border/60 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide shadow-sm ring-1",
        className,
      )}
      {...props}
    />
  );
}
