import { describe, expect, it } from "vitest";
import {
  commentSchema,
  contactSchema,
  projectSchema,
  writerPostSchema,
  writerSignupSchema,
} from "@/lib/validation/schemas";

describe("contact validation", () => {
  it("accepts a valid message", () => {
    expect(
      contactSchema.safeParse({
        name: "Jane Doe",
        email: "jane@example.com",
        subject: "Hello",
        message: "This is a sufficiently long message.",
        website: "",
      }).success,
    ).toBe(true);
  });

  it("rejects a filled honeypot", () => {
    expect(
      contactSchema.safeParse({
        name: "Jane Doe",
        email: "jane@example.com",
        subject: "Hello",
        message: "This is a sufficiently long message.",
        website: "https://spam.example",
      }).success,
    ).toBe(false);
  });
});

describe("blog comment validation", () => {
  const base = {
    postId: "00000000-0000-4000-8000-000000000001",
    name: "Jane Reader",
    body: "A thoughtful comment.",
    website: "",
  };

  it("accepts a valid comment", () => {
    expect(commentSchema.safeParse(base).success).toBe(true);
  });

  it("rejects short names, empty bodies, invalid post ids and honeypots", () => {
    expect(commentSchema.safeParse({ ...base, name: "J" }).success).toBe(false);
    expect(commentSchema.safeParse({ ...base, body: " " }).success).toBe(false);
    expect(commentSchema.safeParse({ ...base, postId: "post-1" }).success).toBe(
      false,
    );
    expect(
      commentSchema.safeParse({ ...base, website: "https://spam.example" })
        .success,
    ).toBe(false);
  });
});

describe("writer signup validation", () => {
  const base = {
    displayName: "Jane Writer",
    email: "jane@example.com",
    password: "a-long-password-123",
    confirmPassword: "a-long-password-123",
    website: "",
  };

  it("accepts matching passwords", () => {
    expect(writerSignupSchema.safeParse(base).success).toBe(true);
  });

  it("rejects a password mismatch", () => {
    expect(
      writerSignupSchema.safeParse({
        ...base,
        confirmPassword: "different-password",
      }).success,
    ).toBe(false);
  });

  it("rejects short passwords and a filled honeypot", () => {
    expect(
      writerSignupSchema.safeParse({ ...base, password: "short" }).success,
    ).toBe(false);
    expect(
      writerSignupSchema.safeParse({
        ...base,
        website: "https://spam.example",
      }).success,
    ).toBe(false);
  });
});

describe("writer post validation", () => {
  it("accepts a draft and a submission", () => {
    const post = {
      id: null,
      title: "A post",
      slug: "a-post",
      excerpt: "Summary",
      contentMd: "Body",
      coverPath: "",
    };
    expect(
      writerPostSchema.safeParse({ ...post, intent: "draft" }).success,
    ).toBe(true);
    expect(
      writerPostSchema.safeParse({ ...post, intent: "submit" }).success,
    ).toBe(true);
  });

  it("rejects an invalid slug and an unknown intent", () => {
    const post = {
      id: null,
      title: "A post",
      slug: "Not A Slug",
      excerpt: "",
      contentMd: "",
      coverPath: "",
      intent: "draft",
    };
    expect(writerPostSchema.safeParse(post).success).toBe(false);
    expect(
      writerPostSchema.safeParse({ ...post, slug: "ok", intent: "publish" })
        .success,
    ).toBe(false);
  });
});

describe("project validation", () => {
  const base = {
    id: null,
    title: "Example",
    slug: "example",
    shortDescription: "Short",
    descriptionMd: "Body",
    techStack: ["TypeScript"],
    githubUrl: "https://github.com/example",
    demoUrl: "",
    imagePath: "",
    startDate: "",
    completionDate: "",
    sortOrder: 0,
    isFeatured: false,
    isPublished: true,
  };

  it("accepts a valid project", () => {
    expect(projectSchema.safeParse(base).success).toBe(true);
  });

  it("rejects malformed slugs and javascript URLs", () => {
    expect(projectSchema.safeParse({ ...base, slug: "Bad Slug" }).success).toBe(
      false,
    );
    expect(
      projectSchema.safeParse({ ...base, demoUrl: "javascript:alert(1)" })
        .success,
    ).toBe(false);
  });
});
