import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildConfirmationEmail,
  sendWaitlistConfirmation,
} from "@/features/waitlist/email";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("waitlist confirmation email", () => {
  it("renders English and Arabic sections with escaped links and no tracking pixels", () => {
    const confirmUrl = 'http://localhost:3000/ar/waitlist/confirm?token=abc"<script>';
    const { subject, html } = buildConfirmationEmail({
      confirmUrl,
      locale: "ar",
    });

    expect(subject).toBe("أكّد مكانك في قائمة انتظار واحة");
    expect(html).toContain('lang="en" dir="ltr"');
    expect(html).toContain('lang="ar" dir="rtl"');
    expect(html).toContain("&quot;");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).not.toMatch(/<img|pixel|open\.resend/i);
  });

  it("skips delivery without a key and never calls the network", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    await expect(
      sendWaitlistConfirmation({
        email: "person@example.com",
        confirmUrl: "http://localhost:3000/en/waitlist/confirm?token=abc",
        locale: "en",
      }),
    ).resolves.toBe(false);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(info).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      "[waitlist] RESEND_API_KEY is not configured; confirmation email skipped.",
    );
  });

  it("posts the bilingual HTML to Resend when configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("RESEND_FROM_EMAIL", "Waha <waitlist@example.com>");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: "email-id" }), { status: 200 }),
    );

    await expect(
      sendWaitlistConfirmation({
        email: "person@example.com",
        confirmUrl: "http://localhost:3000/en/waitlist/confirm?token=abc",
        locale: "en",
      }),
    ).resolves.toBe(true);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(url).toBe("https://api.resend.com/emails");
    expect(init?.method).toBe("POST");
    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe("Bearer test-key");
    const body = JSON.parse(String(init?.body)) as {
      from: string;
      to: string[];
      subject: string;
      html: string;
    };
    expect(body.from).toBe("Waha <waitlist@example.com>");
    expect(body.to).toEqual(["person@example.com"]);
    expect(body.subject).toBe("Confirm your Waha waitlist spot");
    expect(body.html).toContain("Confirm my place");
  });
});
