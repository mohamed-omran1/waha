import type { CSSProperties } from "react";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import arMessages from "../../../../../messages/ar.json";
import enMessages from "../../../../../messages/en.json";

type OgFont = {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 500 | 700;
  style: "normal";
};

// next/og's text layout does not reorder Arabic words right-to-left. Shaping
// inside each word is handled by the font, so Arabic copy is laid out as
// right-to-left wrapping word items; English stays a plain text block.
function OgText({
  text,
  isArabic,
  gapPx,
  style,
}: {
  text: string;
  isArabic: boolean;
  gapPx: number;
  style: CSSProperties;
}) {
  if (!isArabic) {
    return <div style={style}>{text}</div>;
  }

  return (
    <div
      style={{
        ...style,
        display: "flex",
        flexWrap: "wrap",
        flexDirection: "row-reverse",
        gap: `${gapPx}px`,
      }}
    >
      {text
        .trim()
        .split(/\s+/)
        .map((word, index) => (
          <div key={`${index}-${word}`} style={{ display: "flex" }}>
            {word}
          </div>
        ))}
    </div>
  );
}

let cachedFonts: Promise<OgFont[]> | null = null;

async function loadFont(filename: string): Promise<ArrayBuffer> {
  const file = await readFile(path.join(process.cwd(), "public", "fonts", "og", filename));
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
}

function loadOgFonts(): Promise<OgFont[]> {
  if (!cachedFonts) {
    cachedFonts = Promise.all([
      loadFont("fraunces-latin-700.ttf").then((data) => ({
        name: "Fraunces",
        data,
        weight: 700 as const,
        style: "normal" as const,
      })),
      loadFont("manrope-latin-500.ttf").then((data) => ({
        name: "Manrope",
        data,
        weight: 500 as const,
        style: "normal" as const,
      })),
      loadFont("noto-naskh-arabic-700.ttf").then((data) => ({
        name: "Noto Naskh Arabic",
        data,
        weight: 700 as const,
        style: "normal" as const,
      })),
      loadFont("noto-sans-arabic-400.ttf").then((data) => ({
        name: "Noto Sans Arabic",
        data,
        weight: 400 as const,
        style: "normal" as const,
      })),
    ]);
  }

  return cachedFonts;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ locale: string }> },
): Promise<Response> {
  const { locale } = await context.params;

  if (locale !== "en" && locale !== "ar") {
    return new Response(null, { status: 404 });
  }

  const isArabic = locale === "ar";
  const messages = isArabic ? arMessages : enMessages;
  const fonts = await loadOgFonts();
  const canvasColor = "rgb(4 16 14)";
  const inkColor = "rgb(251 248 242)";
  const goldColor = "rgb(224 188 99)";
  const softInk = "rgb(203 226 220)";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: canvasColor,
          color: inkColor,
          direction: isArabic ? "rtl" : "ltr",
          textAlign: isArabic ? "right" : "left",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: isArabic ? "row-reverse" : "row",
            alignItems: "center",
            gap: "18px",
          }}
        >
          <div
            style={{
              width: "18px",
              height: "18px",
              borderRadius: "999px",
              background: goldColor,
            }}
          />
          <OgText
            text={messages.landing.hero.eyebrow}
            isArabic={isArabic}
            gapPx={8}
            style={{
              fontSize: "30px",
              fontFamily: isArabic ? "Noto Sans Arabic" : "Manrope",
              fontWeight: isArabic ? 400 : 500,
              color: goldColor,
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: isArabic ? "flex-end" : "flex-start",
            gap: "22px",
          }}
        >
          <OgText
            text={messages.landing.brand}
            isArabic={isArabic}
            gapPx={35}
            style={{
              fontFamily: isArabic ? "Noto Naskh Arabic" : "Fraunces",
              fontWeight: 700,
              fontSize: "136px",
              lineHeight: 1.05,
            }}
          />
          <OgText
            text={messages.landing.hero.tagline}
            isArabic={isArabic}
            gapPx={11}
            style={{
              fontFamily: isArabic ? "Noto Sans Arabic" : "Manrope",
              fontWeight: isArabic ? 400 : 500,
              fontSize: "44px",
              lineHeight: 1.35,
              maxWidth: "1000px",
              color: softInk,
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: isArabic ? "row-reverse" : "row",
            justifyContent: "space-between",
            fontSize: "26px",
            fontFamily: isArabic ? "Noto Sans Arabic" : "Manrope",
            fontWeight: isArabic ? 400 : 500,
            color: goldColor,
          }}
        >
          <OgText text={messages.landing.meta.title} isArabic={isArabic} gapPx={7} style={{}} />
          <OgText text={messages.landing.hero.note} isArabic={isArabic} gapPx={7} style={{}} />
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts,
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    },
  );
}
