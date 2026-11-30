import { afterEach, describe, expect, it, vi } from "vitest";
import { submitContact } from "@/lib/services/contact";

const input = {
  name: "Jane Doe",
  email: "jane@example.com",
  subject: "Hello",
  message: "This is a sufficiently long message.",
  website: "",
};

function mockFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("submitContact", () => {
  it("emails the message through Resend", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("CONTACT_TO_EMAIL", "");
    vi.stubEnv("CONTACT_FROM_EMAIL", "");
    const fetchMock = mockFetch(
      new Response(JSON.stringify({ id: "email_1" }), { status: 200 }),
    );

    const result = await submitContact(input);

    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers).toMatchObject({
      authorization: "Bearer re_test",
      "content-type": "application/json",
    });
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    expect(body).toMatchObject({
      from: "Sadi Hub <onboarding@resend.dev>",
      to: ["mdsksadi2@gmail.com"],
      reply_to: "jane@example.com",
      subject: "[Contact] Hello",
    });
    expect(String(body.text)).toContain(input.message);
    expect(String(body.html)).toContain(input.message);
  });

  it("splits multiple delivery addresses", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("CONTACT_TO_EMAIL", "one@example.com, two@example.com");
    const fetchMock = mockFetch(new Response(null, { status: 200 }));

    await submitContact(input);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    expect(body.to).toEqual(["one@example.com", "two@example.com"]);
  });

  it("reports failure when Resend rejects the message", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    mockFetch(new Response("error", { status: 500 }));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await submitContact(input);

    expect(result).toMatchObject({
      ok: false,
      message: "Could not deliver your message.",
    });
  });

  it("falls back to the webhook when Resend is not configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("CONTACT_WEBHOOK_URL", "https://example.test/hook");
    const fetchMock = mockFetch(new Response(null, { status: 204 }));

    const result = await submitContact(input);

    expect(result).toEqual({ ok: true });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://example.test/hook");
  });

  it("logs only redacted metadata when no provider is configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("CONTACT_WEBHOOK_URL", "");
    const info = vi.spyOn(console, "info").mockImplementation(() => {});

    const result = await submitContact(input);

    expect(result).toEqual({ ok: true });
    expect(info).toHaveBeenCalledOnce();
    const logged = String(info.mock.calls[0]?.[0]);
    expect(logged).not.toContain(input.email);
    expect(logged).not.toContain(input.name);
    expect(logged).not.toContain(input.message);
  });
});
