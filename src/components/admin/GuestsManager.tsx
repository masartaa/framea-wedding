"use client";

import { useEffect, useMemo, useState } from "react";
import { getInvitationEvents, type SiteConfig } from "@/lib/config-schema";
import { downloadCsvFile } from "@/lib/format";
import {
  buildPersonalInvitationUrl,
  createDefaultWhatsAppTemplate,
  formatGuestEventLabel,
  parseGuestNamesInput,
  renderWhatsAppMessage,
  scopeConfigForGuestEvents,
} from "@/lib/guest-utils";
import { SITE_ORIGIN } from "@/lib/marketing";

interface GuestItem {
  id: number;
  name: string;
  slug: string;
  code: string;
  allowedEventIds: string[] | null;
  sentAt: string | null;
  createdAt: string;
}

type GuestStatusFilter = "all" | "unsent" | "sent";

interface GuestsGetResponse {
  guests?: GuestItem[];
  error?: string;
}

interface GuestsPostResponse {
  ok?: boolean;
  added?: GuestItem[];
  addedCount?: number;
  skippedCount?: number;
  error?: string;
}

interface GuestsManagerProps {
  invitationSlug: string;
  config: SiteConfig;
  guestAccess: SiteConfig["guestAccess"];
  onChangeGuestAccess: (next: SiteConfig["guestAccess"]) => void;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Clipboard API fails on insecure origins; fall back to execCommand.
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function GuestsManager({
  invitationSlug,
  config,
  guestAccess,
  onChangeGuestAccess,
}: GuestsManagerProps) {
  const requireRegisteredGuest = guestAccess?.requireRegisteredGuest ?? true;
  const savedWaTemplate = guestAccess?.waTemplate ?? "";
  const waTemplate =
    savedWaTemplate.trim().length > 0
      ? savedWaTemplate
      : createDefaultWhatsAppTemplate(config);

  const allEvents = useMemo(() => getInvitationEvents(config), [config]);
  const hasMultipleEvents = allEvents.length > 1;

  const apiEndpoint = `/api/admin/invitations/${encodeURIComponent(invitationSlug)}/guests`;
  const [guests, setGuests] = useState<GuestItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [rawNames, setRawNames] = useState("");
  const [selectedBatchEventIds, setSelectedBatchEventIds] = useState<string[]>(
    []
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<GuestStatusFilter>("all");
  const [eventFilterId, setEventFilterId] = useState<string>("all");
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [togglingSentId, setTogglingSentId] = useState<number | null>(null);
  const [updatingEventsId, setUpdatingEventsId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "info" | "error";
    message: string;
  } | null>(null);

  const origin =
    typeof window !== "undefined" ? window.location.origin : SITE_ORIGIN;

  useEffect(() => {
    let cancelled = false;
    fetch(apiEndpoint, { cache: "no-store" })
      .then((res) => res.json() as Promise<GuestsGetResponse>)
      .then((data) => {
        if (cancelled) {
          return;
        }
        if (Array.isArray(data.guests)) {
          setGuests(data.guests);
        } else if (data.error) {
          setNotice({ type: "error", message: data.error });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNotice({
            type: "error",
            message: "Gagal memuat daftar tamu. Coba muat ulang halaman.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [apiEndpoint]);

  const detectedNamesCount = useMemo(
    () => parseGuestNamesInput(rawNames).length,
    [rawNames]
  );

  const sentCount = useMemo(
    () => guests.filter((guest) => guest.sentAt !== null).length,
    [guests]
  );
  const unsentCount = guests.length - sentCount;

  const filteredGuests = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return guests.filter((guest) => {
      if (statusFilter === "sent" && !guest.sentAt) {
        return false;
      }
      if (statusFilter === "unsent" && guest.sentAt) {
        return false;
      }
      if (hasMultipleEvents && eventFilterId !== "all") {
        const guestEvents = guest.allowedEventIds;
        if (
          Array.isArray(guestEvents) &&
          guestEvents.length > 0 &&
          !guestEvents.includes(eventFilterId)
        ) {
          return false;
        }
      }
      if (!keyword) {
        return true;
      }
      return guest.name.toLowerCase().includes(keyword);
    });
  }, [guests, searchQuery, statusFilter, hasMultipleEvents, eventFilterId]);

  const handleToggleBatchEvent = (eventId: string) => {
    setSelectedBatchEventIds((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  };

  const handleUpdateGuestEvents = async (
    guestId: number,
    nextAllowedEventIds: string[] | null
  ) => {
    const previousGuest = guests.find((item) => item.id === guestId);
    if (!previousGuest) {
      return;
    }

    const normalized =
      nextAllowedEventIds &&
      nextAllowedEventIds.length > 0 &&
      nextAllowedEventIds.length < allEvents.length
        ? nextAllowedEventIds
        : null;

    setUpdatingEventsId(guestId);
    setGuests((prev) =>
      prev.map((item) =>
        item.id === guestId ? { ...item, allowedEventIds: normalized } : item
      )
    );

    try {
      const response = await fetch(apiEndpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: guestId, allowedEventIds: normalized }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        allowedEventIds?: string[] | null;
        error?: string;
      };

      if (!response.ok) {
        setGuests((prev) =>
          prev.map((item) =>
            item.id === guestId
              ? { ...item, allowedEventIds: previousGuest.allowedEventIds }
              : item
          )
        );
        setNotice({
          type: "error",
          message: data.error ?? "Gagal memperbarui pilihan acara tamu.",
        });
        return;
      }

      setGuests((prev) =>
        prev.map((item) =>
          item.id === guestId
            ? { ...item, allowedEventIds: data.allowedEventIds ?? null }
            : item
        )
      );
    } catch {
      setGuests((prev) =>
        prev.map((item) =>
          item.id === guestId
            ? { ...item, allowedEventIds: previousGuest.allowedEventIds }
            : item
        )
      );
      setNotice({
        type: "error",
        message: "Tidak dapat terhubung ke server untuk menyimpan acara tamu.",
      });
    } finally {
      setUpdatingEventsId(null);
    }
  };

  const handleToggleSent = async (guestId: number, nextSent: boolean) => {
    const previousGuest = guests.find((item) => item.id === guestId);
    if (!previousGuest) {
      return;
    }

    const optimisticSentAt = nextSent ? new Date().toISOString() : null;
    setTogglingSentId(guestId);
    setGuests((prev) =>
      prev.map((item) =>
        item.id === guestId ? { ...item, sentAt: optimisticSentAt } : item
      )
    );

    try {
      const response = await fetch(apiEndpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: guestId, sent: nextSent }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        sentAt?: string | null;
        error?: string;
      };

      if (!response.ok) {
        setGuests((prev) =>
          prev.map((item) =>
            item.id === guestId
              ? { ...item, sentAt: previousGuest.sentAt }
              : item
          )
        );
        setNotice({
          type: "error",
          message: data.error ?? "Gagal memperbarui status kirim tamu.",
        });
        return;
      }

      setGuests((prev) =>
        prev.map((item) =>
          item.id === guestId
            ? { ...item, sentAt: data.sentAt ?? null }
            : item
        )
      );
    } catch {
      setGuests((prev) =>
        prev.map((item) =>
          item.id === guestId
            ? { ...item, sentAt: previousGuest.sentAt }
            : item
        )
      );
      setNotice({
        type: "error",
        message: "Tidak dapat terhubung ke server untuk menyimpan status kirim.",
      });
    } finally {
      setTogglingSentId(null);
    }
  };

  const handleExportGuestsCsv = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(
      `daftar-tamu-${invitationSlug}-${dateStamp}.csv`,
      [
        "Nama Tamu",
        "Acara",
        "Kode",
        "Tautan Personal",
        "Status Kirim",
        "Waktu Kirim",
      ],
      guests.map((guest) => [
        guest.name,
        formatGuestEventLabel(config, guest.allowedEventIds),
        guest.code,
        buildPersonalInvitationUrl(origin, guest.code, invitationSlug),
        guest.sentAt ? "Sudah Dikirim" : "Belum Dikirim",
        guest.sentAt ?? "",
      ])
    );
  };

  const handleAddGuests = async () => {
    setNotice(null);
    if (detectedNamesCount === 0) {
      setNotice({
        type: "error",
        message: "Masukkan minimal satu nama tamu (satu nama per baris).",
      });
      return;
    }

    setIsAdding(true);
    try {
      const response = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawNames,
          allowedEventIds:
            hasMultipleEvents &&
            selectedBatchEventIds.length > 0 &&
            selectedBatchEventIds.length < allEvents.length
              ? selectedBatchEventIds
              : null,
        }),
      });

      const data = (await response.json()) as GuestsPostResponse;
      if (!response.ok) {
        setNotice({
          type: "error",
          message: data.error ?? "Gagal menambahkan daftar tamu.",
        });
        return;
      }

      if (Array.isArray(data.added) && data.added.length > 0) {
        setGuests((prev) => [...data.added!, ...prev]);
      }

      const addedCount = data.addedCount ?? 0;
      const skippedCount = data.skippedCount ?? 0;
      const skippedText =
        skippedCount > 0 ? ` (${skippedCount} nama sudah ada sebelumnya)` : "";

      setRawNames("");
      setNotice({
        type: "info",
        message:
          addedCount > 0
            ? `${addedCount} tamu berhasil ditambahkan${skippedText}.`
            : `Semua nama sudah ada di daftar tamu${skippedText}.`,
      });
    } catch {
      setNotice({
        type: "error",
        message: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteGuest = async (id: number) => {
    setDeletingId(id);
    setNotice(null);
    try {
      const response = await fetch(apiEndpoint, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setNotice({
          type: "error",
          message: data.error ?? "Gagal menghapus tamu.",
        });
        return;
      }

      setGuests((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch {
      setNotice({
        type: "error",
        message: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } else {
      setNotice({
        type: "error",
        message: "Gagal menyalin otomatis. Salin secara manual dari tautan.",
      });
    }
  };

  const inputStyle = {
    backgroundColor: "var(--color-background)",
    borderColor: "color-mix(in srgb, var(--color-primary) 45%, transparent)",
    color: "var(--color-text)",
  };

  return (
    <section
      aria-label="Kelola Daftar Tamu"
      className="space-y-6 rounded-lg border px-5 py-6 sm:px-6"
      style={{
        backgroundColor: "var(--color-background)",
        borderColor:
          "color-mix(in srgb, var(--color-primary) 35%, transparent)",
      }}
    >
      <div>
        <h2 className="font-heading text-lg font-semibold">
          Daftar Tamu &amp; Tautan WhatsApp
        </h2>
        <p className="mt-0.5 text-sm opacity-75">
          Masukkan satu nama atau tempel banyak nama (satu nama per baris) untuk
          membuat tautan personal berkode unik dan pesan WhatsApp siap kirim.
        </p>
      </div>

      <div
        className="rounded-lg border p-4"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--color-secondary) 28%, var(--color-background))",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 30%, transparent)",
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              Batasi Khusus Tamu Terdaftar
            </p>
            <p className="text-xs leading-relaxed opacity-80">
              {requireRegisteredGuest
                ? `Hanya tautan berkode unik tamu terdaftar (atau tautan lama yang namanya terdaftar) yang dapat membuka /${invitationSlug}. Tautan yang diubah atau tanpa kode akan menampilkan halaman 404.`
                : `Tautan utama /${invitationSlug} tanpa kode dapat dibuka umum dengan sapaan "Bapak/Ibu/Saudara/i". Tautan dengan kode atau nama tidak terdaftar tetap diblokir.`}
            </p>
            <p className="text-[11px] opacity-70">
              Klik tombol Simpan di bawah halaman setelah mengubah pengaturan
              akses ini.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={requireRegisteredGuest}
            aria-label="Batasi undangan khusus untuk tamu terdaftar"
            onClick={() =>
              onChangeGuestAccess({
                requireRegisteredGuest: !requireRegisteredGuest,
                waTemplate: savedWaTemplate,
              })
            }
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md border px-4 text-xs font-semibold transition-opacity hover:opacity-90 active:opacity-80"
            style={{
              backgroundColor: requireRegisteredGuest
                ? "var(--color-primary)"
                : "var(--color-background)",
              borderColor: "var(--color-primary)",
              color: requireRegisteredGuest
                ? "var(--color-background)"
                : "var(--color-text)",
            }}
          >
            <span>{requireRegisteredGuest ? "Aktif (Privat)" : "Nonaktif (Umum)"}</span>
          </button>
        </div>
      </div>

      {notice ? (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className="rounded-md border px-4 py-3 text-sm font-medium"
          style={{
            backgroundColor:
              notice.type === "info"
                ? "var(--color-secondary)"
                : "color-mix(in srgb, var(--color-accent) 12%, var(--color-background))",
            borderColor:
              notice.type === "info"
                ? "var(--color-primary)"
                : "var(--color-accent)",
            color:
              notice.type === "info"
                ? "var(--color-text)"
                : "var(--color-accent)",
          }}
        >
          {notice.message}
        </div>
      ) : null}

      <div
        className="space-y-3 rounded-lg border p-4"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--color-secondary) 35%, var(--color-background))",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 30%, transparent)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="guest-names-input" className="text-sm font-semibold">
            Tambah Nama Tamu
          </label>
          <span className="text-xs opacity-75">
            {detectedNamesCount} nama terdeteksi
          </span>
        </div>

        <textarea
          id="guest-names-input"
          rows={4}
          value={rawNames}
          onChange={(event) => setRawNames(event.target.value)}
          disabled={isAdding}
          placeholder={"Satu nama per baris, contoh:\nNama Tamu 1\nNama Keluarga 2"}
          className="w-full rounded-md border px-3.5 py-2.5 text-sm"
          style={inputStyle}
        />

        {hasMultipleEvents ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold">
              Undang ke Acara Mana? (kosongkan = Semua Acara)
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={selectedBatchEventIds.length === 0}
                onClick={() => setSelectedBatchEventIds([])}
                className="inline-flex min-h-11 items-center rounded-md border px-3.5 text-xs font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor:
                    selectedBatchEventIds.length === 0
                      ? "var(--color-primary)"
                      : "var(--color-background)",
                  borderColor: "var(--color-primary)",
                  color:
                    selectedBatchEventIds.length === 0
                      ? "var(--color-background)"
                      : "var(--color-text)",
                }}
              >
                Semua Acara
              </button>
              {allEvents.map((ev) => {
                const isSelected = selectedBatchEventIds.includes(ev.id);
                return (
                  <button
                    key={ev.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleToggleBatchEvent(ev.id)}
                    className="inline-flex min-h-11 items-center rounded-md border px-3.5 text-xs font-semibold transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: isSelected
                        ? "var(--color-primary)"
                        : "var(--color-background)",
                      borderColor: "var(--color-primary)",
                      color: isSelected
                        ? "var(--color-background)"
                        : "var(--color-text)",
                    }}
                  >
                    {isSelected ? `✓ ${ev.title}` : ev.title}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs opacity-75">
            Satu nama per baris (maks. 60 karakter per nama). Duplikat otomatis
            dilewati.
          </p>
          <button
            type="button"
            disabled={isAdding || detectedNamesCount === 0}
            onClick={() => void handleAddGuests()}
            className="inline-flex min-h-11 items-center justify-center rounded-md px-6 text-xs font-semibold transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-55"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--color-background)",
            }}
          >
            {isAdding
              ? "Menambahkan..."
              : detectedNamesCount > 1
                ? `Tambah ${detectedNamesCount} Tamu`
                : "Tambah Tamu"}
          </button>
        </div>
      </div>

      <div
        className="space-y-2.5 rounded-lg border p-4"
        style={{
          borderColor:
            "color-mix(in srgb, var(--color-primary) 30%, transparent)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <label htmlFor="wa-template" className="text-sm font-semibold">
              Template Pesan WhatsApp
            </label>
            <p className="text-xs opacity-75">
              Gunakan <code className="font-mono">{"{nama}"}</code>,{" "}
              <code className="font-mono">{"{tautan}"}</code>,{" "}
              <code className="font-mono">{"{acara}"}</code>,{" "}
              <code className="font-mono">{"{tanggal}"}</code>, atau{" "}
              <code className="font-mono">{"{lokasi}"}</code> — otomatis
              menyesuaikan acara milik masing-masing tamu. Klik Simpan &amp;
              Publikasikan agar template tersimpan di semua perangkat.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChangeGuestAccess({
                requireRegisteredGuest,
                waTemplate: "",
              })
            }
            className="inline-flex min-h-11 items-center justify-center rounded-md border px-4 text-xs font-medium transition-colors hover:bg-[var(--color-secondary)] active:opacity-80"
            style={{
              backgroundColor: "var(--color-background)",
              borderColor:
                "color-mix(in srgb, var(--color-primary) 45%, transparent)",
            }}
          >
            Reset Template
          </button>
        </div>

        <textarea
          id="wa-template"
          rows={6}
          maxLength={1500}
          value={waTemplate}
          onChange={(event) =>
            onChangeGuestAccess({
              requireRegisteredGuest,
              waTemplate: event.target.value,
            })
          }
          className="w-full rounded-md border px-3.5 py-2.5 text-xs leading-relaxed"
          style={inputStyle}
        />
      </div>

      <div className="space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold">
              Daftar Tamu Tersimpan ({guests.length})
            </h3>
            <p className="text-xs opacity-75">
              {sentCount} sudah dikirim · {unsentCount} belum dikirim
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari nama tamu..."
              aria-label="Cari nama tamu"
              className="min-h-11 w-full rounded-md border px-3.5 text-sm sm:w-52"
              style={inputStyle}
            />
            <button
              type="button"
              disabled={guests.length === 0}
              onClick={handleExportGuestsCsv}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border px-4 text-xs font-semibold transition-opacity hover:opacity-85 active:opacity-75 disabled:opacity-50"
              style={{
                backgroundColor: "var(--color-secondary)",
                borderColor:
                  "color-mix(in srgb, var(--color-primary) 45%, transparent)",
              }}
            >
              Export CSV
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter status pengiriman undangan"
          className="grid grid-cols-3 gap-1.5 rounded-lg p-1.5"
          style={{ backgroundColor: "var(--color-secondary)" }}
        >
          {(
            [
              { id: "all", label: `Semua (${guests.length})` },
              { id: "unsent", label: `Belum (${unsentCount})` },
              { id: "sent", label: `Terkirim (${sentCount})` },
            ] as const
          ).map((tab) => {
            const isSelected = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setStatusFilter(tab.id)}
                className="min-h-11 rounded-md px-2 text-xs font-semibold transition-opacity hover:opacity-90 active:opacity-80"
                style={{
                  backgroundColor: isSelected
                    ? "var(--color-primary)"
                    : "transparent",
                  color: isSelected
                    ? "var(--color-background)"
                    : "var(--color-text)",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {hasMultipleEvents ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium opacity-75">Filter acara:</span>
            <button
              type="button"
              aria-pressed={eventFilterId === "all"}
              onClick={() => setEventFilterId("all")}
              className="inline-flex min-h-11 items-center rounded-md border px-3 text-xs font-semibold transition-opacity hover:opacity-85"
              style={{
                backgroundColor:
                  eventFilterId === "all"
                    ? "var(--color-primary)"
                    : "var(--color-background)",
                borderColor: "var(--color-primary)",
                color:
                  eventFilterId === "all"
                    ? "var(--color-background)"
                    : "var(--color-text)",
              }}
            >
              Semua Acara
            </button>
            {allEvents.map((ev) => {
              const isActive = eventFilterId === ev.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setEventFilterId(ev.id)}
                  className="inline-flex min-h-11 items-center rounded-md border px-3 text-xs font-semibold transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: isActive
                      ? "var(--color-primary)"
                      : "var(--color-background)",
                    borderColor: "var(--color-primary)",
                    color: isActive
                      ? "var(--color-background)"
                      : "var(--color-text)",
                  }}
                >
                  {ev.title}
                </button>
              );
            })}
          </div>
        ) : null}

        {isLoading ? (
          <div
            className="rounded-lg border px-4 py-8 text-center text-sm opacity-75"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 30%, transparent)",
            }}
          >
            Memuat daftar tamu...
          </div>
        ) : filteredGuests.length === 0 ? (
          <div
            className="rounded-lg border border-dashed px-4 py-8 text-center text-sm opacity-75"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 35%, transparent)",
            }}
          >
            {guests.length === 0
              ? "Belum ada tamu tersimpan. Tambahkan nama tamu di atas untuk mulai membuat tautan."
              : "Tidak ada tamu yang cocok dengan pencarian Anda."}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredGuests.map((guest) => {
              const personalUrl = buildPersonalInvitationUrl(
                origin,
                guest.code,
                invitationSlug
              );
              const guestScopedConfig = scopeConfigForGuestEvents(
                config,
                guest.allowedEventIds
              );
              const waMessage = renderWhatsAppMessage(
                waTemplate,
                guest.name,
                personalUrl,
                guestScopedConfig
              );
              const waShareUrl = `https://wa.me/?text=${encodeURIComponent(waMessage)}`;
              const linkCopied = copiedKey === `link-${guest.id}`;
              const waCopied = copiedKey === `wa-${guest.id}`;
              const isConfirmingDelete = confirmDeleteId === guest.id;
              const guestEventLabel = formatGuestEventLabel(
                config,
                guest.allowedEventIds
              );

              return (
                <article
                  key={guest.id}
                  className="rounded-lg border p-4"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--color-secondary) 28%, var(--color-background))",
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 30%, transparent)",
                  }}
                >
                  <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold break-words">
                          {guest.name}
                        </h4>
                        {hasMultipleEvents ? (
                          <span
                            className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                            style={{
                              backgroundColor: "var(--color-background)",
                              borderColor:
                                "color-mix(in srgb, var(--color-primary) 40%, transparent)",
                              color: "var(--color-accent)",
                            }}
                          >
                            {guestEventLabel}
                          </span>
                        ) : null}
                      </div>
                      <p className="font-mono text-[11px] break-all opacity-75">
                        {personalUrl}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={togglingSentId === guest.id}
                      onClick={() =>
                        void handleToggleSent(guest.id, !guest.sentAt)
                      }
                      aria-pressed={Boolean(guest.sentAt)}
                      className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border px-3.5 text-xs font-semibold transition-opacity hover:opacity-85 disabled:opacity-60"
                      style={{
                        backgroundColor: guest.sentAt
                          ? "var(--color-primary)"
                          : "var(--color-background)",
                        borderColor: "var(--color-primary)",
                        color: guest.sentAt
                          ? "var(--color-background)"
                          : "var(--color-text)",
                      }}
                    >
                      {guest.sentAt ? "✓ Sudah Dikirim" : "Belum Dikirim"}
                    </button>
                  </div>

                  {hasMultipleEvents ? (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] opacity-70">Acara:</span>
                      <button
                        type="button"
                        disabled={updatingEventsId === guest.id}
                        aria-pressed={!guest.allowedEventIds}
                        onClick={() => void handleUpdateGuestEvents(guest.id, null)}
                        className="inline-flex min-h-11 items-center rounded-md border px-2.5 text-[11px] font-medium transition-opacity hover:opacity-85 disabled:opacity-50"
                        style={{
                          backgroundColor: !guest.allowedEventIds
                            ? "var(--color-primary)"
                            : "var(--color-background)",
                          borderColor:
                            "color-mix(in srgb, var(--color-primary) 40%, transparent)",
                          color: !guest.allowedEventIds
                            ? "var(--color-background)"
                            : "var(--color-text)",
                        }}
                      >
                        Semua
                      </button>
                      {allEvents.map((ev) => {
                        const isChecked =
                          Array.isArray(guest.allowedEventIds) &&
                          guest.allowedEventIds.includes(ev.id);
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            disabled={updatingEventsId === guest.id}
                            aria-pressed={isChecked}
                            onClick={() => {
                              const current = guest.allowedEventIds ?? [];
                              const next = current.includes(ev.id)
                                ? current.filter((id) => id !== ev.id)
                                : [...current, ev.id];
                              void handleUpdateGuestEvents(
                                guest.id,
                                next.length > 0 ? next : null
                              );
                            }}
                            className="inline-flex min-h-11 items-center rounded-md border px-2.5 text-[11px] font-medium transition-opacity hover:opacity-85 disabled:opacity-50"
                            style={{
                              backgroundColor: isChecked
                                ? "var(--color-primary)"
                                : "var(--color-background)",
                              borderColor:
                                "color-mix(in srgb, var(--color-primary) 40%, transparent)",
                              color: isChecked
                                ? "var(--color-background)"
                                : "var(--color-text)",
                            }}
                          >
                            {ev.title}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(`link-${guest.id}`, personalUrl)
                      }
                      className="inline-flex min-h-11 items-center justify-center rounded-md border px-4 text-xs font-medium transition-colors hover:bg-[var(--color-secondary)] active:opacity-80"
                      style={{
                        backgroundColor: "var(--color-background)",
                        borderColor: "var(--color-primary)",
                      }}
                    >
                      {linkCopied ? "Tautan Tersalin!" : "Salin Tautan"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        void handleCopy(`wa-${guest.id}`, waMessage);
                        if (!guest.sentAt) {
                          void handleToggleSent(guest.id, true);
                        }
                      }}
                      className="inline-flex min-h-11 items-center justify-center rounded-md px-4 text-xs font-semibold transition-opacity hover:opacity-90 active:opacity-80"
                      style={{
                        backgroundColor: "var(--color-primary)",
                        color: "var(--color-background)",
                      }}
                    >
                      {waCopied ? "Pesan WA Tersalin!" : "Salin Pesan WA"}
                    </button>

                    <a
                      href={waShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (!guest.sentAt) {
                          void handleToggleSent(guest.id, true);
                        }
                      }}
                      className="inline-flex min-h-11 items-center justify-center rounded-md border px-4 text-xs font-medium transition-opacity hover:opacity-85 active:opacity-75"
                      style={{
                        backgroundColor: "var(--color-secondary)",
                        borderColor:
                          "color-mix(in srgb, var(--color-primary) 45%, transparent)",
                      }}
                    >
                      Buka WA
                    </a>

                    {isConfirmingDelete ? (
                      <div className="ml-auto flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingId === guest.id}
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex min-h-11 items-center justify-center rounded-md border px-3 text-xs font-medium transition-colors hover:bg-[var(--color-secondary)] active:opacity-80"
                          style={{
                            backgroundColor: "var(--color-background)",
                            borderColor:
                              "color-mix(in srgb, var(--color-primary) 40%, transparent)",
                          }}
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === guest.id}
                          onClick={() => void handleDeleteGuest(guest.id)}
                          className="inline-flex min-h-11 items-center justify-center rounded-md px-3.5 text-xs font-semibold transition-opacity hover:opacity-90 active:opacity-80"
                          style={{
                            backgroundColor: "var(--color-accent)",
                            color: "var(--color-background)",
                          }}
                        >
                          {deletingId === guest.id ? "Menghapus..." : "Yakin Hapus"}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(guest.id)}
                        className="ml-auto inline-flex min-h-11 items-center justify-center rounded-md border px-3.5 text-xs font-medium transition-colors hover:bg-[var(--color-secondary)] active:opacity-80"
                        style={{
                          backgroundColor: "var(--color-background)",
                          borderColor:
                            "color-mix(in srgb, var(--color-accent) 45%, transparent)",
                          color: "var(--color-accent)",
                        }}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
