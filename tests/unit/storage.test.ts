import { describe, expect, it } from "vitest";
import { publicObjectUrl } from "@/lib/supabase/storage";

describe("publicObjectUrl", () => {
  it("passes a pasted https image URL through unchanged", () => {
    expect(publicObjectUrl("portfolio", "https://example.com/a.jpg")).toBe(
      "https://example.com/a.jpg",
    );
  });

  it("does not pass unsafe schemes through", () => {
    expect(publicObjectUrl("portfolio", "javascript:alert(1)")).not.toBe(
      "javascript:alert(1)",
    );
  });
});
