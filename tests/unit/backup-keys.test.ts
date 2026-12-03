import { describe, expect, it } from "vitest";
import {
  DAILY_KEY,
  MONTHLY_KEY,
  isBackupKey,
  selectVerificationKey,
} from "../../scripts/lib/backup-keys.mjs";

describe("backup key handling", () => {
  it("recognises only dated daily and monthly dump keys", () => {
    expect(DAILY_KEY.test("daily/2026-12-02.dump.age")).toBe(true);
    expect(MONTHLY_KEY.test("monthly/2026-12.dump.age")).toBe(true);
    expect(isBackupKey("daily/2026-12-02.dump.age")).toBe(true);
    expect(isBackupKey("monthly/2026-12.dump.age")).toBe(true);
    expect(isBackupKey("daily/latest.dump.age")).toBe(false);
    expect(isBackupKey("daily/2026-12-02.dump")).toBe(false);
    expect(isBackupKey("archive/daily/2026-12-02.dump.age")).toBe(false);
  });

  it("selects the newest daily backup", () => {
    expect(
      selectVerificationKey([
        "daily/2026-11-30.dump.age",
        "daily/2026-12-02.dump.age",
        "monthly/2026-12.dump.age",
      ]),
    ).toBe("daily/2026-12-02.dump.age");
  });

  it("falls back to monthly when no daily backup exists", () => {
    expect(
      selectVerificationKey([
        "monthly/2026-10.dump.age",
        "monthly/2026-11.dump.age",
      ]),
    ).toBe("monthly/2026-11.dump.age");
  });

  it("returns null when no recognised backup exists", () => {
    expect(selectVerificationKey(["notes.txt"])).toBeNull();
  });
});
