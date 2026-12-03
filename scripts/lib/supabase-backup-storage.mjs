import { createClient } from "@supabase/supabase-js";

export const DEFAULT_BACKUP_BUCKET = "backups";
export const LIST_PAGE_SIZE = 1000;

/**
 * Small wrapper around Supabase Storage for the backup scripts. The service
 * role bypasses RLS, so the `backups` bucket must stay private and this key
 * must never be exposed to the browser or committed.
 */
export function createBackupStorage({
  url,
  serviceRoleKey,
  bucket = process.env.BACKUP_BUCKET || DEFAULT_BACKUP_BUCKET,
}) {
  if (!url || !serviceRoleKey) {
    throw new Error("Supabase backup storage is not configured.");
  }

  const client = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const objects = client.storage.from(bucket);

  async function listPrefix(prefix) {
    const keys = [];
    let offset = 0;
    let pages = 0;

    for (;;) {
      if (++pages > 1000) {
        throw new Error("Supabase Storage listing exceeded the page limit.");
      }

      const { data, error } = await objects.list(prefix, {
        limit: LIST_PAGE_SIZE,
        offset,
        sortBy: { column: "name", order: "asc" },
      });
      if (error) {
        throw new Error(`Could not list ${prefix}: ${error.message}`);
      }

      const entries = data ?? [];
      for (const entry of entries) {
        if (!entry || typeof entry.name !== "string" || entry.name === "") {
          throw new Error(
            `Supabase Storage returned an invalid ${prefix} entry.`,
          );
        }
        keys.push(`${prefix}/${entry.name}`);
      }

      if (entries.length < LIST_PAGE_SIZE) break;
      offset += entries.length;
    }

    return keys;
  }

  return {
    bucket,

    async listKeys() {
      const [daily, monthly] = await Promise.all([
        listPrefix("daily"),
        listPrefix("monthly"),
      ]);
      return [...daily, ...monthly];
    },

    async upload(key, data) {
      const { error } = await objects.upload(key, data, {
        contentType: "application/octet-stream",
        upsert: true,
      });
      if (error) throw new Error(`Could not upload ${key}: ${error.message}`);
    },

    async download(key) {
      const { data, error } = await objects.download(key);
      if (error || !data) {
        throw new Error(
          `Could not download ${key}: ${error?.message ?? "no data"}`,
        );
      }
      return Buffer.from(await data.arrayBuffer());
    },

    async remove(key) {
      const { error } = await objects.remove([key]);
      if (error) throw new Error(`Could not delete ${key}: ${error.message}`);
    },
  };
}
