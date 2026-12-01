import Link from "next/link";
import { cn } from "@/lib/utils";

/** Small brand mark used in public and private headers. */
export function Brand({
  href = "/",
  name = "Sadi Hub",
  tagline = "Portfolio & writing",
  compact = false,
  className,
}: {
  href?: string;
  name?: string;
  tagline?: string;
  compact?: boolean;
  className?: string;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || "S";

  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-sm font-bold text-white shadow-lg shadow-teal-500/20 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3">
        {initial}
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-base font-semibold tracking-tight">{name}</span>
        {!compact && (
          <span className="text-muted-foreground text-[10px] font-medium tracking-[0.18em] uppercase">
            {tagline}
          </span>
        )}
      </span>
    </Link>
  );
}
