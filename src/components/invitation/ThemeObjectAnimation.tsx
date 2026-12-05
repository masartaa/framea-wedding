import Image from "next/image";
import type { BackgroundPatternOption } from "@/lib/theme-presets";

interface ThemeObjectAnimationProps {
  pattern?: BackgroundPatternOption;
  placement: "cover" | "hero";
}

type ThemeSceneKind =
  | "javanese"
  | "islamic"
  | "floral"
  | "night-gold"
  | "olive"
  | "editorial"
  | "none";

export function resolveThemeScene(
  pattern?: BackgroundPatternOption
): ThemeSceneKind {
  switch (pattern) {
    case "gunungan-sogan":
      return "javanese";
    case "islamic-mihrab":
      return "islamic";
    case "botanical-corners":
    case "layered-arch":
      return "floral";
    case "art-deco-gold":
    case "celestial-dots":
      return "night-gold";
    case "paper-linen":
      return "olive";
    case "editorial-frame":
      return "editorial";
    default:
      return "none";
  }
}

export function ThemeObjectAnimation({
  pattern,
  placement,
}: ThemeObjectAnimationProps) {
  const scene = resolveThemeScene(pattern);
  if (scene === "none") {
    return null;
  }

  const isCover = placement === "cover";

  if (scene === "islamic") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      >
        {/* Hanging Left & Right Islamic Fanoos Lanterns */}
        <Image
          src="/assets/themes/islami/fanoos-lantern.png"
          alt=""
          width={256}
          height={256}
          sizes="112px"
          className={`scene-wayang-left absolute -top-2 left-1 h-auto object-contain ${
            isCover
              ? "w-20 opacity-90 sm:w-24"
              : "w-16 opacity-80 sm:w-20"
          }`}
        />
        <Image
          src="/assets/themes/islami/fanoos-lantern.png"
          alt=""
          width={256}
          height={256}
          sizes="112px"
          className={`scene-wayang-right absolute -top-2 right-1 h-auto -scale-x-100 object-contain ${
            isCover
              ? "w-20 opacity-90 sm:w-24"
              : "w-16 opacity-80 sm:w-20"
          }`}
        />

        {/* Centered Rub el Hizb Arabesque Crest */}
        <div
          className={`absolute right-0 bottom-3 left-0 flex justify-center ${
            isCover ? "opacity-85" : "opacity-65"
          }`}
        >
          <Image
            src="/assets/themes/islami/rub-el-hizb-ornament.png"
            alt=""
            width={480}
            height={268}
            sizes="220px"
            className="h-auto w-44 object-contain sm:w-52"
          />
        </div>
      </div>
    );
  }

  if (scene === "javanese") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        {/* Left & Right Wayang Ukiran Flourishes */}
        <svg
          viewBox="0 0 90 140"
          fill="none"
          className="scene-wayang-left absolute top-1/3 -left-2 w-16 opacity-[0.22]"
        >
          <path
            d="M10 128C22 96 48 82 64 58C72 46 68 24 52 16C44 30 34 42 20 50"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M16 96C34 90 48 76 54 60"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <circle cx="52" cy="18" r="2.6" fill="currentColor" />
          <circle cx="64" cy="58" r="2" fill="currentColor" />
        </svg>
        <svg
          viewBox="0 0 90 140"
          fill="none"
          className="scene-wayang-right absolute top-1/3 -right-2 w-16 -scale-x-100 opacity-[0.22]"
        >
          <path
            d="M10 128C22 96 48 82 64 58C72 46 68 24 52 16C44 30 34 42 20 50"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M16 96C34 90 48 76 54 60"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <circle cx="52" cy="18" r="2.6" fill="currentColor" />
          <circle cx="64" cy="58" r="2" fill="currentColor" />
        </svg>

        {/* Grounded Pendopo Joglo Architectural Backdrop */}
        <div
          className={`absolute right-0 bottom-0 left-0 flex justify-center ${
            isCover ? "opacity-[0.26]" : "opacity-[0.18]"
          }`}
        >
          <Image
            src="/assets/themes/jawa/pendopo-joglo.webp"
            alt=""
            width={960}
            height={670}
            sizes="(max-width: 640px) 100vw, 512px"
            className="h-auto w-[92%] max-w-[460px] object-contain"
          />
        </div>
      </div>
    );
  }

  if (scene === "floral") {
    const petals = [
      { left: "12%", cls: "scene-petal-1" },
      { left: "32%", cls: "scene-petal-2" },
      { left: "58%", cls: "scene-petal-3" },
      { left: "78%", cls: "scene-petal-4" },
      { left: "88%", cls: "scene-petal-5" },
    ];

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        {/* Top-Left & Top-Right Blooming Flowers */}
        <svg
          viewBox="0 0 110 110"
          fill="none"
          className="scene-flower-bloom absolute -top-2 -left-2 h-24 w-24 opacity-[0.24]"
        >
          <path
            d="M12 14C34 26 52 44 68 72"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <g transform="translate(36 36)">
            <ellipse cx="0" cy="-12" rx="6" ry="11" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
            <ellipse cx="11" cy="-4" rx="6" ry="11" transform="rotate(72 11 -4)" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
            <ellipse cx="7" cy="10" rx="6" ry="11" transform="rotate(144 7 10)" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
            <ellipse cx="-7" cy="10" rx="6" ry="11" transform="rotate(216 -7 10)" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
            <ellipse cx="-11" cy="-4" rx="6" ry="11" transform="rotate(288 -11 -4)" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
            <circle cx="0" cy="0" r="3.2" fill="currentColor" />
          </g>
        </svg>

        <svg
          viewBox="0 0 110 110"
          fill="none"
          className="scene-flower-bloom-alt absolute -top-2 -right-2 h-24 w-24 -scale-x-100 opacity-[0.24]"
        >
          <path
            d="M12 14C34 26 52 44 68 72"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <g transform="translate(36 36)">
            <ellipse cx="0" cy="-12" rx="6" ry="11" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
            <ellipse cx="11" cy="-4" rx="6" ry="11" transform="rotate(72 11 -4)" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
            <ellipse cx="7" cy="10" rx="6" ry="11" transform="rotate(144 7 10)" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
            <ellipse cx="-7" cy="10" rx="6" ry="11" transform="rotate(216 -7 10)" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
            <ellipse cx="-11" cy="-4" rx="6" ry="11" transform="rotate(288 -11 -4)" stroke="currentColor" strokeWidth="1.1" fill="currentColor" fillOpacity="0.14" />
            <circle cx="0" cy="0" r="3.2" fill="currentColor" />
          </g>
        </svg>

        {/* Gently Drifting 3D Petals */}
        {petals.map((petal) => (
          <svg
            key={petal.cls}
            viewBox="0 0 24 24"
            fill="currentColor"
            className={`${petal.cls} absolute -top-6 h-4 w-4 opacity-0`}
            style={{ left: petal.left }}
          >
            <path d="M12 2C16.5 6 18 11.5 14.5 17C12.8 19.6 10.6 21 9 21C7.6 18 7.5 12.5 9.5 7.5C10.3 5.4 11.1 3.6 12 2Z" />
          </svg>
        ))}
      </div>
    );
  }

  if (scene === "night-gold") {
    const sparkles = [
      { left: "16%", top: "24%", cls: "scene-sparkle-1" },
      { left: "82%", top: "20%", cls: "scene-sparkle-2" },
      { left: "26%", top: "68%", cls: "scene-sparkle-3" },
      { left: "76%", top: "72%", cls: "scene-sparkle-4" },
      { left: "50%", top: "14%", cls: "scene-sparkle-5" },
    ];

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        {/* Top Art Deco Sunburst Fan */}
        <svg
          viewBox="0 0 240 80"
          fill="none"
          className="scene-gunungan-float absolute top-1 left-1/2 w-52 -translate-x-1/2 opacity-[0.24]"
        >
          <path d="M120 72L120 8" stroke="currentColor" strokeWidth="1.1" />
          <path d="M120 72L86 16" stroke="currentColor" strokeWidth="0.95" />
          <path d="M120 72L154 16" stroke="currentColor" strokeWidth="0.95" />
          <path d="M120 72L54 34" stroke="currentColor" strokeWidth="0.85" />
          <path d="M120 72L186 34" stroke="currentColor" strokeWidth="0.85" />
          <path
            d="M72 72A48 48 0 0 1 168 72"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M92 72A28 28 0 0 1 148 72"
            stroke="currentColor"
            strokeWidth="0.85"
            strokeDasharray="3 3"
          />
        </svg>

        {/* Rising Golden Starlight Motes */}
        {sparkles.map((sparkle) => (
          <svg
            key={sparkle.cls}
            viewBox="0 0 24 24"
            fill="currentColor"
            className={`${sparkle.cls} absolute h-3.5 w-3.5 opacity-0`}
            style={{ left: sparkle.left, top: sparkle.top }}
          >
            <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10L12 2Z" />
          </svg>
        ))}
      </div>
    );
  }

  if (scene === "olive") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
        style={{ color: "var(--color-primary)" }}
      >
        <svg
          viewBox="0 0 120 120"
          fill="none"
          className="scene-wayang-left absolute top-4 left-2 h-24 w-24 opacity-[0.2]"
        >
          <path
            d="M14 104C22 66 48 36 96 18"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <ellipse cx="42" cy="56" rx="5" ry="12" transform="rotate(-35 42 56)" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="64" cy="38" rx="5" ry="12" transform="rotate(-55 64 38)" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="32" cy="78" rx="5" ry="11" transform="rotate(-20 32 78)" stroke="currentColor" strokeWidth="1" />
        </svg>
        <svg
          viewBox="0 0 120 120"
          fill="none"
          className="scene-wayang-right absolute right-2 bottom-4 h-24 w-24 rotate-180 opacity-[0.2]"
        >
          <path
            d="M14 104C22 66 48 36 96 18"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <ellipse cx="42" cy="56" rx="5" ry="12" transform="rotate(-35 42 56)" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="64" cy="38" rx="5" ry="12" transform="rotate(-55 64 38)" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="32" cy="78" rx="5" ry="11" transform="rotate(-20 32 78)" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  /* Editorial geometric accents */
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      style={{ color: "var(--color-primary)" }}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="scene-geo-spin absolute top-6 right-6 h-6 w-6 opacity-[0.26]"
      >
        <rect
          x="7"
          y="7"
          width="18"
          height="18"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle cx="16" cy="16" r="2.2" fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="scene-geo-spin absolute bottom-6 left-6 h-6 w-6 opacity-[0.26]"
      >
        <rect
          x="7"
          y="7"
          width="18"
          height="18"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle cx="16" cy="16" r="2.2" fill="currentColor" />
      </svg>
    </div>
  );
}
