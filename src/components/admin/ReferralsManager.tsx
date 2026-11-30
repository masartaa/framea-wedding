"use client";

import { useState, type FormEvent } from "react";
import type { ReferralCodeAdminView } from "@/lib/orders";
import { formatRupiah } from "@/lib/platform-settings";

interface ReferralsManagerProps {
  initialReferrals: ReferralCodeAdminView[];
}

function formatDateShort(iso: string | null): string {
  if (!iso) {
    return "Tanpa batas";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function ReferralsManager({ initialReferrals }: ReferralsManagerProps) {
  const [referrals, setReferrals] =
    useState<ReferralCodeAdminView[]>(initialReferrals);
  const [code, setCode] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">(
    "percent"
  );
  const [discountValue, setDiscountValue] = useState("15");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const [isCreating, setIsCreating] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    setIsCreating(true);

    try {
      const response = await fetch("/api/admin/referrals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim(),
          partnerName: partnerName.trim(),
          discountType,
          discountValue: Number.parseInt(discountValue, 10),
          maxUses: maxUses.trim() ? Number.parseInt(maxUses, 10) : null,
          expiresAt: expiresAt.trim() || null,
          isActive: true,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        referrals?: ReferralCodeAdminView[];
        error?: string;
      };

      if (!response.ok || !data.ok || !data.referrals) {
        setFeedback({
          type: "error",
          text: data.error ?? "Gagal membuat kode referal.",
        });
        return;
      }

      setReferrals(data.referrals);
      setCode("");
      setPartnerName("");
      setMaxUses("");
      setExpiresAt("");
      setFeedback({
        type: "success",
        text: "Kode referal berhasil dibuat dan langsung bisa dipakai di halaman /pesan.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleActive = async (item: ReferralCodeAdminView) => {
    setFeedback(null);
    setBusyId(item.id);
    try {
      const response = await fetch(`/api/admin/referrals/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        referrals?: ReferralCodeAdminView[];
        error?: string;
      };
      if (!response.ok || !data.ok || !data.referrals) {
        setFeedback({
          type: "error",
          text: data.error ?? "Gagal mengubah status kode.",
        });
        return;
      }
      setReferrals(data.referrals);
    } catch {
      setFeedback({
        type: "error",
        text: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: number) => {
    setFeedback(null);
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/referrals/${id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as {
        ok?: boolean;
        referrals?: ReferralCodeAdminView[];
        error?: string;
      };
      if (!response.ok || !data.ok || !data.referrals) {
        setFeedback({
          type: "error",
          text: data.error ?? "Gagal menghapus kode referal.",
        });
        return;
      }
      setReferrals(data.referrals);
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        text: "Kode referal berhasil dihapus.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      // Abaikan bila clipboard tidak didukung
    }
  };

  const inputStyle = {
    backgroundColor: "var(--color-background)",
    borderColor: "color-mix(in srgb, var(--color-primary) 36%, transparent)",
    color: "var(--color-text)",
  };

  return (
    <div className="space-y-6">
      {/* Create Referral Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border p-5 sm:p-6"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 26%, transparent)",
        }}
      >
        <h2 className="font-heading text-xl font-semibold">
          Buat Kode Referal / Diskon Baru
        </h2>
        <p className="mt-1 text-xs opacity-75">
          Gunakan untuk diskon pelanggan tertentu, promosi musiman, partner WO,
          atau diskon 100% gratis (aktivasi instan tanpa Midtrans).
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="ref-code" className="block text-sm font-medium">
              Kode Referal
            </label>
            <input
              id="ref-code"
              type="text"
              required
              maxLength={40}
              placeholder="Contoh: HEMAT15"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 font-mono text-sm uppercase"
              style={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="ref-partner" className="block text-sm font-medium">
              Catatan / Nama Partner (Opsional)
            </label>
            <input
              id="ref-partner"
              type="text"
              maxLength={120}
              placeholder="Contoh: WO Semarang / Teman"
              value={partnerName}
              onChange={(event) => setPartnerName(event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="ref-type" className="block text-sm font-medium">
              Tipe Potongan
            </label>
            <select
              id="ref-type"
              value={discountType}
              onChange={(event) =>
                setDiscountType(event.target.value as "percent" | "fixed")
              }
              className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={inputStyle}
            >
              <option value="percent">Persentase (%)</option>
              <option value="fixed">Nominal Rupiah (Rp)</option>
            </select>
          </div>

          <div>
            <label htmlFor="ref-value" className="block text-sm font-medium">
              {discountType === "percent"
                ? "Besar Diskon (1 sampai 100%)"
                : "Nominal Potongan (Rp)"}
            </label>
            <input
              id="ref-value"
              type="number"
              required
              min={1}
              max={discountType === "percent" ? 100 : 50000000}
              value={discountValue}
              onChange={(event) => setDiscountValue(event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums"
              style={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="ref-max-uses" className="block text-sm font-medium">
              Batas Kuota Pakai (Kosong = Bebas)
            </label>
            <input
              id="ref-max-uses"
              type="number"
              min={1}
              placeholder="Tak terbatas"
              value={maxUses}
              onChange={(event) => setMaxUses(event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums"
              style={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="ref-expires" className="block text-sm font-medium">
              Berlaku Sampai (Opsional)
            </label>
            <input
              id="ref-expires"
              type="date"
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={inputStyle}
            />
          </div>
        </div>

        {feedback ? (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className="mt-4 rounded-xl border px-4 py-2.5 text-xs font-medium"
            style={{
              backgroundColor: "var(--color-primary-surface)",
              borderColor: "var(--color-primary)",
              color:
                feedback.type === "error"
                  ? "var(--color-accent)"
                  : "var(--color-text)",
            }}
          >
            {feedback.text}
          </div>
        ) : null}

        <div className="mt-5">
          <button
            type="submit"
            disabled={isCreating}
            className="inline-flex min-h-11 items-center justify-center rounded-xl px-6 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--color-on-primary)",
            }}
          >
            {isCreating ? "Menyimpan..." : "Tambah Kode Referal"}
          </button>
        </div>
      </form>

      {/* Referral Codes List & Performance */}
      <section
        aria-labelledby="judul-daftar-referal"
        className="rounded-2xl border p-5 sm:p-6"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 26%, transparent)",
        }}
      >
        <h2
          id="judul-daftar-referal"
          className="font-heading text-xl font-semibold"
        >
          Daftar Kode Referal &amp; Performa ({referrals.length})
        </h2>

        {referrals.length === 0 ? (
          <div
            className="mt-5 rounded-xl border border-dashed px-5 py-8 text-center text-sm opacity-75"
            style={{
              backgroundColor: "var(--color-background)",
              borderColor:
                "color-mix(in srgb, var(--color-primary) 30%, transparent)",
            }}
          >
            Belum ada kode referal. Buat kode pertama di formulir atas untuk
            memberikan diskon ke pelanggan atau partner.
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {referrals.map((item) => {
              const isBusy = busyId === item.id;
              const discountText =
                item.discountType === "percent"
                  ? `Diskon ${item.discountValue}%`
                  : `Potongan ${formatRupiah(item.discountValue)}`;
              const origin =
                typeof window !== "undefined"
                  ? window.location.origin
                  : "https://frameainvitation.my.id";
              const shareLink = `${origin}/pesan?kode=${encodeURIComponent(item.code)}`;

              return (
                <article
                  key={item.id}
                  className="rounded-xl border p-4"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor: item.isActive
                      ? "color-mix(in srgb, var(--color-primary) 36%, transparent)"
                      : "color-mix(in srgb, var(--color-primary) 16%, transparent)",
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-base font-semibold">
                          {item.code}
                        </span>
                        <span
                          className="rounded-md px-2 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: item.isActive
                              ? "var(--color-primary)"
                              : "var(--color-primary-surface)",
                            color: item.isActive
                              ? "var(--color-on-primary)"
                              : "var(--color-text)",
                          }}
                        >
                          {item.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                        <span
                          className="rounded-md px-2 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: "var(--color-primary-surface)",
                            color: "var(--color-accent)",
                          }}
                        >
                          {discountText}
                        </span>
                      </div>

                      {item.partnerName ? (
                        <p className="mt-1 text-xs opacity-80">
                          Partner / Catatan: {item.partnerName}
                        </p>
                      ) : null}

                      <p className="mt-1 text-xs opacity-75">
                        Terpakai: {item.usedCount}
                        {item.maxUses !== null ? ` / ${item.maxUses}` : ""} ·
                        Berlaku s.d. {formatDateShort(item.expiresAt)}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-[11px] opacity-75">
                        Omzet dari kode ini
                      </p>
                      <p
                        className="font-heading text-lg font-semibold tabular-nums"
                        style={{ color: "var(--color-primary)" }}
                      >
                        {formatRupiah(item.paidRevenueTotal)}
                      </p>
                      <p className="text-[11px] opacity-75">
                        {item.paidOrdersCount} order lunas
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopy(`code-${item.id}`, item.code)}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border px-3.5 text-xs font-semibold transition-colors hover:bg-[var(--color-secondary)]"
                      style={{
                        borderColor: "var(--color-primary)",
                        color: "var(--color-accent)",
                      }}
                    >
                      {copiedKey === `code-${item.id}`
                        ? "Kode Tersalin"
                        : "Salin Kode"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopy(`link-${item.id}`, shareLink)}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border px-3.5 text-xs font-medium transition-colors hover:bg-[var(--color-secondary)]"
                      style={{
                        borderColor:
                          "color-mix(in srgb, var(--color-primary) 30%, transparent)",
                      }}
                    >
                      {copiedKey === `link-${item.id}`
                        ? "Tautan Tersalin"
                        : "Salin Link Checkout"}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleActive(item)}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border px-3.5 text-xs font-medium transition-colors hover:bg-[var(--color-secondary)] disabled:opacity-60"
                      style={{
                        borderColor:
                          "color-mix(in srgb, var(--color-primary) 30%, transparent)",
                      }}
                    >
                      {item.isActive ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        setConfirmDeleteId(
                          confirmDeleteId === item.id ? null : item.id
                        )
                      }
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border px-3.5 text-xs font-medium opacity-80 transition-colors hover:bg-[var(--color-secondary)] hover:opacity-100 disabled:opacity-60"
                      style={{
                        borderColor:
                          "color-mix(in srgb, var(--color-primary) 26%, transparent)",
                      }}
                    >
                      Hapus
                    </button>
                  </div>

                  {confirmDeleteId === item.id ? (
                    <div
                      className="mt-3 flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      style={{
                        backgroundColor: "var(--color-primary-surface)",
                        borderColor: "var(--color-primary)",
                      }}
                    >
                      <p className="text-xs">
                        Hapus kode <strong>{item.code}</strong>? Riwayat order
                        lama tetap aman tersimpan.
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex min-h-11 items-center justify-center rounded-xl border px-3.5 text-xs font-medium"
                          style={{
                            borderColor:
                              "color-mix(in srgb, var(--color-primary) 32%, transparent)",
                          }}
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDelete(item.id)}
                          className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-xs font-semibold"
                          style={{
                            backgroundColor: "var(--color-primary)",
                            color: "var(--color-on-primary)",
                          }}
                        >
                          Ya, Hapus
                        </button>
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
