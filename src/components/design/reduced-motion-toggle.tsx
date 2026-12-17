"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Label } from "@/components/ui/label";

const REDUCED_MOTION_ATTRIBUTE = "data-reduced-motion";
const TOGGLE_ID = "reduced-motion-toggle";

/**
 * Preview toggle for reduced motion. Sets data-reduced-motion on <html>, which
 * the stylesheet treats the same as prefers-reduced-motion: reduce.
 */
export function ReducedMotionToggle() {
  const t = useTranslations("design.motion");
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (reduced) {
      root.setAttribute(REDUCED_MOTION_ATTRIBUTE, "true");
    } else {
      root.removeAttribute(REDUCED_MOTION_ATTRIBUTE);
    }
    return () => root.removeAttribute(REDUCED_MOTION_ATTRIBUTE);
  }, [reduced]);

  return (
    <div className="flex items-center gap-3">
      <input
        id={TOGGLE_ID}
        type="checkbox"
        className="size-4 accent-primary"
        checked={reduced}
        onChange={(event) => setReduced(event.target.checked)}
      />
      <Label htmlFor={TOGGLE_ID}>{t("toggle")}</Label>
    </div>
  );
}
