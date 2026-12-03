import { DAILY_KEY, MONTHLY_KEY } from "./lib/backup-keys.mjs";
import { createBackupStorage } from "./lib/supabase-backup-storage.mjs";

/**
 * Retention: keep the newest 30 daily and 12 monthly encrypted dumps.
 * Listing is fail-closed: an unreadable or partial response never becomes an
 * empty list that would justify deleting everything.
 */

const missing = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"].filter(
  (name) => !process.env[name],
);
if (missing.length > 0) {
  console.error(`Prune not started. Missing: ${missing.join(", ")}.`);
  process.exit(1);
}

const dryRun = process.argv.includes("--dry-run");
const token = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = process.env.BACKUP_BUCKET || "backups";

function safeDetail(output) {
  const sensitive = [token, bucket].filter(Boolean);
  let text = String(output ?? "")
    .replace(/\x1b\[[0-9;]*m/g, "")
    .trim()
    .slice(0, 400);
  for (const value of sensitive) text = text.split(value).join("[redacted]");
  return text;
}

function expirations(keys, pattern, keep) {
  return keys
    .filter((key) => pattern.test(key))
    .sort()
    .reverse()
    .slice(keep);
}

try {
  const storage = createBackupStorage({
    url: process.env.SUPABASE_URL,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    bucket,
  });

  let keys;
  try {
    keys = await storage.listKeys();
  } catch (error) {
    throw new Error(
      `Could not list backups (${safeDetail(error?.message ?? error)}); refusing to prune.`,
    );
  }

  const recognized = keys.filter(
    (key) => DAILY_KEY.test(key) || MONTHLY_KEY.test(key),
  );
  const stale = [
    ...expirations(recognized, DAILY_KEY, 30),
    ...expirations(recognized, MONTHLY_KEY, 12),
  ];

  if (stale.length === 0) {
    console.log("No backups exceed the retention policy.");
    process.exit(0);
  }

  // A successful listing that asks us to remove every recognised key is a
  // strong signal that the response was truncated or misparsed.
  if (recognized.length > 0 && stale.length === recognized.length) {
    console.error(
      "Refusing to delete every listed backup; retention listing looks incomplete.",
    );
    process.exit(1);
  }

  for (const key of stale) {
    if (dryRun) {
      console.log(`Dry run: would delete ${key}`);
      continue;
    }
    try {
      await storage.remove(key);
      console.log(`Deleted expired backup: ${key}`);
    } catch (error) {
      console.error(
        `Could not delete ${key}. ${safeDetail(error?.message ?? error)}`,
      );
      process.exitCode = 1;
    }
  }
} catch (error) {
  console.error(`Prune stopped. ${safeDetail(error?.message ?? error)}`);
  process.exitCode = 1;
}
