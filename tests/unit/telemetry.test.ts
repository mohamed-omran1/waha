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

  it("keeps demo events strictly local and network-free", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    expect(track("demo_started", { locale: "en" })).toBeUndefined();
    expect(track("demo_seed_planted", { locale: "ar" })).toBeUndefined();
    expect(fetchSpy).not.toHaveBeenCalled();

    fetchSpy.mockRestore();
  });
});
