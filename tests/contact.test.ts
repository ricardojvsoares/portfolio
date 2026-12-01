import { describe, expect, it, vi } from "vitest";

import { normalizeContact, sendContactEmail, validateContact } from "@/lib/contact";

const valid = { name: "Ana Silva", email: "ana@example.pt", message: "Olá, gostava de falar sobre uma vaga." };

describe("normalizeContact", () => {
  it("strips CR/LF from header fields to prevent header injection", () => {
    const input = normalizeContact({ name: "Eve\r\nBcc: x@y.z", email: " A@B.CO\n", message: "line 1\r\nline 2" });
    expect(input.name).toBe("Eve Bcc: x@y.z");
    expect(input.email).toBe("a@b.co");
    expect(input.message).toBe("line 1\nline 2");
  });

  it("treats non-string values as empty", () => {
    expect(normalizeContact({ name: null, email: undefined, message: 42 })).toEqual({ name: "", email: "", message: "" });
  });
});

describe("validateContact", () => {
  it("accepts a valid message", () => {
    expect(validateContact(normalizeContact(valid))).toEqual({});
  });

  it("reports each invalid field", () => {
    expect(validateContact(normalizeContact({ name: "", email: "nope", message: "short" }))).toEqual({
      name: "nameRequired",
      email: "emailInvalid",
      message: "messageTooShort",
    });
  });

  it("enforces maximum lengths", () => {
    const errors = validateContact({ name: "a".repeat(101), email: `${"a".repeat(250)}@x.pt`, message: "m".repeat(5001) });
    expect(errors).toEqual({ name: "nameTooLong", email: "emailInvalid", message: "messageTooLong" });
  });
});

describe("sendContactEmail", () => {
  it("posts a plain-text email with reply_to set to the visitor", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "1" }), { status: 200 }));
    await expect(sendContactEmail(valid, { apiKey: "re_test", locale: "pt-PT", fetchImpl })).resolves.toBe(true);

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers.Authorization).toBe("Bearer re_test");
    const body = JSON.parse(init.body);
    expect(body.reply_to).toBe(valid.email);
    expect(body.to).toEqual(["geral.ricardosoares@gmail.com"]);
    expect(body.text).toContain(valid.message);
    expect(body.html).toBeUndefined();
  });

  it("returns false when Resend rejects the request", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ name: "validation_error" }), { status: 422 }),
    );
    await expect(sendContactEmail(valid, { apiKey: "re_test", locale: "en-EN", fetchImpl })).resolves.toBe(false);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("re_test");
  });
});
