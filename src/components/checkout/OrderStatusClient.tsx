"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { PublicOrderStatusView } from "@/lib/orders";
import { formatRupiah } from "@/lib/platform-settings";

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

export function OrderStatusClient() {
  const [order, setOrder] = useState<PublicOrderStatusView | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const [lookupMode, setLookupMode] = useState<"orderId" | "slugEmail">(
    "orderId"
  );
  const [orderIdInput, setOrderIdInput] = useState("");
  const [slugInput, setSlugInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const fetchStatusByOrderId = useCallback(async (id: string) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(id.trim())}`,
        { cache: "no-store" }
      );
      const data = (await response.json()) as {
        order?: PublicOrderStatusView;
        error?: string;
      };
      if (!response.ok || !data.order) {
        setOrder(null);
        setLoadError(data.error ?? "Pesanan tidak ditemukan.");
        return;
      }
      setOrder(data.order);
    } catch {
      setLoadError("Gagal memeriksa status pesanan. Coba muat ulang.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idFromUrl = params.get("order_id")?.trim();
    if (idFromUrl) {
      const frame = requestAnimationFrame(() => {
        setOrderIdInput(idFromUrl);
        void fetchStatusByOrderId(idFromUrl);
      });
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [fetchStatusByOrderId]);

  useEffect(() => {
    if (!order || order.status !== "pending") {
      return undefined;
    }

    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (attempts > 12) {
        window.clearInterval(timer);
        return;
      }
      void fetchStatusByOrderId(order.orderId);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [order, fetchStatusByOrderId]);

  const handleLookup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearchError(null);
    setLoadError(null);

    const payload =
      lookupMode === "orderId"
        ? { orderId: orderIdInput.trim() }
        : { slug: slugInput.trim(), email: emailInput.trim() };

    setIsSearching(true);
    try {
      const response = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        order?: PublicOrderStatusView;
        error?: string;
      };
      if (!response.ok || !data.order) {
        setOrder(null);
        setSearchError(data.error ?? "Pesanan tidak ditemukan.");
        return;
      }
      setOrder(data.order);
      const url = new URL(window.location.href);
      url.searchParams.set("order_id", data.order.orderId);
      window.history.replaceState(null, "", url.toString());
    } catch {
      setSearchError("Tidak dapat terhubung ke server saat mencari pesanan.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleCopyAccessSummary = async () => {
    if (!order) {
      return;
    }
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://frameainvitation.my.id";
    const summary = [
      `Detail Undangan Framea (${order.label})`,
      `ID Pesanan: ${order.orderId}`,
      `Tautan Undangan: ${origin}/${order.slug}`,
      `Login Panel Edit: ${origin}/login?slug=${encodeURIComponent(order.slug)}`,
      `Slug: ${order.slug}`,
      `(Gunakan sandi yang Anda buat saat pemesanan)`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Abaikan bila clipboard tidak tersedia
    }
  };

  const inputStyle = {
    backgroundColor: "var(--color-background)",
    borderColor: "color-mix(in srgb, var(--color-primary) 36%, transparent)",
    color: "var(--color-text)",
  };

  return (
    <div className="space-y-6">
      {isLoading && !order ? (
        <div
          role="status"
          className="rounded-2xl border p-6 text-center text-sm opacity-80"
          style={{
            backgroundColor: "var(--color-secondary)",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 26%, transparent)",
          }}
        >
          Memeriksa status pembayaran Anda...
        </div>
      ) : null}

      {loadError ? (
        <div
          role="alert"
          className="rounded-2xl border p-5 text-sm"
          style={{
            backgroundColor: "var(--color-secondary)",
            borderColor: "var(--color-accent)",
            color: "var(--color-accent)",
          }}
        >
          {loadError}
        </div>
      ) : null}

      {order ? (
        <section
          aria-live="polite"
          className="rounded-2xl border p-6 sm:p-8"
          style={{
            backgroundColor: "var(--color-secondary)",
            borderColor:
              order.status === "paid"
                ? "var(--color-primary)"
                : "color-mix(in srgb, var(--color-primary) 34%, transparent)",
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span
                className="inline-block rounded-md px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor:
                    order.status === "paid"
                      ? "var(--color-primary)"
                      : "var(--color-primary-surface)",
                  color:
                    order.status === "paid"
                      ? "var(--color-on-primary)"
                      : "var(--color-accent)",
                }}
              >
                {order.status === "paid"
                  ? "Pembayaran Lunas · Undangan Aktif"
                  : order.status === "pending"
                    ? "Menunggu Pembayaran"
                    : order.status === "expired"
                      ? "Kedaluwarsa"
                      : "Pembayaran Dibatalkan / Gagal"}
              </span>
              <h2 className="font-heading mt-3 text-2xl font-semibold sm:text-3xl">
                {order.label}
              </h2>
              <p className="mt-1 font-mono text-xs opacity-75">
                ID Pesanan: {order.orderId}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs opacity-75">Total Pembayaran</p>
              <p
                className="font-heading text-2xl font-semibold tabular-nums"
                style={{ color: "var(--color-primary)" }}
              >
                {order.finalAmount === 0
                  ? "Gratis (Rp0)"
                  : formatRupiah(order.finalAmount)}
              </p>
              {order.referralCodeSnapshot ? (
                <p
                  className="text-xs font-medium"
                  style={{ color: "var(--color-accent)" }}
                >
                  Kode {order.referralCodeSnapshot} (-
                  {formatRupiah(order.discountAmount)})
                </p>
              ) : null}
            </div>
          </div>

          {order.status === "paid" ? (
            <div className="mt-6 space-y-5">
              <div
                className="rounded-xl border p-4 text-sm"
                style={{
                  backgroundColor: "var(--color-background)",
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 34%, transparent)",
                }}
              >
                <p
                  className="text-xs font-semibold"
                  style={{ color: "var(--color-accent)" }}
                >
                  Akses Undangan Anda Sudah Siap
                </p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className="opacity-75">Tautan Undangan Publik</dt>
                    <dd>
                      <Link
                        href={`/${order.slug}`}
                        target="_blank"
                        className="font-mono text-xs font-semibold underline underline-offset-4"
                        style={{ color: "var(--color-accent)" }}
                      >
                        /{order.slug}
                      </Link>
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className="opacity-75">Slug Login Pemilik</dt>
                    <dd className="font-mono text-xs font-semibold">
                      {order.slug}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className="opacity-75">Sandi</dt>
                    <dd className="text-xs opacity-80">
                      Gunakan sandi yang Anda buat saat checkout
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/login?slug=${encodeURIComponent(order.slug)}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl px-6 text-sm font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    color: "var(--color-on-primary)",
                  }}
                >
                  Login ke Panel Edit
                </Link>
                <Link
                  href={`/${order.slug}`}
                  target="_blank"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border px-5 text-sm font-medium transition-colors hover:bg-[var(--color-primary-surface)]"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 42%, transparent)",
                  }}
                >
                  Lihat Undangan
                </Link>
                <button
                  type="button"
                  onClick={() => void handleCopyAccessSummary()}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border px-4 text-xs font-semibold transition-colors hover:bg-[var(--color-primary-surface)]"
                  style={{
                    backgroundColor: "var(--color-primary-surface)",
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 30%, transparent)",
                    color: "var(--color-accent)",
                  }}
                >
                  {copiedSummary ? "Ringkasan Tersalin" : "Salin Detail Akses"}
                </button>
              </div>
            </div>
          ) : order.status === "pending" ? (
            <div className="mt-6 space-y-4">
              <p className="text-sm leading-relaxed opacity-85">
                Selesaikan pembayaran sebelum{" "}
                <strong>{formatDateTimeId(order.expiresAt)} WIB</strong> agar
                alamat <code className="font-mono text-xs">/{order.slug}</code>{" "}
                langsung aktif. Halaman ini otomatis memeriksa status setiap
                beberapa detik.
              </p>
              <div className="flex flex-wrap gap-3">
                {order.snapRedirectUrl ? (
                  <a
                    href={order.snapRedirectUrl}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl px-6 text-sm font-semibold transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: "var(--color-primary)",
                      color: "var(--color-on-primary)",
                    }}
                  >
                    Lanjutkan Pembayaran di Midtrans
                  </a>
                ) : null}
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => void fetchStatusByOrderId(order.orderId)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border px-5 text-sm font-medium transition-colors hover:bg-[var(--color-primary-surface)] disabled:opacity-60"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 40%, transparent)",
                  }}
                >
                  {isLoading ? "Memeriksa..." : "Periksa Status Sekarang"}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <p className="text-sm leading-relaxed opacity-85">
                Sesi pembayaran untuk pesanan ini sudah berakhir atau
                dibatalkan. Anda dapat membuat pesanan baru kapan saja.
              </p>
              <Link
                href="/pesan"
                className="inline-flex min-h-11 items-center justify-center rounded-xl px-6 text-sm font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--color-primary)",
                  color: "var(--color-on-primary)",
                }}
              >
                Buat Pesanan Baru
              </Link>
            </div>
          )}
        </section>
      ) : null}

      {/* Self-service Order Lookup Form */}
      <section
        aria-labelledby="judul-cek-pesanan"
        className="rounded-2xl border p-5 sm:p-6"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 26%, transparent)",
        }}
      >
        <h2
          id="judul-cek-pesanan"
          className="font-heading text-xl font-semibold"
        >
          Cari Status Pesanan Anda
        </h2>
        <p className="mt-1 text-xs leading-relaxed opacity-75">
          Tab browser tertutup setelah bayar QRIS? Cek ulang status pembayaran
          dan tautan undangan Anda di sini.
        </p>

        <div
          role="group"
          aria-label="Mode pencarian pesanan"
          className="mt-4 inline-flex rounded-xl border p-1"
          style={{
            backgroundColor: "var(--color-background)",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 24%, transparent)",
          }}
        >
          <button
            type="button"
            aria-pressed={lookupMode === "orderId"}
            onClick={() => {
              setLookupMode("orderId");
              setSearchError(null);
            }}
            className="min-h-11 rounded-lg px-4 text-xs font-semibold transition-colors"
            style={{
              backgroundColor:
                lookupMode === "orderId"
                  ? "var(--color-primary)"
                  : "transparent",
              color:
                lookupMode === "orderId"
                  ? "var(--color-on-primary)"
                  : "var(--color-text)",
            }}
          >
            Pakai ID Pesanan
          </button>
          <button
            type="button"
            aria-pressed={lookupMode === "slugEmail"}
            onClick={() => {
              setLookupMode("slugEmail");
              setSearchError(null);
            }}
            className="min-h-11 rounded-lg px-4 text-xs font-semibold transition-colors"
            style={{
              backgroundColor:
                lookupMode === "slugEmail"
                  ? "var(--color-primary)"
                  : "transparent",
              color:
                lookupMode === "slugEmail"
                  ? "var(--color-on-primary)"
                  : "var(--color-text)",
            }}
          >
            Pakai Slug &amp; Email
          </button>
        </div>

        <form onSubmit={handleLookup} noValidate className="mt-4 space-y-4">
          {lookupMode === "orderId" ? (
            <div>
              <label
                htmlFor="lookup-order-id"
                className="block text-sm font-medium"
              >
                ID Pesanan
              </label>
              <input
                id="lookup-order-id"
                type="text"
                required
                placeholder="Contoh: FRM-20261130-A1B2C3"
                value={orderIdInput}
                onChange={(event) => setOrderIdInput(event.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 font-mono text-sm uppercase"
                style={inputStyle}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="lookup-slug"
                  className="block text-sm font-medium"
                >
                  Slug Undangan
                </label>
                <input
                  id="lookup-slug"
                  type="text"
                  required
                  placeholder="nama-pasangan"
                  value={slugInput}
                  onChange={(event) => setSlugInput(event.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  style={inputStyle}
                />
              </div>
              <div>
                <label
                  htmlFor="lookup-email"
                  className="block text-sm font-medium"
                >
                  Email Pemesan
                </label>
                <input
                  id="lookup-email"
                  type="email"
                  required
                  placeholder="email@contoh.com"
                  value={emailInput}
                  onChange={(event) => setEmailInput(event.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  style={inputStyle}
                />
              </div>
            </div>
          )}

          {searchError ? (
            <p
              role="alert"
              className="text-xs font-medium"
              style={{ color: "var(--color-accent)" }}
            >
              {searchError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSearching}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border px-6 text-sm font-semibold transition-colors hover:bg-[var(--color-primary-surface)] disabled:opacity-60"
            style={{
              backgroundColor: "var(--color-primary-surface)",
              borderColor: "var(--color-primary)",
              color: "var(--color-accent)",
            }}
          >
            {isSearching ? "Mencari..." : "Cek Status Pesanan"}
          </button>
        </form>
      </section>
    </div>
  );
}
