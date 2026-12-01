import Image from "next/image";
import { PUBLIC_BUCKET, publicObjectUrl } from "@/lib/supabase/storage";
import { cn } from "@/lib/utils";
import type { PublicAuthor } from "../../../types/supabase";

/** Compact public byline: the author's photo and name. */
export function AuthorByline({
  author,
  size = 24,
  className,
}: {
  author?: PublicAuthor | null;
  size?: number;
  className?: string;
}) {
  if (!author) return null;
  const src = publicObjectUrl(PUBLIC_BUCKET, author.avatar_path);

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      {src ? (
        <Image
          src={src}
          alt=""
          width={size}
          height={size}
          unoptimized
          className="ring-border rounded-full object-cover ring-1"
          style={{ width: size, height: size }}
        />
      ) : (
        <span
          aria-hidden="true"
          className="bg-muted text-muted-foreground ring-border inline-flex items-center justify-center rounded-full text-[10px] font-semibold ring-1"
          style={{ width: size, height: size }}
        >
          {author.display_name.trim().charAt(0).toUpperCase() || "?"}
        </span>
      )}
      <span>{author.display_name}</span>
    </span>
  );
}
