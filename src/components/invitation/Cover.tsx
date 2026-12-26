"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import type { SiteConfig } from "@/lib/config-schema";
import {
  DEFAULT_GUEST_LABEL,
  formatEventDateShort,
  formatGuestNameTitleCase,
  getInitials,
  sanitizeGuestName,
} from "@/lib/format";
import { BackgroundDecoration } from "./BackgroundDecoration";
import { Ornament } from "./Ornament";
import {
  resolveThemeScene,
  ThemeObjectAnimation,
} from "./ThemeObjectAnimation";

interface CoverProps {
  config: SiteConfig;
  isOpened: boolean;
  onOpen: () => void;
  previewMode?: boolean;
  demoMode?: boolean;
  guestName?: string;
}

function subscribeToLocation(callback: () => void): () => void {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getGuestNameFromUrl(): string {
  const params = new URLSearchParams(window.location.search);
  return sanitizeGuestName(params.get("to"));
}

function getServerGuestName(): string {
  return DEFAULT_GUEST_LABEL;
}

function formatNumericDateBadges(isoDate: string): {
  day: string;
  month: string;
  year: string;
} {
  const parts = isoDate.split("-");
  if (parts.length !== 3) {
    return { day: "01", month: "01", year: "2027" };
  }
  return {
    day: parts[2] ?? "01",
    month: parts[1] ?? "01",
    year: parts[0] ?? "2027",
  };
}

export function Cover({
  config,
  isOpened,
  onOpen,
  previewMode = false,
  demoMode = false,
  guestName: verifiedGuestName,
}: CoverProps) {
  const urlGuestName = useSyncExternalStore(
    subscribeToLocation,
    getGuestNameFromUrl,
    getServerGuestName
  );
  const rawGuestName = previewMode
    ? "Nama Tamu (Pratinjau)"
    : demoMode
      ? urlGuestName
      : (verifiedGuestName ?? DEFAULT_GUEST_LABEL);
  const guestName = formatGuestNameTitleCase(rawGuestName);

  const layout = config.theme.layout.cover;
  const coverAnimation = config.theme.layout.coverAnimation ?? "curtain-lift";
  const backgroundPattern = config.theme.layout.backgroundPattern ?? "none";
  const isJavaneseScene = resolveThemeScene(backgroundPattern) === "javanese";
  const formattedDate = formatEventDateShort(config.general.eventDate);
  const coverPhoto =
    (config.media.coverPhotoUrl ?? "").trim() ||
    config.media.heroPhotoUrl.trim();
  const groomNick = config.couple.groom.nickname;
  const brideNick = config.couple.bride.nickname;
  const monogram = `${getInitials(groomNick)}&${getInitials(brideNick)}`;
  const isHidden = !previewMode && isOpened;
  const CoupleHeading = isHidden || demoMode ? "p" : "h1";

  const isSplitGate = !previewMode && coverAnimation === "split-gate";
  const isEnvelopeUnfold = !previewMode && coverAnimation === "envelope-unfold";
  const isBookFlip = !previewMode && coverAnimation === "book-flip";

  const demoTopOffset = demoMode ? "pt-16 lg:pt-36" : "";

  const rootPositionClass = previewMode
    ? "relative min-h-[640px] w-full"
    : isSplitGate
      ? `fixed inset-0 z-50 overflow-hidden cover-split-root ${demoTopOffset} ${
          isOpened ? "cover-split-opened" : ""
        }`
      : isEnvelopeUnfold
        ? `fixed inset-0 z-50 overflow-hidden cover-envelope-root ${demoTopOffset} ${
            isOpened ? "cover-envelope-opened" : ""
          }`
        : isBookFlip
          ? `fixed inset-0 z-50 overflow-hidden cover-book-root ${demoTopOffset} ${
              isOpened ? "cover-book-opened" : ""
            }`
          : `fixed inset-0 z-50 cover-curtain ${demoTopOffset} ${
              isOpened ? "cover-curtain-opened" : "translate-y-0 opacity-100"
            }`;

  const contentMotionClass = isSplitGate
    ? "cover-gate-content"
    : isEnvelopeUnfold
      ? "envelope-card-rise"
      : "";

  const bookLeafClass = isBookFlip ? "cover-book-leaf" : "";

  const splitGateBackdrop = isSplitGate ? (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 flex overflow-hidden"
    >
      <div
        className="cover-gate-left relative h-full w-1/2 overflow-hidden border-r"
        style={{
          backgroundColor: "var(--color-background)",
          backgroundImage:
            "linear-gradient(90deg, color-mix(in srgb, var(--color-secondary) 72%, var(--color-background)) 0%, var(--color-background) 100%)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 38%, transparent)",
        }}
      >
        <BackgroundDecoration variant={backgroundPattern} />
      </div>
      <div
        className="cover-gate-right relative h-full w-1/2 overflow-hidden border-l"
        style={{
          backgroundColor: "var(--color-background)",
          backgroundImage:
            "linear-gradient(270deg, color-mix(in srgb, var(--color-secondary) 72%, var(--color-background)) 0%, var(--color-background) 100%)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 38%, transparent)",
        }}
      >
        <BackgroundDecoration variant={backgroundPattern} />
      </div>
      <ThemeObjectAnimation pattern={backgroundPattern} placement="cover" />
    </div>
  ) : (
    <>
      <BackgroundDecoration variant={backgroundPattern} />
      <ThemeObjectAnimation pattern={backgroundPattern} placement="cover" />
    </>
  );

  const openButton = (
    <button
      type="button"
      onClick={onOpen}
      disabled={isHidden}
      className="mt-6 inline-flex min-h-11 min-w-44 items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold tracking-wide shadow-sm transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
      style={{
        backgroundColor: "var(--color-primary)",
        color: "var(--color-background)",
      }}
    >
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 6h16v12H4z" />
        <path d="M4 7l8 6 8-6" />
      </svg>
      <span>Buka Undangan</span>
    </button>
  );

  /* Layout 1: Wax Envelope (Amplop Segel Lilin) */
  if (layout === "wax-envelope") {
    return (
      <section
        aria-label="Sampul Undangan"
        aria-hidden={isHidden}
        inert={isHidden}
        className={`flex justify-center overflow-y-auto px-5 py-8 ${rootPositionClass}`}
        style={{
          backgroundColor: isSplitGate
            ? "transparent"
            : "color-mix(in srgb, var(--color-secondary) 62%, var(--color-background))",
        }}
      >
        {splitGateBackdrop}

        <div
          className={`envelope-3d-stage relative z-10 mx-auto my-auto flex w-full max-w-sm flex-col items-center ${contentMotionClass} ${bookLeafClass}`}
        >
          {/* Letter Card Sliding Inside Envelope */}
          <div
            className="relative z-10 w-[92%] rounded-t-2xl border border-b-0 px-6 pt-7 pb-9 text-center shadow-sm"
            style={{
              backgroundColor: "var(--color-background)",
              borderColor:
                "color-mix(in srgb, var(--color-primary) 42%, transparent)",
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 bottom-0 rounded-t-xl border border-b-0 border-dashed opacity-45"
              style={{ borderColor: "var(--color-primary)" }}
            />
            <p
              className="text-xs font-medium tracking-wider"
              style={{ color: "var(--color-accent)" }}
            >
              Undangan Pernikahan
            </p>

            <CoupleHeading className="font-heading mt-2.5 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
              <span>{groomNick}</span>
              <span
                className="mx-2 inline-block font-normal"
                style={{ color: "var(--color-primary)" }}
              >
                &amp;
              </span>
              <span>{brideNick}</span>
            </CoupleHeading>

            <p className="mt-2 text-xs tracking-wider opacity-80">
              {formattedDate}
            </p>
          </div>

          {/* Envelope Pocket & Triangular Flap */}
          <div
            className="relative z-20 -mt-4 w-full overflow-hidden rounded-2xl border px-6 pt-12 pb-7 text-center shadow-md"
            style={{
              backgroundColor: "var(--color-secondary)",
              borderColor:
                "color-mix(in srgb, var(--color-primary) 48%, transparent)",
            }}
          >
            {/* Top V-Flap SVG */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 110"
              preserveAspectRatio="none"
              className="envelope-flap pointer-events-none absolute top-0 right-0 left-0 h-20 w-full"
            >
              <polygon
                points="0,0 400,0 200,102"
                fill="var(--color-background)"
                fillOpacity="0.55"
              />
              <polyline
                points="0,2 200,102 400,2"
                fill="none"
                stroke="var(--color-primary)"
                strokeOpacity="0.45"
                strokeWidth="1.6"
              />
            </svg>

            {/* Embossed Wax Seal Medallion */}
            <div className="envelope-seal relative z-10 -mt-5 mb-4 flex justify-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full border-2 shadow-md"
                style={{
                  backgroundColor: "var(--color-primary)",
                  borderColor: "var(--color-background)",
                  color: "var(--color-background)",
                }}
              >
                <span
                  className="font-heading flex h-12 w-12 items-center justify-center rounded-full border text-sm font-semibold tracking-wider"
                  style={{
                    borderColor:
                      "color-mix(in srgb, var(--color-background) 55%, transparent)",
                  }}
                >
                  {monogram}
                </span>
              </div>
            </div>

            <div
              className="rounded-xl border px-4 py-3.5"
              style={{
                backgroundColor: "var(--color-background)",
                borderColor:
                  "color-mix(in srgb, var(--color-primary) 32%, transparent)",
              }}
            >
              <p className="text-xs font-medium opacity-75">Kepada Yth.</p>
              <p className="mt-1 text-base font-semibold break-words">
                {guestName}
              </p>
            </div>

            {openButton}

            <p className="mt-3.5 text-[11px] opacity-75">
              Mohon maaf apabila ada kesalahan penulisan nama atau gelar
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* Layout 2: Editorial Magazine (Asimetris Modern) */
  if (layout === "editorial-magazine") {
    const dateBadges = formatNumericDateBadges(config.general.eventDate);
    return (
      <section
        aria-label="Sampul Undangan"
        aria-hidden={isHidden}
        inert={isHidden}
        className={`flex justify-center overflow-y-auto px-5 py-8 ${rootPositionClass}`}
        style={{
          backgroundColor: isSplitGate
            ? "transparent"
            : "var(--color-background)",
        }}
      >
        {splitGateBackdrop}

        <div
          className={`relative z-10 mx-auto my-auto flex w-full max-w-sm flex-col justify-between rounded-2xl border p-6 text-left shadow-sm sm:p-7 ${contentMotionClass} ${bookLeafClass}`}
          style={{
            backgroundColor: "var(--color-background)",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 42%, transparent)",
          }}
        >
          <div className="flex items-start justify-between gap-4 border-b pb-4"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 24%, transparent)",
            }}
          >
            <div>
              <p
                className="text-xs font-medium tracking-wider"
                style={{ color: "var(--color-accent)" }}
              >
                Undangan Pernikahan
              </p>
              <p className="mt-1 text-xs opacity-75">
                {config.general.eventTitle}
              </p>
            </div>
            <div
              className="font-heading shrink-0 text-right text-sm leading-none font-semibold tabular-nums"
              style={{ color: "var(--color-primary)" }}
            >
              <span className="block text-2xl">{dateBadges.day}</span>
              <span className="mt-0.5 block text-xs opacity-80">
                {dateBadges.month}.{dateBadges.year.slice(-2)}
              </span>
            </div>
          </div>

          {coverPhoto ? (
            <div
              className="relative my-5 aspect-[4/3] w-full overflow-hidden rounded-xl border"
              style={{
                borderColor:
                  "color-mix(in srgb, var(--color-primary) 32%, transparent)",
              }}
            >
              <Image
                src={coverPhoto}
                alt={`Foto ${groomNick} dan ${brideNick}`}
                fill
                preload
                fetchPriority="high"
                sizes="(max-width: 640px) 84vw, 340px"
                className="object-cover"
              />
            </div>
          ) : (
            <div
              className="my-6 border-l-2 pl-4"
              style={{ borderColor: "var(--color-primary)" }}
            >
              <p className="text-xs leading-relaxed opacity-75">
                {formattedDate} · {config.general.venueName}
              </p>
            </div>
          )}

          <CoupleHeading className="font-heading text-4xl leading-[1.05] font-semibold tracking-tight">
            <span className="block">{groomNick}</span>
            <span
              className="my-0.5 block text-2xl font-normal italic"
              style={{ color: "var(--color-primary)" }}
            >
              &amp; {brideNick}
            </span>
          </CoupleHeading>

          <div
            className="mt-6 rounded-xl border-l-4 px-4 py-3"
            style={{
              backgroundColor: "var(--color-secondary)",
              borderColor: "var(--color-primary)",
            }}
          >
            <p className="text-[11px] font-semibold tracking-wider uppercase opacity-75">
              Kepada Yth.
            </p>
            <p className="mt-1 text-base font-semibold break-words">
              {guestName}
            </p>
          </div>

          <div className="mt-1 flex flex-col items-stretch">
            <button
              type="button"
              onClick={onOpen}
              disabled={isHidden}
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-90 active:opacity-80"
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--color-background)",
              }}
            >
              <span>Buka Undangan</span>
            </button>
            <p className="mt-3 text-[11px] opacity-75">
              Mohon maaf apabila ada kesalahan penulisan nama atau gelar
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* Layout 3: Full Bleed Photo */
  if (layout === "full-bleed") {
    return (
      <section
        aria-label="Sampul Undangan"
        aria-hidden={isHidden}
        inert={isHidden}
        className={`flex flex-col justify-end overflow-y-auto px-5 py-10 ${rootPositionClass}`}
        style={{
          backgroundColor: isSplitGate
            ? "transparent"
            : "var(--color-background)",
          backgroundImage:
            coverPhoto || isSplitGate
              ? undefined
              : "linear-gradient(180deg, var(--color-secondary) 0%, color-mix(in srgb, var(--color-primary) 22%, var(--color-background)) 48%, var(--color-background) 100%)",
        }}
      >
        {splitGateBackdrop}

        {coverPhoto ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
          >
            <Image
              src={coverPhoto}
              alt=""
              fill
              preload
              fetchPriority="high"
              sizes="100vw"
              className="object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, color-mix(in srgb, var(--color-background) 12%, transparent) 0%, color-mix(in srgb, var(--color-background) 72%, transparent) 52%, var(--color-background) 84%)",
              }}
            />
          </div>
        ) : null}

        <div
          className={`relative z-10 mx-auto mt-auto flex w-full max-w-sm flex-col items-center pt-28 text-center ${contentMotionClass} ${bookLeafClass}`}
        >
          <p
            className="text-xs font-medium tracking-wider"
            style={{ color: "var(--color-accent)" }}
          >
            Undangan Pernikahan
          </p>

          <CoupleHeading className="font-heading mt-2 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
            <span>{groomNick}</span>
            <span
              className="mx-2 inline-block font-normal"
              style={{ color: "var(--color-primary)" }}
            >
              &amp;
            </span>
            <span>{brideNick}</span>
          </CoupleHeading>

          <p className="mt-2 text-sm tracking-wide opacity-85">
            {formattedDate}
          </p>

          <Ornament enabled={config.theme.ornaments} className="my-4" />

          <div
            className="w-full rounded-2xl border px-5 py-4 shadow-sm"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--color-background) 90%, var(--color-secondary))",
              borderColor:
                "color-mix(in srgb, var(--color-primary) 45%, transparent)",
            }}
          >
            <p className="text-xs font-medium opacity-75">Kepada Yth.</p>
            <p className="mt-1.5 text-base font-medium break-words">
              {guestName}
            </p>
          </div>

          {openButton}

          <p className="mt-4 text-xs opacity-75">
            Mohon maaf apabila ada kesalahan penulisan nama atau gelar
          </p>
        </div>
      </section>
    );
  }

  /* Layout 4: Arch Photo (Kubah Foto) */
  if (layout === "arch-photo") {
    return (
      <section
        aria-label="Sampul Undangan"
        aria-hidden={isHidden}
        inert={isHidden}
        className={`flex justify-center overflow-y-auto px-5 py-10 ${rootPositionClass}`}
        style={{
          backgroundColor: isSplitGate
            ? "transparent"
            : "var(--color-background)",
          backgroundImage: isSplitGate
            ? undefined
            : "radial-gradient(circle at top, color-mix(in srgb, var(--color-secondary) 85%, transparent), transparent 70%)",
        }}
      >
        {splitGateBackdrop}

        <div
          className={`relative z-10 mx-auto my-auto flex w-full max-w-sm flex-col items-center rounded-2xl border px-6 py-8 text-center shadow-sm ${contentMotionClass} ${bookLeafClass}`}
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--color-secondary) 60%, var(--color-background))",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 45%, transparent)",
          }}
        >
          <p
            className="text-xs font-medium tracking-wider"
            style={{ color: "var(--color-accent)" }}
          >
            Undangan Pernikahan
          </p>

          <div
            className="relative mt-5 aspect-[3/4] w-40 overflow-hidden rounded-t-full rounded-b-xl border-2 shadow-sm"
            style={{
              backgroundColor: "var(--color-secondary)",
              borderColor: "var(--color-primary)",
            }}
          >
            {coverPhoto ? (
              <Image
                src={coverPhoto}
                alt={`Foto ${groomNick} dan ${brideNick}`}
                fill
                preload
                fetchPriority="high"
                sizes="160px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <span
                  className="font-heading text-3xl font-semibold"
                  style={{ color: "var(--color-primary)" }}
                >
                  {getInitials(groomNick)} &amp; {getInitials(brideNick)}
                </span>
              </div>
            )}
          </div>

          <CoupleHeading className="font-heading mt-5 text-3xl leading-tight font-semibold tracking-tight">
            <span>{groomNick}</span>
            <span
              className="mx-2 inline-block font-normal"
              style={{ color: "var(--color-primary)" }}
            >
              &amp;
            </span>
            <span>{brideNick}</span>
          </CoupleHeading>

          <p className="mt-2 text-sm tracking-wide opacity-80">
            {formattedDate}
          </p>

          <Ornament enabled={config.theme.ornaments} className="my-4" />

          <div
            className="w-full rounded-2xl border px-5 py-3.5"
            style={{
              backgroundColor: "var(--color-background)",
              borderColor:
                "color-mix(in srgb, var(--color-primary) 35%, transparent)",
            }}
          >
            <p className="text-xs font-medium opacity-75">Kepada Yth.</p>
            <p className="mt-1 text-base font-medium break-words">
              {guestName}
            </p>
          </div>

          {openButton}

          <p className="mt-4 text-xs opacity-75">
            Mohon maaf apabila ada kesalahan penulisan nama atau gelar
          </p>
        </div>
      </section>
    );
  }

  /* Layout 5, 6, 7: Center, Minimal, Framed */
  const isMinimal = layout === "minimal";
  const isFramed = layout === "framed";

  const cardClass = isFramed
    ? "relative border-2 px-7 py-10 shadow-md"
    : isMinimal
      ? "px-4 py-10"
      : "border px-6 py-10 shadow-sm";

  return (
    <section
      aria-label="Sampul Undangan"
      aria-hidden={isHidden}
      inert={isHidden}
      className={`flex justify-center overflow-y-auto px-5 py-10 ${rootPositionClass}`}
      style={{
        backgroundColor: isSplitGate
          ? "transparent"
          : "var(--color-background)",
        backgroundImage:
          isMinimal || isSplitGate
            ? "none"
            : "radial-gradient(circle at top, color-mix(in srgb, var(--color-secondary) 85%, transparent), transparent 65%)",
      }}
    >
      {splitGateBackdrop}

      <div
        className={`relative z-10 mx-auto my-auto flex w-full max-w-sm flex-col items-center rounded-2xl text-center ${cardClass} ${contentMotionClass} ${bookLeafClass}`}
        style={{
          backgroundColor: isMinimal
            ? "transparent"
            : "color-mix(in srgb, var(--color-secondary) 75%, var(--color-background))",
          borderColor: isMinimal
            ? "transparent"
            : isFramed
              ? "var(--color-primary)"
              : "color-mix(in srgb, var(--color-primary) 55%, transparent)",
        }}
      >
        {isFramed ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-[1.2rem] border"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 45%, transparent)",
            }}
          />
        ) : null}

        {isMinimal ? (
          <span
            aria-hidden="true"
            className="mb-5 h-10 w-px opacity-70"
            style={{ backgroundColor: "var(--color-primary)" }}
          />
        ) : null}

        {isJavaneseScene ? (
          <div className="scene-gunungan-breathe mb-3 flex justify-center">
            <Image
              src="/assets/themes/jawa/gunungan-melati.webp"
              alt=""
              width={640}
              height={708}
              preload
              sizes="128px"
              className="h-auto w-28 sm:w-32 object-contain drop-shadow-sm"
            />
          </div>
        ) : null}

        <p
          className="text-xs font-medium tracking-wider"
          style={{ color: "var(--color-accent)" }}
        >
          Undangan Pernikahan
        </p>

        <Ornament enabled={config.theme.ornaments} className="my-4" />

        <CoupleHeading
          className={`font-heading leading-tight font-semibold tracking-tight ${
            isMinimal ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"
          }`}
        >
          <span>{groomNick}</span>
          <span
            className="mx-2 inline-block font-normal"
            style={{ color: "var(--color-primary)" }}
          >
            &amp;
          </span>
          <span>{brideNick}</span>
        </CoupleHeading>

        <p className="mt-3 text-sm tracking-wide opacity-80">{formattedDate}</p>

        <div
          className={`mt-8 w-full px-5 py-4 ${
            isMinimal ? "border-y" : "rounded-2xl border"
          }`}
          style={{
            backgroundColor: isMinimal
              ? "transparent"
              : "var(--color-background)",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 35%, transparent)",
          }}
        >
          <p className="text-xs font-medium opacity-75">Kepada Yth.</p>
          <p className="mt-1.5 text-base font-medium break-words">
            {guestName}
          </p>
        </div>

        {openButton}

        <p className="mt-4 text-xs opacity-75">
          Mohon maaf apabila ada kesalahan penulisan nama atau gelar
        </p>
      </div>
    </section>
  );
}
