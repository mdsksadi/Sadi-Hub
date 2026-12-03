/**
 * Image formats accepted for the owner's profile photo. Keep this in sync with
 * the `portfolio` bucket's allowed MIME types in
 * `supabase/migrations/20261124000001_foundation.sql`.
 */
export const AVATAR_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

/** Value for a file input's `accept` attribute. */
export const AVATAR_ACCEPT = AVATAR_MIME_TYPES.join(",");

export function isAllowedAvatarType(type: string): boolean {
  return (AVATAR_MIME_TYPES as readonly string[]).includes(type);
}
