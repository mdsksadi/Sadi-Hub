import { describe, expect, it } from "vitest";
import { formDateTime } from "@/lib/validation/forms";

function formData(value: string, timezoneOffset?: string | number): FormData {
  const data = new FormData();
  data.set("publishedAt", value);
  if (timezoneOffset !== undefined) {
    data.set("timezoneOffset", String(timezoneOffset));
  }
  return data;
}

describe("formDateTime", () => {
  it("returns an empty string when no date was entered", () => {
    expect(formDateTime(formData("", -60), "publishedAt")).toBe("");
  });

  it("converts a local wall-clock value to UTC", () => {
    expect(formDateTime(formData("2026-11-27T23:29", -60), "publishedAt")).toBe(
      "2026-11-27T22:29:00.000Z",
    );
    expect(formDateTime(formData("2026-11-27T15:29", 300), "publishedAt")).toBe(
      "2026-11-27T20:29:00.000Z",
    );
  });

  it("preserves an already-zoned value", () => {
    expect(
      formDateTime(formData("2026-11-27T22:29:00.000Z", -60), "publishedAt"),
    ).toBe("2026-11-27T22:29:00.000Z");
  });

  it("leaves invalid values for schema validation to reject", () => {
    expect(formDateTime(formData("not-a-date", -60), "publishedAt")).toBe(
      "not-a-date",
    );
  });
});
