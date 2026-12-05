"use client";

import { useState, type CSSProperties } from "react";
import { Ornament } from "@/components/invitation/Ornament";
import { THEME_PRESETS, type ThemePresetKey } from "@/lib/theme-presets";

type PreviewCoverVariant = "envelope" | "arch" | "editorial";

const COVER_VARIANTS: ReadonlyArray<{
  id: PreviewCoverVariant;
  label: string;
}> = [
  { id: "envelope", label: "Amplop" },
  { id: "arch", label: "Kubah" },
  { id: "editorial", label: "Editorial" },
];

export function LandingShowcase() {
  const [presetId, setPresetId] = useState<ThemePresetKey>("putih-emas");
  const [coverVariant, setCoverVariant] =
    useState<PreviewCoverVariant>("envelope");
  const [isOpened, setIsOpened] = useState(false);

  const activePreset =
    THEME_PRESETS.find((item) => item.id === presetId) ?? THEME_PRESETS[0];
  const { colors } = activePreset;

  const stageVars = {
    "--color-primary": colors.primary,
    "--color-secondary": colors.secondary,
    "--color-background": colors.background,
    "--color-text": colors.text,
    "--color-accent": colors.accent,
  } as CSSProperties;

  return (
    <div className="flex w-full flex-col items-center">
      <div
        className="w-full max-w-[360px] rounded-2xl border p-4 shadow-[0_1px_2px_rgba(28,25,23,0.04)] sm:p-5"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor: "var(--color-primary-border)",
        }}
      >
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <span className="text-xs font-medium opacity-80">
            Pratinjau Interaktif
          </span>
          <span
            className="rounded-md border px-2 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: "var(--color-primary-surface)",
              borderColor:
                "color-mix(in srgb, var(--color-primary) 28%, transparent)",
              color: "var(--color-accent)",
            }}
          >
            {activePreset.name}
          </span>
        </div>

        {/* Contrasting Stationery Card Stage */}
        <div
          style={stageVars}
          className="overflow-hidden rounded-2xl border shadow-[0_12px_32px_rgba(28,25,23,0.10)]"
        >
          <div
            className="flex min-h-[390px] flex-col justify-between p-5 text-center transition-colors duration-200"
            style={{
              backgroundColor: "var(--color-background)",
              color: "var(--color-text)",
            }}
          >
            {isOpened ? (
              <div className="my-auto flex flex-col items-center">
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-t-full rounded-b-xl border"
                  style={{
                    backgroundColor: "var(--color-secondary)",
                    borderColor: "var(--color-primary)",
                  }}
                >
                  <span
                    className="font-heading text-xl font-semibold"
                    style={{ color: "var(--color-primary)" }}
                  >
                    P &amp; W
                  </span>
                </div>

                <p
                  className="mt-4 text-xs font-medium"
                  style={{ color: "var(--color-accent)" }}
                >
                  Resepsi Pernikahan
                </p>

                <p className="font-heading mt-1 text-2xl leading-tight font-semibold">
                  Mempelai Pria{" "}
                  <span style={{ color: "var(--color-primary)" }}>&amp;</span>{" "}
                  Mempelai Wanita
                </p>

                <Ornament enabled className="my-3.5" />

                <div
                  className="w-full rounded-xl border px-4 py-3 text-left"
                  style={{
                    backgroundColor: "var(--color-secondary)",
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 32%, transparent)",
                  }}
                >
                  <p
                    className="text-[11px] font-semibold"
                    style={{ color: "var(--color-accent)" }}
                  >
                    Jadwal &amp; Lokasi Acara
                  </p>
                  <p className="mt-1 text-xs font-semibold">
                    Hari, Tanggal Acara · 11.00 WIB
                  </p>
                  <p className="mt-0.5 text-[11px] opacity-80">
                    Nama Gedung / Lokasi · Tautan Google Maps
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpened(false)}
                  className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl border px-5 text-xs font-semibold transition-opacity hover:opacity-85 active:opacity-75"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor: "var(--color-primary)",
                    color: "var(--color-text)",
                  }}
                >
                  Kembali ke Sampul
                </button>
              </div>
            ) : coverVariant === "editorial" ? (
              <div className="my-auto flex flex-col justify-between text-left">
                <div
                  className="flex items-start justify-between border-b pb-3"
                  style={{
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 26%, transparent)",
                  }}
                >
                  <div>
                    <p
                      className="text-xs font-semibold"
                      style={{ color: "var(--color-accent)" }}
                    >
                      Undangan Pernikahan
                    </p>
                    <p className="mt-0.5 text-[11px] opacity-75">
                      Edisi Kartu Cetak Digital
                    </p>
                  </div>
                  <div
                    className="font-heading text-right text-sm leading-none font-semibold tabular-nums"
                    style={{ color: "var(--color-primary)" }}
                  >
                    <span className="block text-xl">17</span>
                    <span className="mt-0.5 block text-[11px] opacity-80">
                      01.27
                    </span>
                  </div>
                </div>

                <div className="my-5">
                  <p className="font-heading text-3xl leading-[1.08] font-semibold tracking-tight">
                    <span className="block">Mempelai Pria</span>
                    <span
                      className="my-0.5 block text-xl font-normal italic"
                      style={{ color: "var(--color-primary)" }}
                    >
                      &amp; Mempelai Wanita
                    </span>
                  </p>
                </div>

                <div
                  className="border-y py-3"
                  style={{
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 26%, transparent)",
                  }}
                >
                  <p className="text-[11px] opacity-75">Kepada Yth.</p>
                  <p className="mt-0.5 text-sm font-semibold">
                    Nama Tamu (Pratinjau)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpened(true)}
                  className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl px-5 text-xs font-semibold transition-opacity hover:opacity-90 active:opacity-80"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    color: "var(--color-background)",
                  }}
                >
                  Buka Undangan
                </button>
              </div>
            ) : coverVariant === "envelope" ? (
              <div className="my-auto flex flex-col items-center">
                <div
                  className="w-[92%] rounded-t-xl border border-b-0 px-4 pt-5 pb-6"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 40%, transparent)",
                  }}
                >
                  <p
                    className="text-[11px] font-semibold"
                    style={{ color: "var(--color-accent)" }}
                  >
                    Undangan Pernikahan
                  </p>
                  <p className="font-heading mt-1.5 text-xl leading-tight font-semibold">
                    Mempelai Pria{" "}
                    <span style={{ color: "var(--color-primary)" }}>&amp;</span>{" "}
                    Mempelai Wanita
                  </p>
                </div>

                <div
                  className="relative -mt-3 w-full rounded-2xl border px-4 pt-7 pb-5"
                  style={{
                    backgroundColor: "var(--color-secondary)",
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 45%, transparent)",
                  }}
                >
                  <div className="-mt-11 mb-3 flex justify-center">
                    <span
                      className="font-heading flex h-12 w-12 items-center justify-center rounded-full border-2 text-xs font-semibold"
                      style={{
                        backgroundColor: "var(--color-primary)",
                        borderColor: "var(--color-background)",
                        color: "var(--color-background)",
                      }}
                    >
                      P&amp;W
                    </span>
                  </div>

                  <div
                    className="rounded-xl border px-3 py-2.5"
                    style={{
                      backgroundColor: "var(--color-background)",
                      borderColor:
                        "color-mix(in srgb, var(--color-primary) 30%, transparent)",
                    }}
                  >
                    <p className="text-[11px] opacity-75">Kepada Yth.</p>
                    <p className="mt-0.5 text-xs font-semibold">
                      Nama Tamu (Pratinjau)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsOpened(true)}
                    className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full px-6 text-xs font-semibold transition-opacity hover:opacity-90 active:opacity-80"
                    style={{
                      backgroundColor: "var(--color-primary)",
                      color: "var(--color-background)",
                    }}
                  >
                    Buka Undangan
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="my-auto flex flex-col items-center rounded-2xl border px-4 py-5"
                style={{
                  backgroundColor:
                    "color-mix(in srgb, var(--color-secondary) 70%, var(--color-background))",
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 40%, transparent)",
                }}
              >
                <p
                  className="text-xs font-medium"
                  style={{ color: "var(--color-accent)" }}
                >
                  Undangan Pernikahan
                </p>

                <div
                  className="mt-3 flex aspect-[3/4] w-24 items-center justify-center rounded-t-full rounded-b-lg border-2"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor: "var(--color-primary)",
                  }}
                >
                  <span
                    className="font-heading text-lg font-semibold"
                    style={{ color: "var(--color-primary)" }}
                  >
                    P &amp; W
                  </span>
                </div>

                <p className="font-heading mt-3 text-xl leading-tight font-semibold">
                  Mempelai Pria{" "}
                  <span style={{ color: "var(--color-primary)" }}>&amp;</span>{" "}
                  Mempelai Wanita
                </p>

                <div
                  className="mt-3.5 w-full rounded-xl border px-3 py-2.5"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 30%, transparent)",
                  }}
                >
                  <p className="text-[11px] opacity-75">Kepada Yth.</p>
                  <p className="mt-0.5 text-xs font-semibold">
                    Nama Tamu (Pratinjau)
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpened(true)}
                  className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full px-6 text-xs font-semibold transition-opacity hover:opacity-90 active:opacity-80"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    color: "var(--color-background)",
                  }}
                >
                  Buka Undangan
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="mt-4 space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-medium opacity-75">
              Pilih palet warna undangan
            </p>
            <div
              role="group"
              aria-label="Pilih palet warna pratinjau"
              className="flex flex-wrap items-center gap-1.5"
            >
              {THEME_PRESETS.map((preset) => {
                const isSelected = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={`Tema ${preset.name}`}
                    aria-pressed={isSelected}
                    title={preset.name}
                    onClick={() => setPresetId(preset.id)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors hover:bg-[var(--color-primary-surface)] active:opacity-80"
                    style={{
                      backgroundColor: isSelected
                        ? "var(--color-primary-surface)"
                        : "var(--color-background)",
                      borderColor: isSelected
                        ? "var(--color-primary)"
                        : "color-mix(in srgb, var(--color-primary) 24%, transparent)",
                      borderWidth: isSelected ? "2px" : "1px",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-5 w-5 items-center justify-center rounded-full border"
                      style={{
                        backgroundColor: preset.colors.background,
                        borderColor: "rgba(255,255,255,0.28)",
                      }}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: preset.colors.primary }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-medium opacity-75">
              Pilih gaya sampul
            </p>
            <div
              role="group"
              aria-label="Pilih gaya sampul pratinjau"
              className="grid grid-cols-3 gap-1.5"
            >
              {COVER_VARIANTS.map((variant) => {
                const isSelected = coverVariant === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setCoverVariant(variant.id);
                      setIsOpened(false);
                    }}
                    className="min-h-11 rounded-xl border px-2 text-xs font-semibold transition-opacity hover:opacity-90 active:opacity-80"
                    style={{
                      backgroundColor: isSelected
                        ? "var(--color-primary)"
                        : "var(--color-background)",
                      borderColor: isSelected
                        ? "var(--color-primary)"
                        : "color-mix(in srgb, var(--color-primary) 26%, transparent)",
                      color: isSelected
                        ? "var(--color-on-primary)"
                        : "var(--color-text)",
                    }}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
