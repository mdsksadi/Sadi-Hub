import Image from "next/image";
import { cn } from "@/lib/utils";
import { PUBLIC_BUCKET, publicObjectUrl } from "@/lib/supabase/storage";
import type { PublicProfile } from "../../types/supabase";

/** Shared circular avatar used at the top-right of public page headers. */
export function ProfileAvatar({
  profile,
  className,
}: {
  profile: PublicProfile | null;
  className?: string;
}) {
  const src = publicObjectUrl(PUBLIC_BUCKET, profile?.avatar_path ?? null);
  const baseClasses = cn(
    "h-36 w-36 rounded-full object-cover shadow-xl shadow-primary/10 ring-4 ring-primary/10 transition-transform duration-300 hover:scale-[1.02] sm:h-44 sm:w-44",
    className,
  );

  if (!src) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "shadow-primary/10 grid place-items-center bg-gradient-to-br from-teal-500 to-emerald-600 text-4xl font-bold text-white shadow-xl",
          baseClasses,
        )}
      >
        {(profile?.display_name ?? "S").trim().charAt(0).toUpperCase() || "S"}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={`${profile?.display_name ?? "Sadi"}'s avatar`}
      width={192}
      height={192}
      unoptimized
      priority
      className={baseClasses}
    />
  );
}
