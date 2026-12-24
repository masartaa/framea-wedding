"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { SectionItem, SiteConfig } from "@/lib/config-schema";
import {
  createThemeVariables,
  formatEventDateFull,
  formatEventDateShort,
  getEventTargetTimestamp,
  getInitials,
  getInvitationEvents,
  isSafeExternalUrl,
  normalizeInstagramHandle,
} from "@/lib/format";
import { BackgroundDecoration } from "./BackgroundDecoration";
import { Countdown } from "./Countdown";
import { Cover } from "./Cover";
import { GallerySection } from "./GallerySection";
import { GiftSection } from "./GiftSection";
import { HeroPhotoFrame } from "./HeroPhotoFrame";
import { MusicPlayer, type MusicPlayerHandle } from "./MusicPlayer";
import { Ornament } from "./Ornament";
import { Reveal } from "./Reveal";
import { RsvpSection } from "./RsvpSection";
import { StorySection } from "./StorySection";
import {
  resolveThemeScene,
  ThemeObjectAnimation,
} from "./ThemeObjectAnimation";
import { WishesSection } from "./WishesSection";

interface InvitationShellProps {
  config: SiteConfig;
  invitationSlug?: string;
  guestName?: string;
  guestCredential?: { k?: string; to?: string };
  previewMode?: boolean;
  demoMode?: boolean;
  previewView?: "cover" | "content";
  onPreviewOpen?: () => void;
  coverResetSignal?: number;
  onCoverOpenStateChange?: (opened: boolean) => void;
}

export function InvitationShell({
  config,
  invitationSlug,
  guestName,
  guestCredential,
  previewMode = false,
  demoMode = false,
  previewView = "content",
  onPreviewOpen,
  coverResetSignal = 0,
  onCoverOpenStateChange,
}: InvitationShellProps) {
  const [isOpened, setIsOpened] = useState(false);
  const musicPlayerRef = useRef<MusicPlayerHandle | null>(null);
  const lastResetSignalRef = useRef(coverResetSignal);

  useEffect(() => {
    if (coverResetSignal !== lastResetSignalRef.current) {
      lastResetSignalRef.current = coverResetSignal;
      const frame = requestAnimationFrame(() => {
        setIsOpened(false);
        onCoverOpenStateChange?.(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [coverResetSignal, onCoverOpenStateChange]);

  useEffect(() => {
    if (previewMode) {
      return undefined;
    }

    if (!isOpened) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }

    document.body.style.overflow = "";
    return undefined;
  }, [isOpened, previewMode]);

  const handleOpen = () => {
    if (previewMode) {
      onPreviewOpen?.();
      return;
    }
    setIsOpened(true);
    onCoverOpenStateChange?.(true);
    musicPlayerRef.current?.start();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const targetTimestamp = getEventTargetTimestamp(
    config.general.eventDate,
    config.general.eventTimeStart,
    config.general.eventTimezone
  );
  const shortDate = formatEventDateShort(config.general.eventDate);
  const enabledSections = config.sections.filter((section) => section.enabled);

  const renderSection = (section: SectionItem) => {
    switch (section.id) {
      case "hero":
        return (
          <HeroSection
            key={isOpened ? "hero-opened" : "hero-closed"}
            config={config}
            shortDate={shortDate}
            targetTimestamp={targetTimestamp}
            animateEntrance={previewMode || isOpened}
            demoMode={demoMode}
          />
        );
      case "mempelai":
        return <CoupleSection key="mempelai" config={config} />;
      case "kisah":
        return (
          <StorySection
            key="kisah"
            story={config.story}
            ornaments={config.theme.ornaments}
          />
        );
      case "acara":
        return <EventSection key="acara" config={config} />;
      case "galeri":
        return (
          <GallerySection
            key="galeri"
            photoUrls={config.media.galleryPhotoUrls}
            ornaments={config.theme.ornaments}
            transition={config.theme.layout.galleryTransition ?? "fade"}
          />
        );
      case "hadiah":
        return (
          <GiftSection
            key="hadiah"
            giftConfig={config.gift}
            ornaments={config.theme.ornaments}
            previewMode={previewMode}
          />
        );
      case "rsvp":
        return (
          <RsvpSection
            key="rsvp"
            rsvpConfig={config.rsvp}
            ornaments={config.theme.ornaments}
            previewMode={previewMode}
            demoMode={demoMode}
            invitationSlug={invitationSlug}
            guestName={guestName}
            guestCredential={guestCredential}
          />
        );
      case "ucapan":
        return (
          <WishesSection
            key="ucapan"
            ornaments={config.theme.ornaments}
            previewMode={previewMode}
            demoMode={demoMode}
            invitationSlug={invitationSlug}
            guestName={guestName}
            guestCredential={guestCredential}
          />
        );
    }
  };

  const themeVars = createThemeVariables(config.theme);
  const ambientMotionClass =
    (config.theme.layout.ambientMotion ?? true) ? "ambient-motion-on" : "";

  return (
    <div
      className={`${previewMode ? "w-full" : "min-h-dvh w-full"} ${ambientMotionClass}`.trim()}
      style={{
        ...themeVars,
        backgroundColor:
          "color-mix(in srgb, var(--color-secondary) 45%, var(--color-background))",
        color: "var(--color-text)",
        fontFamily: "var(--font-body)",
      }}
    >
      {previewMode ? (
        previewView === "cover" ? (
          <Cover
            config={config}
            isOpened={false}
            onOpen={handleOpen}
            previewMode
          />
        ) : (
          <div
            className="relative mx-auto w-full max-w-lg overflow-hidden shadow-sm"
            style={{ backgroundColor: "var(--color-background)" }}
          >
            <BackgroundDecoration
              variant={config.theme.layout.backgroundPattern ?? "none"}
            />
            <div className="relative z-10">
              {enabledSections.map((section) => renderSection(section))}
              <ClosingSection config={config} />
            </div>
          </div>
        )
      ) : (
        <>
          <Cover
            config={config}
            isOpened={isOpened}
            onOpen={handleOpen}
            demoMode={demoMode}
            guestName={guestName}
          />

          <main
            className={`invitation-stage relative mx-auto min-h-dvh w-full max-w-lg overflow-hidden shadow-sm ${
              isOpened ? "invitation-stage-opened" : "invitation-stage-closed"
            }`}
            style={{ backgroundColor: "var(--color-background)" }}
          >
            <BackgroundDecoration
              variant={config.theme.layout.backgroundPattern ?? "none"}
            />
            <div className="relative z-10">
              {enabledSections.map((section) => renderSection(section))}

              <ClosingSection config={config} />
            </div>
          </main>

          <MusicPlayer
            ref={musicPlayerRef}
            musicUrl={config.media.musicUrl}
            musicPreset={config.media.musicPreset}
            isOpened={isOpened}
          />
        </>
      )}
    </div>
  );
}

interface HeroSectionProps {
  config: SiteConfig;
  shortDate: string;
  targetTimestamp: number;
  animateEntrance: boolean;
  demoMode?: boolean;
}

function HeroSection({
  config,
  shortDate,
  targetTimestamp,
  animateEntrance,
  demoMode = false,
}: HeroSectionProps) {
  const HeadingTag = !demoMode && animateEntrance ? "h1" : "h2";
  const sceneKind = resolveThemeScene(config.theme.layout.backgroundPattern);
  const isJavaneseScene = sceneKind === "javanese";
  const isIslamicScene = sceneKind === "islamic";

  return (
    <section
      id="hero"
      aria-label="Pembuka Undangan"
      className="relative overflow-hidden px-5 pt-10 pb-14 text-center"
      style={{
        backgroundImage:
          "linear-gradient(180deg, color-mix(in srgb, var(--color-secondary) 60%, transparent) 0%, transparent 100%)",
      }}
    >
      <ThemeObjectAnimation
        pattern={config.theme.layout.backgroundPattern}
        placement="hero"
      />
      {isJavaneseScene ? (
        <div
          className={`relative z-10 mb-3 flex justify-center ${
            animateEntrance ? "hero-enter-title" : "opacity-0"
          }`}
        >
          <Image
            src="/assets/themes/jawa/gunungan-melati.webp"
            alt=""
            width={640}
            height={708}
            sizes="112px"
            className="scene-gunungan-breathe h-auto w-24 sm:w-28 object-contain"
          />
        </div>
      ) : null}
      {isIslamicScene ? (
        <div
          className={`relative z-10 mb-3 flex justify-center ${
            animateEntrance ? "hero-enter-title" : "opacity-0"
          }`}
        >
          <Image
            src="/assets/themes/islami/rub-el-hizb-ornament.webp"
            alt=""
            width={480}
            height={268}
            sizes="192px"
            className="h-auto w-40 object-contain sm:w-48"
          />
        </div>
      ) : null}
      <div className={`relative z-10 ${animateEntrance ? "hero-enter-photo" : "opacity-0"}`}>
        <HeroPhotoFrame
          photoUrl={config.media.heroPhotoUrl}
          groomNickname={config.couple.groom.nickname}
          brideNickname={config.couple.bride.nickname}
          shortDate={shortDate}
          layout={config.theme.layout}
        />
      </div>

      <div className={`relative z-10 ${animateEntrance ? "hero-enter-title" : "opacity-0"}`}>
        <p
          className="mt-8 text-xs font-medium tracking-wider"
          style={{ color: "var(--color-accent)" }}
        >
          {config.general.eventTitle}
        </p>

        <HeadingTag className="font-heading mt-2 text-3xl leading-tight font-semibold sm:text-4xl">
          <span>{config.couple.groom.nickname}</span>
          <span
            className="mx-2 inline-block font-normal"
            style={{ color: "var(--color-primary)" }}
          >
            &amp;
          </span>
          <span>{config.couple.bride.nickname}</span>
        </HeadingTag>
      </div>

      <div className={`relative z-10 ${animateEntrance ? "hero-enter-meta" : "opacity-0"}`}>
        <p className="mt-2 text-sm tracking-wide opacity-80">{shortDate}</p>

        <Ornament enabled={config.theme.ornaments} className="my-5" />

        {config.general.openingText ? (
          <p className="mx-auto max-w-sm whitespace-pre-line break-words text-sm leading-relaxed opacity-85">
            {config.general.openingText}
          </p>
        ) : null}
      </div>

      <div className={`relative z-10 ${animateEntrance ? "hero-enter-countdown" : "opacity-0"}`}>
        <Countdown targetTimestamp={targetTimestamp} />
      </div>
    </section>
  );
}

interface CoupleSectionProps {
  config: SiteConfig;
}

function CoupleSection({ config }: CoupleSectionProps) {
  const coupleList = [
    {
      role: "Putra dari",
      person: config.couple.groom,
    },
    {
      role: "Putri dari",
      person: config.couple.bride,
    },
  ];

  return (
    <section
      id="mempelai"
      aria-labelledby="judul-mempelai"
      className="px-5 py-14 text-center"
      style={{
        backgroundColor:
          "color-mix(in srgb, var(--color-secondary) 38%, transparent)",
      }}
    >
      <Reveal variant="tilt-up" stagger>
        <h2
          id="judul-mempelai"
          className="font-heading text-2xl font-semibold sm:text-3xl"
        >
          Kedua Mempelai
        </h2>
        <Ornament enabled={config.theme.ornaments} className="my-4" />

        {config.couple.introText ? (
          <p className="mx-auto max-w-sm whitespace-pre-line break-words text-sm leading-relaxed opacity-85">
            {config.couple.introText}
          </p>
        ) : null}

        <div className="mt-8 space-y-8">
          {coupleList.map(({ role, person }, index) => {
            const parents = [person.fatherName, person.motherName]
              .map((value) => value.trim())
              .filter(Boolean)
              .join(" & ");
            const instagramHandle = person.showInstagram
              ? normalizeInstagramHandle(person.instagram ?? "")
              : "";

            return (
              <div key={role}>
                {index > 0 ? (
                  <div
                    aria-hidden="true"
                    className="mb-8 flex items-center justify-center gap-4"
                  >
                    <span
                      className="h-px w-12 opacity-35"
                      style={{ backgroundColor: "var(--color-primary)" }}
                    />
                    <span
                      className="font-heading text-2xl italic"
                      style={{ color: "var(--color-primary)" }}
                    >
                      &amp;
                    </span>
                    <span
                      className="h-px w-12 opacity-35"
                      style={{ backgroundColor: "var(--color-primary)" }}
                    />
                  </div>
                ) : null}

                <article className="px-2 py-2">
                  <div
                    className="relative mx-auto h-36 w-36 overflow-hidden rounded-full border-2"
                    style={{
                      backgroundColor: "var(--color-secondary)",
                      borderColor: "var(--color-primary)",
                    }}
                  >
                    {person.photoUrl.trim() ? (
                      <Image
                        src={person.photoUrl}
                        alt={person.fullName}
                        fill
                        sizes="144px"
                        className="object-cover"
                      />
                    ) : (
                      <div
                        className="font-heading flex h-full w-full items-center justify-center text-3xl font-semibold"
                        style={{ color: "var(--color-primary)" }}
                      >
                        {getInitials(person.fullName)}
                      </div>
                    )}
                  </div>

                  <h3 className="font-heading mt-4 text-2xl font-semibold">
                    {person.fullName}
                  </h3>

                  {parents ? (
                    <p className="mt-2 text-sm leading-relaxed opacity-80">
                      <span
                        className="block text-xs font-medium"
                        style={{ color: "var(--color-accent)" }}
                      >
                        {role}
                      </span>
                      <span className="mt-0.5 block">{parents}</span>
                    </p>
                  ) : null}

                  {instagramHandle ? (
                    <div className="mt-4">
                      <a
                        href={`https://instagram.com/${encodeURIComponent(instagramHandle)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Instagram ${person.fullName} @${instagramHandle}`}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-opacity hover:opacity-85 active:opacity-75"
                        style={{
                          backgroundColor: "var(--color-background)",
                          borderColor:
                            "color-mix(in srgb, var(--color-primary) 40%, transparent)",
                          color: "var(--color-text)",
                        }}
                      >
                        <svg
                          aria-hidden="true"
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                          <circle cx="12" cy="12" r="4.2" />
                          <circle
                            cx="17.5"
                            cy="6.5"
                            r="1"
                            fill="currentColor"
                            stroke="none"
                          />
                        </svg>
                        <span>@{instagramHandle}</span>
                      </a>
                    </div>
                  ) : null}
                </article>
              </div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}

interface EventSectionProps {
  config: SiteConfig;
}

function EventSection({ config }: EventSectionProps) {
  const events = getInvitationEvents(config);
  const isMultiple = events.length > 1;

  return (
    <section
      id="acara"
      aria-labelledby="judul-acara"
      className="px-5 py-14 text-center"
    >
      <Reveal variant="tilt-up" stagger>
        <p
          className="text-xs font-medium tracking-wider"
          style={{ color: "var(--color-accent)" }}
        >
          Detail Acara
        </p>
        <h2
          id="judul-acara"
          className="font-heading mt-2 text-2xl font-semibold sm:text-3xl"
        >
          {isMultiple ? "Rangkaian Acara" : (events[0]?.title ?? config.general.eventTitle)}
        </h2>
        <Ornament enabled={config.theme.ornaments} className="my-4" />

        <div className="mt-6 space-y-5 text-left">
          {events.map((eventItem) => {
            const mapsUrl = eventItem.mapsUrl.trim();
            const hasValidMapsUrl = isSafeExternalUrl(mapsUrl);
            const formattedDate = formatEventDateFull(eventItem.date);

            return (
              <article
                key={eventItem.id}
                className="rounded-2xl border px-5 py-6 sm:px-6"
                style={{
                  backgroundColor:
                    "color-mix(in srgb, var(--color-secondary) 65%, var(--color-background))",
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 45%, transparent)",
                }}
              >
                {isMultiple ? (
                  <h3
                    className="font-heading border-b pb-3 text-xl font-semibold"
                    style={{
                      color: "var(--color-accent)",
                      borderColor:
                        "color-mix(in srgb, var(--color-primary) 24%, transparent)",
                    }}
                  >
                    {eventItem.title}
                  </h3>
                ) : null}

                <dl className={isMultiple ? "mt-4 space-y-4" : "space-y-4"}>
                  <div>
                    <dt
                      className="text-xs font-semibold"
                      style={{ color: "var(--color-accent)" }}
                    >
                      Hari &amp; Tanggal
                    </dt>
                    <dd className="font-heading mt-0.5 text-lg font-semibold">
                      {formattedDate}
                    </dd>
                  </div>

                  <div
                    className="border-t pt-3.5"
                    style={{
                      borderColor:
                        "color-mix(in srgb, var(--color-primary) 18%, transparent)",
                    }}
                  >
                    <dt
                      className="text-xs font-semibold"
                      style={{ color: "var(--color-accent)" }}
                    >
                      Waktu
                    </dt>
                    <dd className="mt-0.5 text-base font-medium tabular-nums">
                      {eventItem.timeStart}–{eventItem.timeEnd}{" "}
                      {eventItem.timezone}
                    </dd>
                  </div>

                  <div
                    className="border-t pt-3.5"
                    style={{
                      borderColor:
                        "color-mix(in srgb, var(--color-primary) 18%, transparent)",
                    }}
                  >
                    <dt
                      className="text-xs font-semibold"
                      style={{ color: "var(--color-accent)" }}
                    >
                      Lokasi
                    </dt>
                    <dd className="mt-0.5">
                      <p className="font-heading text-lg font-semibold">
                        {eventItem.venueName}
                      </p>
                      <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed opacity-80">
                        {eventItem.venueAddress}
                      </p>
                    </dd>
                  </div>
                </dl>

                {hasValidMapsUrl ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-opacity duration-200 hover:opacity-90 active:opacity-80"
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
                      <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" />
                      <circle cx="12" cy="11" r="2.2" />
                    </svg>
                    <span>Buka Google Maps</span>
                  </a>
                ) : null}
              </article>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}

interface ClosingSectionProps {
  config: SiteConfig;
}

function ClosingSection({ config }: ClosingSectionProps) {
  return (
    <footer className="px-5 pt-14 pb-16 text-center">
      <Reveal stagger>
        <Ornament enabled={config.theme.ornaments} className="mb-6" />

        {config.general.closingText ? (
          <p className="mx-auto max-w-sm whitespace-pre-line break-words text-sm leading-relaxed opacity-85">
            {config.general.closingText}
          </p>
        ) : null}

        <p className="mt-6 text-xs tracking-wider opacity-75">
          Kami yang berbahagia
        </p>
        <p className="font-heading mt-2 text-2xl font-semibold">
          {config.couple.groom.nickname}{" "}
          <span style={{ color: "var(--color-primary)" }}>&amp;</span>{" "}
          {config.couple.bride.nickname}
        </p>

        <div
          className="mt-10 border-t pt-6"
          style={{
            borderColor:
              "color-mix(in srgb, var(--color-primary) 18%, transparent)",
          }}
        >
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 text-xs opacity-70 transition-opacity hover:opacity-100"
          >
            <span>Undangan digital oleh</span>
            <span
              className="font-heading font-semibold underline underline-offset-4"
              style={{ color: "var(--color-primary)" }}
            >
              Framea
            </span>
          </a>
        </div>
      </Reveal>
    </footer>
  );
}
