"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { InvitationShell } from "@/components/invitation/InvitationShell";
import type { SiteConfig } from "@/lib/config-schema";
import {
  buildWhatsAppOrderUrl,
  DEMO_INVITATION_CONFIG,
  PACKAGE_PRICING,
} from "@/lib/marketing";
import {
  TEMPLATE_BUNDLES,
  type TemplateBundleId,
} from "@/lib/theme-presets";

function isValidTemplateId(value: string | null): value is TemplateBundleId {
  if (!value) {
    return false;
  }
  return TEMPLATE_BUNDLES.some((bundle) => bundle.id === value);
}

export function DemoInvitationExperience() {
  const [templateId, setTemplateId] =
    useState<TemplateBundleId>("amplop-klasik");
  const [isCoverOpened, setIsCoverOpened] = useState(false);
  const [coverResetSignal, setCoverResetSignal] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("template");
    if (isValidTemplateId(fromQuery)) {
      const frame = requestAnimationFrame(() => {
        setTemplateId(fromQuery);
      });
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, []);

  const activeBundle =
    TEMPLATE_BUNDLES.find((item) => item.id === templateId) ??
    TEMPLATE_BUNDLES[0];

  const activeConfig = useMemo<SiteConfig>(
    () => ({
      ...DEMO_INVITATION_CONFIG,
      theme: {
        preset: activeBundle.theme.preset,
        colors: { ...activeBundle.theme.colors },
        fonts: { ...activeBundle.theme.fonts },
        layout: { ...activeBundle.theme.layout },
        ornaments: activeBundle.theme.ornaments,
      },
    }),
    [activeBundle]
  );

  const selectTemplate = (nextId: TemplateBundleId) => {
    setTemplateId(nextId);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("template", nextId);
      window.history.replaceState(null, "", url.toString());
    }
  };

  const handleReplayCover = () => {
    setCoverResetSignal((prev) => prev + 1);
  };

  const whatsappHref = buildWhatsAppOrderUrl(
    `Halo Framea, saya baru mencoba contoh undangan dengan template "${activeBundle.name}". Saya ingin memesan paket undangan promo ${PACKAGE_PRICING.promoFormatted}.`
  );

  return (
    <div className="min-h-dvh w-full">
      <div
        role="region"
        aria-label="Kontrol halaman contoh undangan"
        className="admin-monochrome sticky top-0 z-[60] border-b"
        style={{
          backgroundColor: "var(--color-background)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 20%, transparent)",
          color: "var(--color-text)",
        }}
      >
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-1.5 px-3 py-2 sm:gap-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border px-2.5 text-xs font-semibold transition-colors hover:bg-[var(--color-secondary)] active:opacity-80 sm:px-3"
              style={{
                borderColor:
                  "color-mix(in srgb, var(--color-primary) 34%, transparent)",
                color: "var(--color-text)",
              }}
            >
              ← Beranda
            </Link>
            <div className="hidden min-w-0 md:block">
              <p className="truncate text-xs font-semibold">
                {activeBundle.name}{" "}
                <span className="font-normal opacity-75">
                  · {activeBundle.category}
                </span>
              </p>
              <p className="truncate text-[11px] opacity-75">
                {activeBundle.tagline}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            {/* Compact selector on mobile & small tablets */}
            <div className="lg:hidden">
              <label htmlFor="demo-template-select" className="sr-only">
                Pilih template undangan
              </label>
              <select
                id="demo-template-select"
                value={templateId}
                onChange={(event) =>
                  selectTemplate(event.target.value as TemplateBundleId)
                }
                className="h-11 max-w-[128px] rounded-xl border px-2 py-2 text-xs leading-none font-medium sm:max-w-[190px] sm:px-3"
                style={{
                  backgroundColor: "var(--color-secondary)",
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 34%, transparent)",
                  color: "var(--color-text)",
                }}
              >
                {TEMPLATE_BUNDLES.map((bundle) => (
                  <option key={bundle.id} value={bundle.id}>
                    {bundle.name}
                  </option>
                ))}
              </select>
            </div>

            {isCoverOpened ? (
              <button
                type="button"
                onClick={handleReplayCover}
                title="Tampilkan kembali sampul untuk mencoba animasi pembuka"
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border px-2.5 text-xs font-semibold transition-colors hover:bg-[var(--color-secondary)] active:opacity-80 sm:px-3.5"
                style={{
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 34%, transparent)",
                  color: "var(--color-text)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <span className="sm:hidden">Sampul</span>
                <span className="hidden sm:inline">Ulangi Sampul</span>
              </button>
            ) : null}

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl px-3 text-xs font-semibold transition-opacity hover:opacity-90 active:opacity-80 sm:px-4"
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--color-on-primary)",
              }}
            >
              <span className="sm:hidden">Pesan</span>
              <span className="hidden sm:inline">Pesan Template Ini</span>
            </a>
          </div>
        </div>

        {/* Desktop 8-template visual strip */}
        <div
          className="hidden border-t lg:block"
          style={{
            borderColor:
              "color-mix(in srgb, var(--color-primary) 14%, transparent)",
            backgroundColor:
              "color-mix(in srgb, var(--color-secondary) 45%, var(--color-background))",
          }}
        >
          <div
            role="group"
            aria-label="Pilih katalog template undangan"
            className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-1.5 px-5 py-2"
          >
            {TEMPLATE_BUNDLES.map((bundle) => {
              const isSelected = bundle.id === activeBundle.id;
              return (
                <button
                  key={bundle.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => selectTemplate(bundle.id)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-opacity hover:opacity-90 active:opacity-80"
                  style={{
                    backgroundColor: isSelected
                      ? "var(--color-secondary)"
                      : "var(--color-background)",
                    borderColor: isSelected
                      ? "var(--color-primary)"
                      : "color-mix(in srgb, var(--color-primary) 26%, transparent)",
                    borderWidth: isSelected ? "2px" : "1px",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-4 w-4 items-center justify-center rounded-full border"
                    style={{
                      backgroundColor: bundle.theme.colors.background,
                      borderColor:
                        "color-mix(in srgb, var(--color-text) 28%, transparent)",
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: bundle.theme.colors.primary }}
                    />
                  </span>
                  <span className={isSelected ? "font-semibold" : ""}>
                    {bundle.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <InvitationShell
        config={activeConfig}
        demoMode
        coverResetSignal={coverResetSignal}
        onCoverOpenStateChange={setIsCoverOpened}
      />
    </div>
  );
}
