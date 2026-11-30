"use client";

import Link from "next/link";
import { useState } from "react";
import type { OrderRecordView, OrderStatus } from "@/lib/orders";
import {
  buildWhatsAppLinkWithNumber,
  formatRupiah,
} from "@/lib/platform-settings";

interface OrdersSummary {
  totalRevenue: number;
  paidCount: number;
  pendingCount: number;
  expiredOrFailedCount: number;
}

interface OrdersManagerProps {
  initialOrders: OrderRecordView[];
  initialSummary: OrdersSummary;
}

function formatDateTimeId(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function OrdersManager({
  initialOrders,
  initialSummary,
}: OrdersManagerProps) {
  const [ordersList, setOrdersList] = useState<OrderRecordView[]>(initialOrders);
  const [summary, setSummary] = useState<OrdersSummary>(initialSummary);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [confirmActivateId, setConfirmActivateId] = useState<string | null>(
    null
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleRefreshList = async () => {
    setFeedback(null);
    setBusyOrderId("__refresh__");
    try {
      const response = await fetch("/api/admin/orders", { cache: "no-store" });
      const data = (await response.json()) as {
        orders?: OrderRecordView[];
        summary?: OrdersSummary;
        error?: string;
      };
      if (!response.ok || !data.orders || !data.summary) {
        setFeedback({
          type: "error",
          text: data.error ?? "Gagal memuat ulang daftar pesanan.",
        });
        return;
      }
      setOrdersList(data.orders);
      setSummary(data.summary);
      setFeedback({
        type: "success",
        text: "Daftar pesanan berhasil diperbarui.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleSyncMidtrans = async (orderId: string) => {
    setFeedback(null);
    setBusyOrderId(orderId);
    try {
      const response = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderId)}/sync`,
        { method: "POST" }
      );
      const data = (await response.json()) as {
        ok?: boolean;
        order?: OrderRecordView;
        orders?: OrderRecordView[];
        summary?: OrdersSummary;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Gagal mengecek status Midtrans.",
        });
        return;
      }
      if (data.orders && data.summary) {
        setOrdersList(data.orders);
        setSummary(data.summary);
      }
      setFeedback({
        type: "success",
        text: `Status pesanan ${orderId}: ${data.order?.status ?? "diperbarui"}.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Tidak dapat menghubungi server saat sinkronisasi.",
      });
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleManualActivate = async (orderId: string) => {
    setFeedback(null);
    setBusyOrderId(orderId);
    try {
      const response = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderId)}/activate`,
        { method: "POST" }
      );
      const data = (await response.json()) as {
        ok?: boolean;
        orders?: OrderRecordView[];
        summary?: OrdersSummary;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Gagal aktivasi manual pesanan.",
        });
        return;
      }
      if (data.orders && data.summary) {
        setOrdersList(data.orders);
        setSummary(data.summary);
      }
      setConfirmActivateId(null);
      setFeedback({
        type: "success",
        text: `Pesanan ${orderId} berhasil diaktifkan secara manual dan undangan langsung aktif.`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Tidak dapat menghubungi server saat aktivasi manual.",
      });
    } finally {
      setBusyOrderId(null);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredOrders = ordersList.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      item.orderId.toLowerCase().includes(normalizedQuery) ||
      item.slug.toLowerCase().includes(normalizedQuery) ||
      item.label.toLowerCase().includes(normalizedQuery) ||
      item.customerName.toLowerCase().includes(normalizedQuery) ||
      item.customerEmail.toLowerCase().includes(normalizedQuery) ||
      (item.referralCodeSnapshot ?? "").toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div className="space-y-6">
      {/* Real Sales Summary Bar */}
      <section
        aria-label="Ringkasan penjualan"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--color-secondary)",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 38%, transparent)",
          }}
        >
          <p
            className="text-xs font-semibold"
            style={{ color: "var(--color-accent)" }}
          >
            Total Omzet Lunas
          </p>
          <p
            className="font-heading mt-1.5 text-2xl font-semibold tabular-nums sm:text-3xl"
            style={{ color: "var(--color-primary)" }}
          >
            {formatRupiah(summary.totalRevenue)}
          </p>
          <p className="mt-1 text-xs opacity-75">
            Dari {summary.paidCount} pesanan terbayar
          </p>
        </div>

        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--color-secondary)",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 24%, transparent)",
          }}
        >
          <p className="text-xs font-semibold opacity-80">Menunggu Bayar</p>
          <p className="font-heading mt-1.5 text-2xl font-semibold tabular-nums sm:text-3xl">
            {summary.pendingCount}
          </p>
          <p className="mt-1 text-xs opacity-75">
            Bisa disinkronkan langsung ke Midtrans
          </p>
        </div>

        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--color-secondary)",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 24%, transparent)",
          }}
        >
          <p className="text-xs font-semibold opacity-80">
            Kedaluwarsa / Batal
          </p>
          <p className="font-heading mt-1.5 text-2xl font-semibold tabular-nums sm:text-3xl">
            {summary.expiredOrFailedCount}
          </p>
          <p className="mt-1 text-xs opacity-75">
            Slug otomatis bebas setelah 60 menit
          </p>
        </div>
      </section>

      {/* Filters & List */}
      <section
        aria-labelledby="judul-daftar-pesanan"
        className="rounded-2xl border p-5 sm:p-6"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 26%, transparent)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="judul-daftar-pesanan"
              className="font-heading text-xl font-semibold"
            >
              Daftar Pesanan Masuk
            </h2>
            <p className="mt-0.5 text-xs opacity-75">
              Pantau transaksi checkout Midtrans, cek status manual, atau bantu
              pembeli langsung lewat WhatsApp.
            </p>
          </div>
          <button
            type="button"
            disabled={busyOrderId === "__refresh__"}
            onClick={() => void handleRefreshList()}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border px-4 text-xs font-semibold transition-colors hover:bg-[var(--color-primary-surface)] disabled:opacity-60"
            style={{
              backgroundColor: "var(--color-background)",
              borderColor:
                "color-mix(in srgb, var(--color-primary) 36%, transparent)",
            }}
          >
            {busyOrderId === "__refresh__" ? "Memuat..." : "Muat Ulang"}
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filter status pesanan"
            className="flex flex-wrap gap-1.5"
          >
            {(
              [
                { id: "all", label: "Semua" },
                { id: "paid", label: "Lunas" },
                { id: "pending", label: "Menunggu" },
                { id: "expired", label: "Kedaluwarsa" },
                { id: "failed", label: "Batal" },
              ] as const
            ).map((opt) => {
              const active = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(opt.id)}
                  className="min-h-11 rounded-xl border px-3.5 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active
                      ? "var(--color-primary)"
                      : "var(--color-background)",
                    borderColor: active
                      ? "var(--color-primary)"
                      : "color-mix(in srgb, var(--color-primary) 26%, transparent)",
                    color: active
                      ? "var(--color-on-primary)"
                      : "var(--color-text)",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:max-w-xs">
            <label htmlFor="admin-order-search" className="sr-only">
              Cari pesanan
            </label>
            <input
              id="admin-order-search"
              type="search"
              placeholder="Cari ID, slug, email, atau kode..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="min-h-11 w-full rounded-xl border px-3.5 text-sm"
              style={{
                backgroundColor: "var(--color-background)",
                borderColor:
                  "color-mix(in srgb, var(--color-primary) 34%, transparent)",
                color: "var(--color-text)",
              }}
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

        {filteredOrders.length === 0 ? (
          <div
            className="mt-6 rounded-xl border border-dashed px-5 py-8 text-center text-sm opacity-75"
            style={{
              backgroundColor: "var(--color-background)",
              borderColor:
                "color-mix(in srgb, var(--color-primary) 30%, transparent)",
            }}
          >
            {ordersList.length === 0
              ? "Belum ada pesanan masuk dari halaman checkout /pesan."
              : "Tidak ada pesanan yang cocok dengan filter pencarian ini."}
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {filteredOrders.map((item) => {
              const isBusy = busyOrderId === item.orderId;
              const waCustomerUrl = buildWhatsAppLinkWithNumber(
                item.customerPhone,
                `Halo Kak ${item.customerName}, terkait pesanan undangan Framea (${item.orderId} untuk /${item.slug}). Ada yang bisa kami bantu?`
              );

              return (
                <article
                  key={item.id}
                  className="rounded-xl border p-4"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor:
                      item.status === "paid"
                        ? "color-mix(in srgb, var(--color-primary) 42%, transparent)"
                        : "color-mix(in srgb, var(--color-primary) 22%, transparent)",
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="rounded-md px-2 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor:
                              item.status === "paid"
                                ? "var(--color-primary)"
                                : "var(--color-primary-surface)",
                            color:
                              item.status === "paid"
                                ? "var(--color-on-primary)"
                                : "var(--color-accent)",
                          }}
                        >
                          {item.status === "paid"
                            ? "Lunas"
                            : item.status === "pending"
                              ? "Menunggu"
                              : item.status === "expired"
                                ? "Kedaluwarsa"
                                : "Batal"}
                        </span>
                        <span className="font-mono text-xs opacity-75">
                          {item.orderId}
                        </span>
                        {item.referralCodeSnapshot ? (
                          <span
                            className="rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold"
                            style={{
                              borderColor:
                                "color-mix(in srgb, var(--color-primary) 34%, transparent)",
                              color: "var(--color-accent)",
                            }}
                          >
                            Kode: {item.referralCodeSnapshot}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="font-heading mt-2 text-lg font-semibold">
                        {item.label}{" "}
                        <span className="font-mono text-xs font-normal opacity-75">
                          /{item.slug}
                        </span>
                      </h3>

                      <p className="mt-1 text-xs opacity-80">
                        Pemesan: {item.customerName} · {item.customerEmail} · +
                        {item.customerPhone}
                      </p>
                      <p className="mt-0.5 text-xs opacity-75">
                        Dibuat: {formatDateTimeId(item.createdAt)} WIB
                        {item.paymentType ? ` · Metode: ${item.paymentType}` : ""}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p
                        className="font-heading text-xl font-semibold tabular-nums"
                        style={{ color: "var(--color-primary)" }}
                      >
                        {formatRupiah(item.finalAmount)}
                      </p>
                      {item.discountAmount > 0 ? (
                        <p className="text-xs opacity-75 tabular-nums">
                          Potongan {formatRupiah(item.discountAmount)}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {item.status === "paid" ? (
                      <>
                        <Link
                          href={`/admin/${item.slug}`}
                          className="inline-flex min-h-11 items-center justify-center rounded-xl border px-3.5 text-xs font-semibold transition-colors hover:bg-[var(--color-secondary)]"
                          style={{
                            borderColor: "var(--color-primary)",
                            color: "var(--color-accent)",
                          }}
                        >
                          Kelola Undangan
                        </Link>
                        <Link
                          href={`/${item.slug}`}
                          target="_blank"
                          className="inline-flex min-h-11 items-center justify-center rounded-xl border px-3.5 text-xs font-medium transition-colors hover:bg-[var(--color-secondary)]"
                          style={{
                            borderColor:
                              "color-mix(in srgb, var(--color-primary) 30%, transparent)",
                          }}
                        >
                          Buka /{item.slug}
                        </Link>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleSyncMidtrans(item.orderId)}
                          className="inline-flex min-h-11 items-center justify-center rounded-xl border px-3.5 text-xs font-semibold transition-colors hover:bg-[var(--color-secondary)] disabled:opacity-60"
                          style={{
                            borderColor: "var(--color-primary)",
                            color: "var(--color-accent)",
                          }}
                        >
                          {isBusy ? "Memeriksa..." : "Sinkronkan Midtrans"}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            setConfirmActivateId(
                              confirmActivateId === item.orderId
                                ? null
                                : item.orderId
                            )
                          }
                          className="inline-flex min-h-11 items-center justify-center rounded-xl border px-3.5 text-xs font-medium transition-colors hover:bg-[var(--color-secondary)] disabled:opacity-60"
                          style={{
                            borderColor:
                              "color-mix(in srgb, var(--color-primary) 30%, transparent)",
                          }}
                        >
                          Aktivasi Manual
                        </button>
                      </>
                    )}

                    <a
                      href={waCustomerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border px-3.5 text-xs font-medium transition-colors hover:bg-[var(--color-secondary)]"
                      style={{
                        borderColor:
                          "color-mix(in srgb, var(--color-primary) 30%, transparent)",
                      }}
                    >
                      Chat WA Pemesan
                    </a>
                  </div>

                  {confirmActivateId === item.orderId ? (
                    <div
                      className="mt-3 flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      style={{
                        backgroundColor: "var(--color-primary-surface)",
                        borderColor: "var(--color-primary)",
                      }}
                    >
                      <p className="text-xs leading-relaxed">
                        Aktifkan undangan <strong>/{item.slug}</strong> sekarang
                        tanpa menunggu webhook Midtrans?
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmActivateId(null)}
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
                          onClick={() => void handleManualActivate(item.orderId)}
                          className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-xs font-semibold"
                          style={{
                            backgroundColor: "var(--color-primary)",
                            color: "var(--color-on-primary)",
                          }}
                        >
                          Ya, Aktifkan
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
