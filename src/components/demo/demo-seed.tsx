"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { DemoScene } from "@/components/demo/demo-scene";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DEMO_STORAGE_KEY,
  initialStage,
  nextBoundaryIn,
  progressFor,
  stageFor,
  type DemoStage,
} from "@/features/demo/timeline";
import type { AppLocale } from "@/i18n/routing";
import { track } from "@/lib/telemetry";

const PROGRESS_VALUE: Record<DemoStage, number> = {
  idle: 0,
  planted: 0,
  sprout: 25,
  grown: 50,
  complete: 100,
};

const RUNNING_STAGES = new Set<DemoStage>(["planted", "sprout", "grown"]);

export function DemoSeed({ locale }: { locale: AppLocale }) {
  const t = useTranslations("landing.demo");
  const [stage, setStage] = useState<DemoStage>("idle");
  const [progress, setProgress] = useState(0);
  const [liveMessage, setLiveMessage] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [tick, setTick] = useState(0);

  const stageRef = useRef<DemoStage>("idle");
  const reducedMotionRef = useRef(false);

  const commitStage = useCallback(
    (nextStage: DemoStage) => {
      stageRef.current = nextStage;
      setStage(nextStage);

      if (nextStage === "complete") {
        setLiveMessage(t("complete.title"));
      } else if (nextStage !== "idle") {
        setLiveMessage(t(`stages.${nextStage}`));
      }
    },
    [t],
  );

  const completeDemo = useCallback(() => {
    setStartedAt(null);
    setProgress(1);
    commitStage("complete");

    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, "1");
    } catch {
      // Storage can be unavailable in private or restricted contexts.
    }
  }, [commitStage]);

  const startDemo = useCallback(() => {
    track("demo_started", { locale });
    track("demo_seed_planted", { locale });

    if (reducedMotionRef.current) {
      completeDemo();
      return;
    }

    setStartedAt(Date.now());
    setProgress(0);
    commitStage("planted");
    setTick((value) => value + 1);
  }, [commitStage, completeDemo, locale]);

  useEffect(() => {
    let active = true;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mediaQuery.matches;

    const handleChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
    };
    mediaQuery.addEventListener("change", handleChange);

    let completed = false;
    try {
      completed = window.localStorage.getItem(DEMO_STORAGE_KEY) === "1";
    } catch {
      completed = false;
    }

    const restored = initialStage({
      completed,
      reducedMotion: mediaQuery.matches,
    });
    if (restored === "complete") {
      queueMicrotask(() => {
        if (!active) return;
        stageRef.current = "complete";
        setStage("complete");
        setProgress(1);
        setLiveMessage(t("complete.title"));
      });
    }

    return () => {
      active = false;
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, [t]);

  useEffect(() => {
    if (startedAt === null || !RUNNING_STAGES.has(stage)) return;

    const elapsed = Date.now() - startedAt;
    const delay = nextBoundaryIn(elapsed);
    if (delay === null) return;

    const timeout = window.setTimeout(() => {
      const nowElapsed = Date.now() - startedAt;
      const nextStage = stageFor(nowElapsed);
      setProgress(progressFor(nowElapsed));

      if (nextStage === "complete") {
        completeDemo();
        return;
      }

      if (nextStage !== stageRef.current) {
        commitStage(nextStage);
      }
      setTick((value) => value + 1);
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [startedAt, stage, tick, commitStage, completeDemo]);

  useEffect(() => {
    if (startedAt === null || stage === "complete") return;

    let frame = 0;
    const loop = () => {
      const elapsed = Date.now() - startedAt;
      setProgress(progressFor(elapsed));
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);

    return () => window.cancelAnimationFrame(frame);
  }, [startedAt, stage]);

  useEffect(() => {
    if (startedAt === null || stage === "complete") return;

    const handleVisibility = () => {
      if (document.visibilityState !== "visible") return;

      const elapsed = Date.now() - startedAt;
      const nextStage = stageFor(elapsed);
      setProgress(progressFor(elapsed));

      if (nextStage === "complete") {
        completeDemo();
        return;
      }

      if (nextStage !== stageRef.current) {
        commitStage(nextStage);
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [startedAt, stage, commitStage, completeDemo]);

  const isComplete = stage === "complete";
  const fillWidth = `${progress * 100}%`;

  return (
    <div
      data-demo-state={stage}
      className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-e1 sm:p-6"
    >
      <DemoScene stage={stage} />

      <div className="flex flex-col gap-2">
        <p className="text-caption font-semibold text-foreground">{t("progressLabel")}</p>
        <div
          role="progressbar"
          aria-label={t("progressLabel")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={PROGRESS_VALUE[stage]}
          data-demo-progress
          className="h-2 w-full overflow-hidden rounded-pill bg-muted"
        >
          <div
            data-demo-progress-fill
            className="h-full rounded-pill bg-primary"
            style={{ width: fillWidth }}
          />
        </div>
      </div>

      <p
        aria-live="polite"
        aria-atomic="true"
        className={cn(
          "min-h-6 text-body",
          isComplete ? "font-display text-heading text-foreground" : "text-muted-foreground",
        )}
      >
        {liveMessage}
      </p>

      {isComplete ? (
        <p data-demo-complete className="text-body text-muted-foreground">
          {t("complete.body")}
        </p>
      ) : null}

      <div className="flex min-h-11 flex-wrap items-center gap-3">
        {stage === "idle" ? (
          <>
            <Button
              type="button"
              size="lg"
              onClick={startDemo}
              className="h-11 px-5 text-[length:var(--text-body)]"
            >
              {t("start")}
            </Button>
            <p className="text-caption text-muted-foreground">{t("startHint")}</p>
          </>
        ) : null}

        {isComplete ? (
          <>
            <Button
              type="button"
              size="lg"
              onClick={startDemo}
              className="h-11 px-5 text-[length:var(--text-body)]"
            >
              {t("replay")}
            </Button>
            <a
              href="#waitlist"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 px-5 text-[length:var(--text-body)]",
              )}
            >
              {t("complete.cta")}
            </a>
          </>
        ) : null}
      </div>
    </div>
  );
}
