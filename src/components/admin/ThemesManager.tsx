"use client";

import Image from "next/image";
import { useState, type ChangeEvent, type FormEvent } from "react";
import type {
  CustomAssetMotion,
  SiteThemeConfig,
  ThemeColors,
} from "@/lib/config-schema";
import type { CustomThemeRecordView } from "@/lib/custom-themes";
import {
  BACKGROUND_PATTERN_OPTIONS,
  COLOR_FIELD_META,
  COVER_ANIMATION_OPTIONS,
  COVER_LAYOUT_OPTIONS,
  FONT_PAIRINGS,
  HERO_LAYOUT_OPTIONS,
  HERO_SHAPE_OPTIONS,
  TEMPLATE_BUNDLES,
  THEME_PRESETS,
} from "@/lib/theme-presets";

interface ThemesManagerProps {
  initialThemes: CustomThemeRecordView[];
}

interface ThemeDraftForm {
  editingId: number | null;
  name: string;
  slug: string;
  hasCustomSlug: boolean;
  category: string;
  tagline: string;
  isPublished: boolean;
  theme: SiteThemeConfig;
}

const MOTION_OPTIONS: ReadonlyArray<{
  value: CustomAssetMotion;
  label: string;
}> = [
  { value: "none", label: "Diam (tanpa gerak)" },
  { value: "float", label: "Melayang halus (Float)" },
  { value: "sway", label: "Mengayun lembut (Sway)" },
  { value: "pulse", label: "Berkilau lembut (Pulse)" },
];

function slugifyName(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

function createEmptyDraft(): ThemeDraftForm {
  const base = TEMPLATE_BUNDLES[0].theme;
  return {
    editingId: null,
    name: "",
    slug: "",
    hasCustomSlug: false,
    category: "Tema Kustom",
    tagline: "",
    isPublished: true,
    theme: {
      ...base,
      preset: "custom",
      colors: { ...base.colors },
      fonts: { ...base.fonts },
      layout: { ...base.layout },
      customAssets: {
        ornamentUrl: "",
        backgroundUrl: "",
        objectUrl: "",
        objectMotion: "float",
      },
    },
  };
}

export function ThemesManager({ initialThemes }: ThemesManagerProps) {
  const [themes, setThemes] = useState<CustomThemeRecordView[]>(initialThemes);
  const [draft, setDraft] = useState<ThemeDraftForm>(() => createEmptyDraft());
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<
    "ornament" | "background" | "object" | null
  >(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const inputClass =
    "mt-1 min-h-11 w-full rounded-xl border px-3 py-2 text-sm transition-colors";
  const inputStyle = {
    backgroundColor: "var(--color-background)",
    borderColor: "var(--color-primary-border)",
    color: "var(--color-text)",
  };

  const assets = draft.theme.customAssets ?? {
    ornamentUrl: "",
    backgroundUrl: "",
    objectUrl: "",
    objectMotion: "float" as CustomAssetMotion,
  };

  const updateTheme = (updater: (prev: SiteThemeConfig) => SiteThemeConfig) => {
    setDraft((prev) => ({
      ...prev,
      theme: updater(prev.theme),
    }));
  };

  const handleEdit = (item: CustomThemeRecordView) => {
    setFeedback(null);
    setDraft({
      editingId: item.id,
      name: item.name,
      slug: item.slug,
      hasCustomSlug: true,
      category: item.category,
      tagline: item.tagline,
      isPublished: item.isPublished,
      theme: {
        ...item.theme,
        colors: { ...item.theme.colors },
        fonts: { ...item.theme.fonts },
        layout: { ...item.theme.layout },
        customAssets: {
          ornamentUrl: item.theme.customAssets?.ornamentUrl ?? "",
          backgroundUrl: item.theme.customAssets?.backgroundUrl ?? "",
          objectUrl: item.theme.customAssets?.objectUrl ?? "",
          objectMotion: item.theme.customAssets?.objectMotion ?? "float",
        },
      },
    });
  };

  const handleResetForm = () => {
    setFeedback(null);
    setDraft(createEmptyDraft());
  };

  const handleAssetUpload = async (
    slot: "ornament" | "background" | "object",
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    setUploadingSlot(slot);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("kind", slot);
      formData.append("file", file);

      const res = await fetch("/api/admin/themes/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.url) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal mengunggah asset tema.",
        });
        return;
      }

      const uploadedUrl = json.url;
      updateTheme((prev) => ({
        ...prev,
        customAssets: {
          ornamentUrl: prev.customAssets?.ornamentUrl ?? "",
          backgroundUrl: prev.customAssets?.backgroundUrl ?? "",
          objectUrl: prev.customAssets?.objectUrl ?? "",
          objectMotion: prev.customAssets?.objectMotion ?? "float",
          ...(slot === "ornament" ? { ornamentUrl: uploadedUrl } : {}),
          ...(slot === "background" ? { backgroundUrl: uploadedUrl } : {}),
          ...(slot === "object" ? { objectUrl: uploadedUrl } : {}),
        },
      }));
      setFeedback({
        type: "success",
        message: "Asset berhasil diunggah. Klik Simpan Tema untuk menerapkan.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Koneksi gagal saat mengunggah asset.",
      });
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    const payload = {
      name: draft.name,
      slug: draft.slug || slugifyName(draft.name),
      category: draft.category,
      tagline: draft.tagline,
      isPublished: draft.isPublished,
      theme: draft.theme,
    };

    try {
      const isEdit = draft.editingId !== null;
      const endpoint = isEdit
        ? `/api/admin/themes/${draft.editingId}`
        : "/api/admin/themes";
      const res = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        theme?: CustomThemeRecordView;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.theme) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal menyimpan tema.",
        });
        return;
      }

      const saved = json.theme;
      setThemes((prev) =>
        isEdit
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev]
      );
      setDraft(createEmptyDraft());
      setFeedback({
        type: "success",
        message: isEdit
          ? `Tema "${saved.name}" berhasil diperbarui.`
          : `Tema "${saved.name}" berhasil ditambahkan.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Gagal menghubungi server saat menyimpan tema.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublish = async (item: CustomThemeRecordView) => {
    setBusyId(item.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/themes/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: item.name,
          slug: item.slug,
          category: item.category,
          tagline: item.tagline,
          isPublished: !item.isPublished,
          theme: item.theme,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        theme?: CustomThemeRecordView;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.theme) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal mengubah status publikasi.",
        });
        return;
      }
      const updated = json.theme;
      setThemes((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch {
      setFeedback({
        type: "error",
        message: "Koneksi gagal saat mengubah status tema.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: CustomThemeRecordView) => {
    if (
      !window.confirm(
        `Hapus tema "${item.name}"? Undangan pasangan yang sudah memakai tema ini tetap aman.`
      )
    ) {
      return;
    }

    setBusyId(item.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/themes/${item.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal menghapus tema.",
        });
        return;
      }
      setThemes((prev) => prev.filter((t) => t.id !== item.id));
      if (draft.editingId === item.id) {
        setDraft(createEmptyDraft());
      }
      setFeedback({
        type: "success",
        message: `Tema "${item.name}" telah dihapus.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Koneksi gagal saat menghapus tema.",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className="rounded-xl border px-4 py-3 text-sm font-medium"
          style={{
            backgroundColor: "var(--color-primary-surface)",
            borderColor:
              feedback.type === "error"
                ? "var(--color-accent)"
                : "var(--color-primary)",
            color:
              feedback.type === "error"
                ? "var(--color-accent)"
                : "var(--color-text)",
          }}
        >
          {feedback.message}
        </div>
      ) : null}

      {/* Form Tambah / Edit Tema */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)] sm:p-6"
        style={{
          backgroundColor: "var(--color-primary-surface)",
          borderColor: "var(--color-primary-border)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-semibold">
              {draft.editingId !== null
                ? `Edit Tema: ${draft.name}`
                : "Tambah Tema & Asset Kustom"}
            </h2>
            <p className="mt-0.5 text-xs opacity-75">
              Tema yang diterbitkan otomatis muncul di Beranda, /contoh, /pesan,
              dan panel pasangan.
            </p>
          </div>
          {draft.editingId !== null ? (
            <button
              type="button"
              onClick={handleResetForm}
              className="inline-flex min-h-11 items-center rounded-xl border px-4 text-xs font-semibold transition-colors hover:bg-[var(--color-secondary)]"
              style={{ borderColor: "var(--color-primary-border)" }}
            >
              Batal Edit
            </button>
          ) : null}
        </div>

        {/* Identitas */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="theme-name" className="block text-sm font-medium">
              Nama Tema
            </label>
            <input
              id="theme-name"
              type="text"
              required
              maxLength={80}
              placeholder="Misal: Sunda Emas Elegan"
              value={draft.name}
              onChange={(e) => {
                const name = e.target.value;
                setDraft((prev) => ({
                  ...prev,
                  name,
                  slug: prev.hasCustomSlug ? prev.slug : slugifyName(name),
                }));
              }}
              className={inputClass}
              style={inputStyle}
            />
          </div>
          <div>
            <label htmlFor="theme-slug" className="block text-sm font-medium">
              Slug Unik
            </label>
            <input
              id="theme-slug"
              type="text"
              required
              maxLength={50}
              placeholder="sunda-emas-elegan"
              value={draft.slug}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  slug: slugifyName(e.target.value),
                  hasCustomSlug: true,
                }))
              }
              className={`${inputClass} font-mono`}
              style={inputStyle}
            />
          </div>
          <div>
            <label
              htmlFor="theme-category"
              className="block text-sm font-medium"
            >
              Kategori
            </label>
            <input
              id="theme-category"
              type="text"
              required
              maxLength={60}
              placeholder="Adat Nusantara / Floral / Modern"
              value={draft.category}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, category: e.target.value }))
              }
              className={inputClass}
              style={inputStyle}
            />
          </div>
          <div>
            <label
              htmlFor="theme-tagline"
              className="block text-sm font-medium"
            >
              Deskripsi Singkat
            </label>
            <input
              id="theme-tagline"
              type="text"
              maxLength={180}
              placeholder="Ciri khas singkat tema ini"
              value={draft.tagline}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, tagline: e.target.value }))
              }
              className={inputClass}
              style={inputStyle}
            />
          </div>
        </div>

        {/* Palet Warna */}
        <div
          className="space-y-3 border-t pt-5"
          style={{ borderColor: "var(--color-primary-border)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Palet Warna Tema</h3>
            <div className="flex flex-wrap gap-1.5">
              {THEME_PRESETS.slice(0, 4).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    updateTheme((prev) => ({
                      ...prev,
                      colors: { ...preset.colors },
                    }))
                  }
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors hover:bg-[var(--color-secondary)]"
                  style={{ borderColor: "var(--color-primary-border)" }}
                >
                  <span
                    className="h-3 w-3 rounded-full border"
                    style={{
                      backgroundColor: preset.colors.primary,
                      borderColor: preset.colors.background,
                    }}
                  />
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {COLOR_FIELD_META.map((field) => (
              <label key={field.key} className="block text-xs font-medium">
                <span>{field.label}</span>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    value={draft.theme.colors[field.key]}
                    onChange={(e) =>
                      updateTheme((prev) => ({
                        ...prev,
                        colors: {
                          ...prev.colors,
                          [field.key]: e.target.value.toUpperCase(),
                        } as ThemeColors,
                      }))
                    }
                    className="h-10 w-10 cursor-pointer rounded-lg border p-0.5"
                    style={{ borderColor: "var(--color-primary-border)" }}
                  />
                  <span className="font-mono text-[11px] opacity-80">
                    {draft.theme.colors[field.key]}
                  </span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Font & Layout */}
        <div
          className="grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-2 lg:grid-cols-3"
          style={{ borderColor: "var(--color-primary-border)" }}
        >
          <div>
            <label htmlFor="theme-font" className="block text-xs font-semibold">
              Pasangan Font
            </label>
            <select
              id="theme-font"
              value={`${draft.theme.fonts.heading}|${draft.theme.fonts.body}`}
              onChange={(e) => {
                const found = FONT_PAIRINGS.find(
                  (f) => `${f.heading}|${f.body}` === e.target.value
                );
                if (found) {
                  updateTheme((prev) => ({
                    ...prev,
                    fonts: { heading: found.heading, body: found.body },
                  }));
                }
              }}
              className={inputClass}
              style={inputStyle}
            >
              {FONT_PAIRINGS.map((pair) => (
                <option
                  key={pair.id}
                  value={`${pair.heading}|${pair.body}`}
                >
                  {pair.name} ({pair.heading} + {pair.body})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="theme-cover-layout"
              className="block text-xs font-semibold"
            >
              Gaya Sampul
            </label>
            <select
              id="theme-cover-layout"
              value={draft.theme.layout.cover}
              onChange={(e) =>
                updateTheme((prev) => ({
                  ...prev,
                  layout: {
                    ...prev.layout,
                    cover: e.target.value as SiteThemeConfig["layout"]["cover"],
                  },
                }))
              }
              className={inputClass}
              style={inputStyle}
            >
              {COVER_LAYOUT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="theme-cover-anim"
              className="block text-xs font-semibold"
            >
              Animasi Buka Sampul
            </label>
            <select
              id="theme-cover-anim"
              value={draft.theme.layout.coverAnimation}
              onChange={(e) =>
                updateTheme((prev) => ({
                  ...prev,
                  layout: {
                    ...prev.layout,
                    coverAnimation: e.target
                      .value as SiteThemeConfig["layout"]["coverAnimation"],
                  },
                }))
              }
              className={inputClass}
              style={inputStyle}
            >
              {COVER_ANIMATION_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="theme-hero-layout"
              className="block text-xs font-semibold"
            >
              Tata Letak Hero
            </label>
            <select
              id="theme-hero-layout"
              value={draft.theme.layout.hero}
              onChange={(e) =>
                updateTheme((prev) => ({
                  ...prev,
                  layout: {
                    ...prev.layout,
                    hero: e.target.value as SiteThemeConfig["layout"]["hero"],
                  },
                }))
              }
              className={inputClass}
              style={inputStyle}
            >
              {HERO_LAYOUT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="theme-hero-shape"
              className="block text-xs font-semibold"
            >
              Bentuk Foto Hero
            </label>
            <select
              id="theme-hero-shape"
              value={draft.theme.layout.heroShape}
              onChange={(e) =>
                updateTheme((prev) => ({
                  ...prev,
                  layout: {
                    ...prev.layout,
                    heroShape: e.target
                      .value as SiteThemeConfig["layout"]["heroShape"],
                  },
                }))
              }
              className={inputClass}
              style={inputStyle}
            >
              {HERO_SHAPE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="theme-bg-pattern"
              className="block text-xs font-semibold"
            >
              Motif Latar Bawaan (Fallback)
            </label>
            <select
              id="theme-bg-pattern"
              value={draft.theme.layout.backgroundPattern}
              onChange={(e) =>
                updateTheme((prev) => ({
                  ...prev,
                  layout: {
                    ...prev.layout,
                    backgroundPattern: e.target
                      .value as SiteThemeConfig["layout"]["backgroundPattern"],
                  },
                }))
              }
              className={inputClass}
              style={inputStyle}
            >
              {BACKGROUND_PATTERN_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Asset Kustom (Ornamen, Latar, Objek Animasi) */}
        <div
          className="space-y-4 border-t pt-5"
          style={{ borderColor: "var(--color-primary-border)" }}
        >
          <div>
            <h3 className="text-sm font-semibold">
              Asset Kustom (PNG Transparan, WebP Animasi, atau GIF)
            </h3>
            <p className="mt-0.5 text-xs opacity-75">
              Opsional (maks. 2 MB per berkas). Jika diisi, akan menggantikan
              dekorasi bawaan pada undangan.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {(
              [
                {
                  slot: "ornament" as const,
                  title: "Ornamen Pemisah",
                  hint: "Tampil di bawah judul setiap section.",
                  url: assets.ornamentUrl,
                },
                {
                  slot: "background" as const,
                  title: "Motif / Bingkai Latar",
                  hint: "Tekstur halus atau bingkai halaman.",
                  url: assets.backgroundUrl,
                },
                {
                  slot: "object" as const,
                  title: "Objek Animasi Sudut",
                  hint: "Bunga, gunungan, atau elemen sampul/hero.",
                  url: assets.objectUrl,
                },
              ] as const
            ).map((item) => (
              <div
                key={item.slot}
                className="flex flex-col justify-between rounded-xl border p-3.5"
                style={{
                  backgroundColor: "var(--color-background)",
                  borderColor: "var(--color-primary-border)",
                }}
              >
                <div>
                  <p className="text-xs font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-[11px] opacity-75">{item.hint}</p>

                  {item.url ? (
                    <div
                      className="relative mt-3 flex h-24 items-center justify-center overflow-hidden rounded-lg border p-2"
                      style={{
                        backgroundColor: draft.theme.colors.background,
                        borderColor: "var(--color-primary-border)",
                      }}
                    >
                      <Image
                        src={item.url}
                        alt={item.title}
                        width={160}
                        height={80}
                        unoptimized
                        className="max-h-20 w-auto object-contain"
                      />
                    </div>
                  ) : null}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label
                    className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border px-3 text-xs font-semibold transition-colors hover:bg-[var(--color-secondary)]"
                    style={{
                      backgroundColor: "var(--color-primary-surface)",
                      borderColor: "var(--color-primary-border)",
                    }}
                  >
                    <span>
                      {uploadingSlot === item.slot
                        ? "Mengunggah..."
                        : item.url
                          ? "Ganti Asset"
                          : "Unggah Asset"}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/webp,image/gif"
                      disabled={uploadingSlot !== null}
                      onChange={(e) => void handleAssetUpload(item.slot, e)}
                      className="sr-only"
                    />
                  </label>

                  {item.url ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateTheme((prev) => ({
                          ...prev,
                          customAssets: {
                            ornamentUrl: prev.customAssets?.ornamentUrl ?? "",
                            backgroundUrl:
                              prev.customAssets?.backgroundUrl ?? "",
                            objectUrl: prev.customAssets?.objectUrl ?? "",
                            objectMotion:
                              prev.customAssets?.objectMotion ?? "float",
                            ...(item.slot === "ornament"
                              ? { ornamentUrl: "" }
                              : {}),
                            ...(item.slot === "background"
                              ? { backgroundUrl: "" }
                              : {}),
                            ...(item.slot === "object"
                              ? { objectUrl: "" }
                              : {}),
                          },
                        }))
                      }
                      className="inline-flex min-h-11 items-center rounded-xl border px-3 text-xs font-medium opacity-80 hover:opacity-100"
                      style={{ borderColor: "var(--color-primary-border)" }}
                    >
                      Hapus
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="theme-object-motion"
                className="block text-xs font-semibold"
              >
                Gaya Gerak Objek Animasi (CSS Ringan)
              </label>
              <select
                id="theme-object-motion"
                value={assets.objectMotion}
                onChange={(e) =>
                  updateTheme((prev) => ({
                    ...prev,
                    customAssets: {
                      ornamentUrl: prev.customAssets?.ornamentUrl ?? "",
                      backgroundUrl: prev.customAssets?.backgroundUrl ?? "",
                      objectUrl: prev.customAssets?.objectUrl ?? "",
                      objectMotion: e.target.value as CustomAssetMotion,
                    },
                  }))
                }
                className={inputClass}
                style={inputStyle}
              >
                {MOTION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-end gap-2 pb-1">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={draft.isPublished}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      isPublished: e.target.checked,
                    }))
                  }
                  className="h-4 w-4"
                />
                <span>Terbitkan langsung ke katalog publik</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={isSaving || uploadingSlot !== null}
            className="inline-flex min-h-11 items-center justify-center rounded-xl px-6 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-55"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--color-on-primary)",
            }}
          >
            {isSaving
              ? "Menyimpan..."
              : draft.editingId !== null
                ? "Simpan Perubahan Tema"
                : "Simpan Tema Baru"}
          </button>
        </div>
      </form>

      {/* Daftar Tema Kustom */}
      <section
        aria-label="Daftar tema kustom"
        className="space-y-4 rounded-2xl border p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)] sm:p-6"
        style={{
          backgroundColor: "var(--color-primary-surface)",
          borderColor: "var(--color-primary-border)",
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-semibold">
            Daftar Tema Kustom ({themes.length})
          </h2>
          <span className="text-xs opacity-75">
            + {TEMPLATE_BUNDLES.length} template bawaan Framea
          </span>
        </div>

        {themes.length === 0 ? (
          <p className="rounded-xl border border-dashed p-5 text-center text-sm opacity-75">
            Belum ada tema kustom. Gunakan formulir di atas untuk menambahkan
            tema dan asset milik Anda.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {themes.map((item) => {
              const assetCount = [
                item.theme.customAssets?.ornamentUrl,
                item.theme.customAssets?.backgroundUrl,
                item.theme.customAssets?.objectUrl,
              ].filter(Boolean).length;

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border p-4"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor: "var(--color-primary-border)",
                  }}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border text-center"
                      style={{
                        backgroundColor: item.theme.colors.background,
                        borderColor: item.theme.colors.primary,
                        color: item.theme.colors.text,
                      }}
                    >
                      <span className="font-heading text-sm font-semibold">
                        P&amp;W
                      </span>
                      <span
                        className="mt-1 h-1.5 w-6 rounded-full"
                        style={{ backgroundColor: item.theme.colors.primary }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-semibold">
                          {item.name}
                        </h3>
                        <span
                          className="rounded-md px-2 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: item.isPublished
                              ? "var(--color-primary)"
                              : "var(--color-secondary)",
                            color: item.isPublished
                              ? "var(--color-on-primary)"
                              : "var(--color-accent)",
                          }}
                        >
                          {item.isPublished ? "Terbit" : "Draft"}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] opacity-70">
                        {item.slug} · {item.category}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs opacity-80">
                        {item.tagline || "Tanpa deskripsi singkat."}
                      </p>
                      <p className="mt-1 text-[11px] opacity-70">
                        {assetCount} asset kustom · {item.theme.fonts.heading}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleEdit(item)}
                      className="inline-flex min-h-11 items-center rounded-xl border px-3.5 text-xs font-semibold transition-colors hover:bg-[var(--color-secondary)]"
                      style={{
                        backgroundColor: "var(--color-primary-surface)",
                        borderColor: "var(--color-primary-border)",
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleTogglePublish(item)}
                      className="inline-flex min-h-11 items-center rounded-xl border px-3.5 text-xs font-medium transition-colors hover:bg-[var(--color-secondary)]"
                      style={{
                        backgroundColor: "var(--color-primary-surface)",
                        borderColor: "var(--color-primary-border)",
                      }}
                    >
                      {item.isPublished ? "Jadikan Draft" : "Terbitkan"}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleDelete(item)}
                      className="ml-auto inline-flex min-h-11 items-center rounded-xl border px-3.5 text-xs font-medium opacity-80 transition-opacity hover:opacity-100"
                      style={{
                        borderColor: "var(--color-primary-border)",
                        color: "var(--color-accent)",
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
