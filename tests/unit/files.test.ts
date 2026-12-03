import { describe, expect, it } from "vitest";
import {
  AVATAR_ACCEPT,
  AVATAR_MIME_TYPES,
  isAllowedAvatarType,
} from "@/lib/validation/files";

describe("profile photo file validation", () => {
  it("accepts every MIME type the public bucket permits", () => {
    for (const type of AVATAR_MIME_TYPES) {
      expect(isAllowedAvatarType(type)).toBe(true);
    }
    expect(AVATAR_ACCEPT.split(",")).toEqual([...AVATAR_MIME_TYPES]);
  });

  it("rejects formats the bucket does not permit", () => {
    for (const type of [
      "image/heic",
      "image/heif",
      "image/gif",
      "image/bmp",
      "image/tiff",
      "image/svg+xml",
      "application/pdf",
      "",
    ]) {
      expect(isAllowedAvatarType(type)).toBe(false);
    }
  });
});
