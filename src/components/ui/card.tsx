import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-card/90 text-card-foreground border-border/70 hover:border-primary/20 rounded-2xl border shadow-[0_1px_2px_rgba(15,23,42,0.04),0_14px_36px_-28px_rgba(15,23,42,0.35)] backdrop-blur-sm transition-all duration-200 hover:shadow-[0_20px_50px_-32px_rgba(15,23,42,0.45)]",
        "dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),0_18px_45px_-30px_rgba(0,0,0,0.7)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-5 pb-2 sm:p-6 sm:pb-2", className)} {...props} />
  );
}

export function CardTitle({
  className,
  as: Heading = "h2",
  ...props
}: HTMLAttributes<HTMLHeadingElement> & {
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <Heading className={cn("text-lg font-semibold", className)} {...props} />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-5 pt-2 sm:p-6 sm:pt-2", className)} {...props} />
  );
}
