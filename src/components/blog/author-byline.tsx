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
    <span
      className={cn("inline-flex items-center gap-2 font-medium", className)}
    >
      {src ? (
        <Image
          src={src}
          alt=""
          width={size}
          height={size}
          unoptimized
          className="ring-background rounded-full object-cover shadow-sm ring-2"
          style={{ width: size, height: size }}
        />
      ) : (
        <span
          aria-hidden="true"
          className="bg-primary/10 text-primary ring-background inline-flex items-center justify-center rounded-full font-semibold ring-2"
          style={{ width: size, height: size, fontSize: size * 0.42 }}
        >
          {author.display_name.trim().charAt(0).toUpperCase() || "?"}
        </span>
      )}
      <span>{author.display_name}</span>
    </span>
  );
}
