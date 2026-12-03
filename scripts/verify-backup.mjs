import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { isBackupKey, selectVerificationKey } from "./lib/backup-keys.mjs";
import { createBackupStorage } from "./lib/supabase-backup-storage.mjs";

/**
 * Restore an encrypted backup into a disposable verification database and
 * check that the key tables exist with at least the expected row counts.
 * The production connection string is used only to prove the two targets differ.
 */

const productionUrl = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
const verifyUrl = process.env.VERIFY_DB_URL;
const missing = [
  !productionUrl && "SUPABASE_DB_URL (or DATABASE_URL)",
  !verifyUrl && "VERIFY_DB_URL",
  !process.env.AGE_PRIVATE_KEY_FILE && "AGE_PRIVATE_KEY_FILE",
  !process.env.SUPABASE_URL && "SUPABASE_URL",
  !process.env.SUPABASE_SERVICE_ROLE_KEY && "SUPABASE_SERVICE_ROLE_KEY",
].filter(Boolean);
if (missing.length > 0) {
  console.error(`Verification not started. Missing: ${missing.join(", ")}.`);
  process.exit(1);
}
if (!existsSync(process.env.AGE_PRIVATE_KEY_FILE)) {
  console.error(
    "Verification not started. AGE_PRIVATE_KEY_FILE does not point to a readable file.",
  );
  process.exit(1);
}

function parseUrl(value) {
  try {
    return new URL(value);
  } catch {
    console.error("Verification not started. A database URL is malformed.");
    process.exit(1);
  }
}

const production = parseUrl(productionUrl);
const verify = parseUrl(verifyUrl);
const target = (url) =>
  `${url.hostname.toLowerCase()}:${url.port || "5432"}${decodeURIComponent(url.pathname)}`;
if (target(production) === target(verify)) {
  console.error(
    "Verification not started. VERIFY_DB_URL must be a different database server from the production URL.",
  );
  process.exit(1);
}

const keyArg = process.argv.findIndex((arg) => arg === "--key");
const requestedKey = keyArg >= 0 ? process.argv[keyArg + 1] : null;
if (keyArg >= 0 && (!requestedKey || !isBackupKey(requestedKey))) {
  console.error(
    "Verification not started. --key must be a recognised backup key.",
  );
  process.exit(1);
}

const secrets = [
  productionUrl,
  verifyUrl,
  decodeURIComponent(production.password),
  decodeURIComponent(verify.password),
  process.env.SUPABASE_SERVICE_ROLE_KEY,
].filter((value) => typeof value === "string" && value.length > 3);

function safeDetail(output) {
  let text = String(output ?? "")
    .replace(/\x1b\[[0-9;]*m/g, "")
    .replace(/(postgres(?:ql)?:\/\/[^\s"']+)/gi, "[redacted-url]")
    .replace(/AGE-SECRET-KEY-[A-Z0-9]+/gi, "[redacted-key]");
  for (const value of secrets) text = text.split(value).join("[redacted]");
  return text.trim().slice(0, 400);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: "utf8", ...options });
  if (result.error) {
    throw new Error(
      `${command} could not be started (${result.error.code ?? "unknown"}).`,
    );
  }
  if (result.status !== 0) {
    throw new Error(
      `${command} failed with status ${result.status}. ${safeDetail(result.stderr || result.stdout)}`,
    );
  }
  return result.stdout ?? "";
}

function pgEnvironment(urlString) {
  const url = new URL(urlString);
  const env = { ...process.env };
  env.PGHOST = url.hostname;
  env.PGPORT = url.port || "5432";
  env.PGDATABASE = decodeURIComponent(url.pathname.slice(1)) || "postgres";
  if (url.username) env.PGUSER = decodeURIComponent(url.username);
  if (url.password) env.PGPASSWORD = decodeURIComponent(url.password);
  const sslmode = url.searchParams.get("sslmode");
  if (sslmode) env.PGSSLMODE = sslmode;
  return env;
}

const tempBase = existsSync("/tmp/opencode") ? "/tmp/opencode" : tmpdir();
let tempDir;

try {
  tempDir = mkdtempSync(path.join(tempBase, "sadi-hub-verify-"));
  const encryptedPath = path.join(tempDir, "download.dump.age");
  const dumpPath = path.join(tempDir, "dump.custom");
  const storage = createBackupStorage({
    url: process.env.SUPABASE_URL,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  let key = requestedKey;
  if (!key) {
    let keys;
    try {
      keys = await storage.listKeys();
    } catch (error) {
      throw new Error(
        `Could not list backups (${safeDetail(error?.message ?? error)}); refusing to guess a backup.`,
      );
    }

    // Prefer the newest daily backup, but fall back to monthly when only
    // monthly keys exist (for example immediately after the first month).
    key = selectVerificationKey(keys);
    if (!key) throw new Error("No backup was found to verify.");
  }

  console.log(`Downloading backup ${key}...`);
  writeFileSync(encryptedPath, await storage.download(key));

  console.log("Decrypting and restoring into the verification database...");
  run("age", [
    "-d",
    "-i",
    process.env.AGE_PRIVATE_KEY_FILE,
    "-o",
    dumpPath,
    encryptedPath,
  ]);
  run(
    "pg_restore",
    ["--clean", "--if-exists", "--no-owner", "--no-privileges", dumpPath],
    { env: pgEnvironment(verifyUrl) },
  );

  console.log("Checking key tables and minimum row counts...");
  const tables = [
    ["profiles", 1],
    ["financial_transactions", 0],
    ["donations", 0],
    ["properties", 0],
    ["documents", 0],
  ];
  const values = tables.map(([name]) => `('${name}')`).join(", ");
  const existenceSql = `select table_name, to_regclass('public.' || table_name) is not null from (values ${values}) as t(table_name);`;
  const existence = run(
    "psql",
    ["-X", "-v", "ON_ERROR_STOP=1", "-At", "-c", existenceSql],
    { env: pgEnvironment(verifyUrl) },
  );
  const present = new Map(
    existence
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const [name, flag] = line.split("\t");
        return [name, flag === "t" || flag === "true"];
      }),
  );

  const countsSql = `select table_name, count(*)::bigint from (
    ${tables
      .map(
        ([name]) =>
          `select '${name}'::text as table_name, count(*)::bigint as row_count from public.${name}`,
      )
      .join(" union all ")}
  ) as checks;`;
  const counts = run(
    "psql",
    ["-X", "-v", "ON_ERROR_STOP=1", "-At", "-c", countsSql],
    { env: pgEnvironment(verifyUrl) },
  );
  const actual = new Map(
    counts
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        const [name, count] = line.split("\t");
        return [name, Number(count)];
      }),
  );

  const problems = [];
  for (const [name, minimum] of tables) {
    if (!present.get(name)) {
      problems.push(`${name} is missing`);
      continue;
    }
    const count = actual.get(name);
    if (!Number.isFinite(count) || count < minimum) {
      problems.push(
        `${name} has ${count ?? "no"} rows (expected at least ${minimum})`,
      );
    } else {
      console.log(`${name}: ${count} rows`);
    }
  }
  if (problems.length > 0) {
    throw new Error(`Verification failed: ${problems.join("; ")}`);
  }
  console.log(`Verification passed for ${key}.`);
} catch (error) {
  console.error(`Verification failed. ${safeDetail(error?.message ?? error)}`);
  process.exitCode = 1;
} finally {
  if (tempDir) {
    try {
      rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // Cleanup failures must not hide the verification result.
    }
  }
}
