export const DAILY_KEY = /^daily\/\d{4}-\d{2}-\d{2}\.dump\.age$/;
export const MONTHLY_KEY = /^monthly\/\d{4}-\d{2}\.dump\.age$/;

export function isBackupKey(key) {
  return DAILY_KEY.test(key) || MONTHLY_KEY.test(key);
}

/** Prefer the newest daily backup, then monthly if only monthly exists. */
export function selectVerificationKey(keys) {
  const daily = keys.filter((key) => DAILY_KEY.test(key)).sort();
  const monthly = keys.filter((key) => MONTHLY_KEY.test(key)).sort();
  return (daily.length > 0 ? daily : monthly).at(-1) ?? null;
}
