import { describe, expect, it, vi } from "vitest";
import { track } from "@/lib/telemetry";

describe("telemetry facade", () => {
  it("is a no-op with no network call", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    expect(track("landing_view", { locale: "en" })).toBeUndefined();
    expect(track("landing_view", { locale: "ar" })).toBeUndefined();
    expect(fetchSpy).not.toHaveBeenCalled();

    fetchSpy.mockRestore();
  });
});
