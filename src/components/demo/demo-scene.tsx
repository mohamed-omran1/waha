import { cn } from "cn";
import type { DemoStage } from "@/features/demo/timeline";

const stageField: Record<DemoStage, string> = {
  idle: "bg-muted",
  planted: "bg-secondary",
  sprout: "bg-secondary",
  grown: "bg-secondary",
  complete: "bg-accent",
};

export function DemoScene({ stage }: { stage: DemoStage }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "mx-auto aspect-[4/3] max-h-80 w-full max-w-md overflow-hidden rounded-2xl border border-border",
        stageField[stage],
      )}
    >
      <svg viewBox="0 0 400 300" className="size-full" focusable="false">
        <path
          d="M0 214 Q96 186 196 210 T400 204 L400 300 L0 300 Z"
          className="fill-border"
        />
        <path
          d="M0 238 Q112 216 216 236 T400 228 L400 300 L0 300 Z"
          className="fill-card"
        />

        {stage === "idle" ? (
          <g>
            <ellipse cx="200" cy="226" rx="10" ry="6" className="fill-gold" />
            <path
              d="M193 225 Q200 221 207 225"
              fill="none"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="stroke-gold-700 dark:stroke-gold-200"
            />
          </g>
        ) : null}

        {stage === "planted" ? (
          <g data-demo-stage="planted" data-demo-animated className="motion-safe:animate-rise">
            <ellipse cx="200" cy="224" rx="27" ry="8" className="fill-border" />
            <ellipse cx="200" cy="219" rx="9" ry="5.5" className="fill-gold" />
            <path
              d="M196 222 Q200 238 204 222"
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              className="stroke-gold-700 dark:stroke-gold-200"
            />
          </g>
        ) : null}

        {stage === "sprout" ? (
          <g data-demo-stage="sprout" data-demo-animated className="motion-safe:animate-rise">
            <ellipse cx="200" cy="228" rx="24" ry="7" className="fill-border" />
            <path
              d="M200 226 Q198 202 204 178"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              className="stroke-primary"
            />
            <path d="M203 190 Q184 178 166 190 Q184 202 203 190 Z" className="fill-primary" />
            <path d="M202 182 Q220 170 238 182 Q220 194 202 182 Z" className="fill-gold" />
          </g>
        ) : null}

        {stage === "grown" ? (
          <g data-demo-stage="grown" data-demo-animated className="motion-safe:animate-rise">
            <ellipse cx="200" cy="230" rx="30" ry="8" className="fill-border" />
            <path
              d="M200 228 Q198 180 200 132"
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              className="stroke-primary"
            />
            <path d="M200 136 Q168 110 134 126 Q168 146 200 136 Z" className="fill-primary" />
            <path d="M200 136 Q232 110 266 126 Q232 146 200 136 Z" className="fill-primary" />
            <path d="M200 138 Q180 108 150 98 Q174 126 200 138 Z" className="fill-gold" />
            <path d="M200 138 Q220 108 250 98 Q226 126 200 138 Z" className="fill-gold" />
          </g>
        ) : null}

        {stage === "complete" ? (
          <g data-demo-animated className="motion-safe:animate-rise">
            <circle cx="200" cy="164" r="104" className="fill-gold opacity-35" />
            <circle cx="200" cy="164" r="70" className="fill-gold opacity-25" />
            <ellipse cx="200" cy="238" rx="38" ry="10" className="fill-border" />
            <path
              d="M200 236 Q197 180 200 124"
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              className="stroke-primary"
            />
            <path d="M200 132 Q160 98 116 112 Q158 136 200 132 Z" className="fill-primary" />
            <path d="M200 132 Q240 98 284 112 Q242 136 200 132 Z" className="fill-primary" />
            <path d="M200 134 Q170 94 128 80 Q162 112 200 134 Z" className="fill-gold" />
            <path d="M200 134 Q230 94 272 80 Q238 112 200 134 Z" className="fill-gold" />
            <path d="M200 136 Q190 94 200 60 Q210 94 200 136 Z" className="fill-gold" />
            <circle cx="188" cy="144" r="6" className="fill-gold" />
            <circle cx="212" cy="146" r="5" className="fill-gold" />
          </g>
        ) : null}
      </svg>
    </div>
  );
}
