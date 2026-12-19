/**
 * Pure timeline math for the client-only, twenty-second seed demo.
 * No DOM, storage, or network APIs belong in this module.
 */

export const DEMO_DURATION_MS = 20_000;
export const DEMO_STORAGE_KEY = "waha.demo.completed.v1";

export type DemoStage = "idle" | "planted" | "sprout" | "grown" | "complete";

const STAGE_BOUNDARIES_MS = [5_000, 10_000, 20_000] as const;

export function stageFor(elapsedMs: number): Exclude<DemoStage, "idle"> {
  if (elapsedMs < 5_000) return "planted";
  if (elapsedMs < 10_000) return "sprout";
  if (elapsedMs < 20_000) return "grown";
  return "complete";
}

export function progressFor(elapsedMs: number): number {
  return Math.min(1, Math.max(0, elapsedMs / DEMO_DURATION_MS));
}

export function nextBoundaryIn(elapsedMs: number): number | null {
  for (const boundary of STAGE_BOUNDARIES_MS) {
    if (boundary > elapsedMs) {
      return boundary - elapsedMs;
    }
  }
  return null;
}

export function initialStage({
  completed,
}: {
  completed: boolean;
  reducedMotion: boolean;
}): "complete" | "idle" {
  return completed ? "complete" : "idle";
}
