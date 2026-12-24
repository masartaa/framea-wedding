import Image from "next/image";
import { useId } from "react";
import type { SiteConfig } from "@/lib/config-schema";

export type BackgroundPatternVariant =
  SiteConfig["theme"]["layout"]["backgroundPattern"];

interface BackgroundDecorationProps {
  variant?: BackgroundPatternVariant;
}

function BotanicalCornerSpray({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 180"
      fill="none"
      className={className}
    >
      <path
        d="M8 8C42 22 68 50 96 92C112 116 130 142 162 166"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M34 24C22 40 20 56 26 70C42 62 50 48 52 34"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M52 44C72 34 90 32 106 38C96 54 80 62 64 62"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M72 64C54 78 46 96 48 114C66 108 80 96 86 80"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M94 90C114 82 132 82 146 90C134 104 118 110 102 108"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M116 120C102 134 98 148 102 162C118 156 128 144 132 130"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="116" cy="40" r="2.2" fill="currentColor" />
      <circle cx="46" cy="126" r="2" fill="currentColor" />
      <circle cx="156" cy="96" r="1.8" fill="currentColor" />
    </svg>
  );
}

function GununganCrestSvg({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 220"
      fill="none"
      className={className}
    >
      {/* Outer Gunungan Kayon Silhouette */}
      <path
        d="M140 10C162 46 214 92 222 154C226 184 202 206 172 212H108C78 206 54 184 58 154C66 92 118 46 140 10Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      {/* Inner Gunungan Filigree */}
      <path
        d="M140 28C158 58 198 98 204 150C207 174 188 192 164 198H116C92 192 73 174 76 150C82 98 122 58 140 28Z"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeDasharray="3 3"
      />
      {/* Tree of Life Trunk & Branches */}
      <path d="M140 48V198" stroke="currentColor" strokeWidth="1.05" />
      <path
        d="M140 94C122 86 108 92 104 106C118 110 130 104 140 94Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M140 94C158 86 172 92 176 106C162 110 150 104 140 94Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M140 132C116 122 96 130 92 148C110 152 128 146 140 132Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M140 132C164 122 184 130 188 148C170 152 152 146 140 132Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      {/* Mini Joglo Gate Base */}
      <path
        d="M118 198V174C118 164 128 158 140 158C152 158 162 164 162 174V198"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      <circle cx="140" cy="40" r="2.4" fill="currentColor" />
    </svg>
  );
}

function ArtDecoCornerSvg({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={className}
    >
      <path d="M6 114V6H114" stroke="currentColor" strokeWidth="1.3" />
      <path d="M15 92V15H92" stroke="currentColor" strokeWidth="0.95" />
      <path d="M24 68V24H68" stroke="currentColor" strokeWidth="0.8" />
      {/* Sunburst Fan Rays */}
      <path d="M6 6L46 46" stroke="currentColor" strokeWidth="0.9" />
      <path d="M6 6L62 28" stroke="currentColor" strokeWidth="0.8" />
      <path d="M6 6L28 62" stroke="currentColor" strokeWidth="0.8" />
      <path
        d="M42 36L48 42L42 48L36 42Z"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

export function BackgroundDecoration({
  variant = "none",
}: BackgroundDecorationProps) {
  const patternId = useId();

  if (variant === "none") {
    return null;
  }

  if (variant === "botanical-corners") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        <div className="absolute top-0 left-0">
          <BotanicalCornerSpray className="h-44 w-44 opacity-[0.18]" />
        </div>
        <div className="absolute top-0 right-0">
          <BotanicalCornerSpray className="h-44 w-44 -scale-x-100 opacity-[0.18]" />
        </div>
        <BotanicalCornerSpray className="absolute top-[36%] -left-8 h-40 w-40 rotate-45 opacity-[0.11]" />
        <BotanicalCornerSpray className="absolute top-[66%] -right-8 h-40 w-40 -scale-x-100 rotate-45 opacity-[0.11]" />
        <div className="absolute bottom-0 left-0">
          <BotanicalCornerSpray className="h-44 w-44 -scale-y-100 opacity-[0.18]" />
        </div>
        <div className="absolute right-0 bottom-0">
          <BotanicalCornerSpray className="h-44 w-44 -scale-x-100 -scale-y-100 opacity-[0.18]" />
        </div>
      </div>
    );
  }

  if (variant === "islamic-mihrab") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        <Image
          src="/assets/themes/islami/mihrab-frame.webp"
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, 512px"
          className="object-cover opacity-[0.42]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, color-mix(in srgb, var(--color-background) 68%, transparent) 0%, transparent 80%)",
          }}
        />
        <div
          className="absolute inset-3.5 rounded-2xl border opacity-[0.22]"
          style={{ borderColor: "currentColor" }}
        />
      </div>
    );
  }

  if (variant === "gunungan-sogan") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        {/* Subtle Batik Sogan Sekar Jagad Tiled Overlay */}
        <div
          className="absolute inset-0 opacity-[0.11]"
          style={{
            backgroundImage:
              "url('/assets/themes/jawa/batik-sogan-overlay.webp')",
            backgroundRepeat: "repeat",
            backgroundSize: "300px 300px",
          }}
        />
        {/* Soft center veil so text & cards stay crisp while edges show rich batik */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, color-mix(in srgb, var(--color-background) 62%, transparent) 0%, transparent 78%)",
          }}
        />
        <GununganCrestSvg className="absolute top-2 left-1/2 w-64 -translate-x-1/2 opacity-[0.14]" />
        <GununganCrestSvg className="absolute bottom-2 left-1/2 w-64 -translate-x-1/2 -scale-y-100 opacity-[0.14]" />
        <div
          className="absolute inset-3.5 rounded-2xl border opacity-[0.2]"
          style={{ borderColor: "currentColor" }}
        />
        <div
          className="absolute inset-5 rounded-xl border border-dashed opacity-[0.14]"
          style={{ borderColor: "currentColor" }}
        />
      </div>
    );
  }

  if (variant === "art-deco-gold") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        <ArtDecoCornerSvg className="absolute top-2.5 left-2.5 h-28 w-28 opacity-[0.26]" />
        <ArtDecoCornerSvg className="absolute top-2.5 right-2.5 h-28 w-28 -scale-x-100 opacity-[0.26]" />
        <ArtDecoCornerSvg className="absolute bottom-2.5 left-2.5 h-28 w-28 -scale-y-100 opacity-[0.26]" />
        <ArtDecoCornerSvg className="absolute right-2.5 bottom-2.5 h-28 w-28 -scale-x-100 -scale-y-100 opacity-[0.26]" />
        <div
          className="absolute top-32 bottom-32 left-4 w-px opacity-[0.16]"
          style={{ backgroundColor: "currentColor" }}
        />
        <div
          className="absolute top-32 right-4 bottom-32 w-px opacity-[0.16]"
          style={{ backgroundColor: "currentColor" }}
        />
      </div>
    );
  }

  if (variant === "paper-linen") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        <svg className="h-full w-full opacity-[0.08]">
          <defs>
            <pattern
              id={patternId}
              width="72"
              height="36"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M4 9C16 7.5 28 10.5 40 9M32 25C46 23.5 58 26.5 70 25"
                stroke="currentColor"
                strokeWidth="0.6"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="14" cy="24" r="0.7" fill="currentColor" opacity="0.65" />
              <circle cx="56" cy="11" r="0.6" fill="currentColor" opacity="0.55" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
      </div>
    );
  }

  if (variant === "editorial-frame") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        <div
          className="absolute inset-2.5 rounded-2xl border opacity-[0.22]"
          style={{ borderColor: "currentColor" }}
        />
        <div
          className="absolute inset-4 rounded-xl border opacity-[0.13]"
          style={{ borderColor: "currentColor" }}
        />
        <span
          className="absolute top-3.5 left-3.5 h-3.5 w-3.5 border-t-2 border-l-2 opacity-[0.36]"
          style={{ borderColor: "currentColor" }}
        />
        <span
          className="absolute top-3.5 right-3.5 h-3.5 w-3.5 border-t-2 border-r-2 opacity-[0.36]"
          style={{ borderColor: "currentColor" }}
        />
        <span
          className="absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b-2 border-l-2 opacity-[0.36]"
          style={{ borderColor: "currentColor" }}
        />
        <span
          className="absolute right-3.5 bottom-3.5 h-3.5 w-3.5 border-r-2 border-b-2 opacity-[0.36]"
          style={{ borderColor: "currentColor" }}
        />
      </div>
    );
  }

  if (variant === "kawung-classic") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        <svg className="h-full w-full opacity-[0.1]">
          <defs>
            <pattern
              id={patternId}
              width="56"
              height="56"
              patternUnits="userSpaceOnUse"
            >
              <ellipse
                cx="28"
                cy="14"
                rx="6.5"
                ry="12"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <ellipse
                cx="28"
                cy="42"
                rx="6.5"
                ry="12"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <ellipse
                cx="14"
                cy="28"
                rx="12"
                ry="6.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <ellipse
                cx="42"
                cy="28"
                rx="12"
                ry="6.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <path
                d="M28 24.5L31.5 28L28 31.5L24.5 28Z"
                fill="currentColor"
                opacity="0.7"
              />
              <circle cx="28" cy="14" r="1.2" fill="currentColor" />
              <circle cx="28" cy="42" r="1.2" fill="currentColor" />
              <circle cx="14" cy="28" r="1.2" fill="currentColor" />
              <circle cx="42" cy="28" r="1.2" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
      </div>
    );
  }

  if (variant === "layered-arch") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        <svg
          viewBox="0 0 400 260"
          fill="none"
          className="absolute top-0 left-1/2 w-full max-w-lg -translate-x-1/2 opacity-[0.16]"
        >
          <path
            d="M36 260V144C36 68 109 16 200 16C291 16 364 68 364 144V260"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M52 260V150C52 84 118 34 200 34C282 34 348 84 348 150V260"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeDasharray="4 4"
          />
          <path d="M200 8L204 16L200 24L196 16Z" fill="currentColor" />
        </svg>

        <div
          className="absolute top-64 bottom-64 left-5 w-px opacity-[0.11]"
          style={{ backgroundColor: "currentColor" }}
        />
        <div
          className="absolute top-64 right-5 bottom-64 w-px opacity-[0.11]"
          style={{ backgroundColor: "currentColor" }}
        />

        <svg
          viewBox="0 0 400 260"
          fill="none"
          className="absolute bottom-0 left-1/2 w-full max-w-lg -translate-x-1/2 -scale-y-100 opacity-[0.16]"
        >
          <path
            d="M36 260V144C36 68 109 16 200 16C291 16 364 68 364 144V260"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M52 260V150C52 84 118 34 200 34C282 34 348 84 348 150V260"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeDasharray="4 4"
          />
          <path d="M200 8L204 16L200 24L196 16Z" fill="currentColor" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{ color: "var(--color-primary)" }}
    >
      <svg className="h-full w-full opacity-[0.14]">
        <defs>
          <pattern
            id={patternId}
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="22" cy="20" r="1.8" fill="currentColor" />
            <circle cx="70" cy="64" r="1.4" fill="currentColor" opacity="0.8" />
            <circle
              cx="22"
              cy="20"
              r="5"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
              opacity="0.45"
            />
            <circle cx="64" cy="24" r="1.1" fill="currentColor" opacity="0.6" />
            <circle cx="16" cy="70" r="1.2" fill="currentColor" opacity="0.5" />
            <circle cx="46" cy="46" r="0.9" fill="currentColor" opacity="0.45" />
            <circle cx="82" cy="12" r="0.9" fill="currentColor" opacity="0.4" />
            <circle cx="42" cy="82" r="1" fill="currentColor" opacity="0.4" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
