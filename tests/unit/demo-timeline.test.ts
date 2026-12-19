import { describe, expect, it } from "vitest";
import {
  DEMO_DURATION_MS,
  DEMO_STORAGE_KEY,
  initialStage,
  nextBoundaryIn,
  progressFor,
  stageFor,
} from "@/features/demo/timeline";

describe("demo timeline", () => {
  it("lasts exactly twenty seconds and uses one storage key", () => {
    expect(DEMO_DURATION_MS).toBe(20_000);
    expect(DEMO_STORAGE_KEY).toBe("waha.demo.completed.v1");
  });

  it("derives the stage from elapsed time at exact boundaries", () => {
    expect(stageFor(0)).toBe("planted");
    expect(stageFor(4_999)).toBe("planted");
    expect(stageFor(5_000)).toBe("sprout");
    expect(stageFor(9_999)).toBe("sprout");
    expect(stageFor(10_000)).toBe("grown");
    expect(stageFor(19_999)).toBe("grown");
    expect(stageFor(20_000)).toBe("complete");
    expect(stageFor(60_000)).toBe("complete");
  });

  it("clamps progress to zero and one", () => {
    expect(progressFor(-1)).toBe(0);
    expect(progressFor(0)).toBe(0);
    expect(progressFor(10_000)).toBe(0.5);
    expect(progressFor(20_000)).toBe(1);
    expect(progressFor(25_000)).toBe(1);
  });

  it("returns the delay to the next stage boundary or null when complete", () => {
    expect(nextBoundaryIn(0)).toBe(5_000);
    expect(nextBoundaryIn(4_999)).toBe(1);
    expect(nextBoundaryIn(5_000)).toBe(5_000);
    expect(nextBoundaryIn(19_999)).toBe(1);
    expect(nextBoundaryIn(20_000)).toBeNull();
  });

  it("restores the completed state on return and starts idle otherwise", () => {
    expect(initialStage({ completed: true, reducedMotion: false })).toBe("complete");
    expect(initialStage({ completed: false, reducedMotion: true })).toBe("idle");
    expect(initialStage({ completed: false, reducedMotion: false })).toBe("idle");
  });
});
