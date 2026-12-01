import type {
  InputHTMLAttributes,
  LabelHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

const fieldClasses =
  "bg-background/90 placeholder:text-muted-foreground/50 w-full rounded-lg border border-border/80 px-3 py-2 text-sm shadow-sm transition-all focus:border-primary/50 focus:bg-background focus:ring-2 focus:ring-primary/15 focus:outline-none";

export function Label({
  className,
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "text-foreground/80 mb-1.5 block text-sm font-medium",
        className,
      )}
      {...props}
    />
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldClasses, className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea className={cn(fieldClasses, "min-h-28", className)} {...props} />
  );
}
