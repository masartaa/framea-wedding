"use client";

import { useState, type FormEvent } from "react";
import type { StoredPlatformSettings } from "@/db/schema";
import { SITE_ORIGIN } from "@/lib/marketing";
import {
  formatRupiah,
  toPlatformPricingView,
} from "@/lib/platform-settings";

interface PricingSettingsManagerProps {
  initialSettings: StoredPlatformSettings;
  midtransConfigured: boolean;
  midtransIsProduction: boolean;
}

export function PricingSettingsManager({
  initialSettings,
  midtransConfigured,
  midtransIsProduction,
}: PricingSettingsManagerProps) {
  const [originalPrice, setOriginalPrice] = useState(
    String(initialSettings.originalPrice)
  );
  const [promoPrice, setPromoPrice] = useState(
    String(initialSettings.promoPrice)
  );
  const [promoLabel, setPromoLabel] = useState(initialSettings.promoLabel);
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialSettings.whatsappNumber
  );
  const [paymentChannelMode, setPaymentChannelMode] = useState<
    "all" | "qris_ewallet"
  >(initialSettings.paymentChannelMode);
  const [checkoutEnabled, setCheckoutEnabled] = useState(
    initialSettings.checkoutEnabled
  );

  const [isSaving, setIsSaving] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const parsedOriginal = Number.parseInt(originalPrice, 10);
  const parsedPromo = Number.parseInt(promoPrice, 10);
  const previewView = toPlatformPricingView({
    originalPrice: Number.isFinite(parsedOriginal) ? parsedOriginal : 110000,
    promoPrice: Number.isFinite(parsedPromo) ? parsedPromo : 47000,
    promoLabel: promoLabel || "Harga promo saat ini",
    whatsappNumber: whatsappNumber || initialSettings.whatsappNumber,
    paymentChannelMode,
    checkoutEnabled,
  });

  const webhookUrl = `${SITE_ORIGIN}/api/midtrans/webhook`;

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopiedWebhook(true);
      window.setTimeout(() => setCopiedWebhook(false), 2200);
    } catch {
      // Abaikan bila clipboard tidak didukung
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);
    setIsSaving(true);

    try {
      const response = await fetch("/api/admin/pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalPrice: Number.parseInt(originalPrice, 10),
          promoPrice: Number.parseInt(promoPrice, 10),
          promoLabel: promoLabel.trim(),
          whatsappNumber: whatsappNumber.trim(),
          paymentChannelMode,
          checkoutEnabled,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        settings?: StoredPlatformSettings;
        error?: string;
      };

      if (!response.ok || !data.ok || !data.settings) {
        setStatusMessage({
          type: "error",
          text: data.error ?? "Gagal menyimpan pengaturan toko.",
        });
        return;
      }

      setOriginalPrice(String(data.settings.originalPrice));
      setPromoPrice(String(data.settings.promoPrice));
      setPromoLabel(data.settings.promoLabel);
      setWhatsappNumber(data.settings.whatsappNumber);
      setPaymentChannelMode(data.settings.paymentChannelMode);
      setCheckoutEnabled(data.settings.checkoutEnabled);
      setStatusMessage({
        type: "success",
        text: "Pengaturan harga & toko berhasil disimpan dan langsung tayang di beranda serta halaman checkout.",
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Tidak dapat terhubung ke server.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const inputStyle = {
    backgroundColor: "var(--color-background)",
    borderColor: "color-mix(in srgb, var(--color-primary) 36%, transparent)",
    color: "var(--color-text)",
  };

  return (
    <div className="space-y-6">
      {/* Midtrans Connection & Webhook Card */}
      <section
        aria-labelledby="judul-status-midtrans"
        className="rounded-2xl border p-5 sm:p-6"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 30%, transparent)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="judul-status-midtrans"
              className="font-heading text-lg font-semibold"
            >
              Status Koneksi Midtrans
            </h2>
            <p className="mt-0.5 text-xs opacity-75">
              Atur <code className="font-mono">MIDTRANS_SERVER_KEY</code>,{" "}
              <code className="font-mono">MIDTRANS_SIGNATURE_SECRET_KEY</code>,
              dan <code className="font-mono">MIDTRANS_IS_PRODUCTION</code> di
              Vercel Environment Variables.
            </p>
          </div>
          <span
            className="rounded-md px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: midtransConfigured
                ? "var(--color-primary)"
                : "var(--color-primary-surface)",
              color: midtransConfigured
                ? "var(--color-on-primary)"
                : "var(--color-accent)",
            }}
          >
            {!midtransConfigured
              ? "Belum Dikonfigurasi"
              : midtransIsProduction
                ? "Production Aktif"
                : "Sandbox (Uji Coba) Aktif"}
          </span>
        </div>

        <div
          className="mt-4 flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between"
          style={{
            backgroundColor: "var(--color-background)",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 24%, transparent)",
          }}
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold opacity-75">
              Payment Notification URL (Webhook Midtrans)
            </p>
            <p className="mt-0.5 truncate font-mono text-xs">{webhookUrl}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyWebhook()}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border px-4 text-xs font-semibold transition-colors hover:bg-[var(--color-primary-surface)]"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 38%, transparent)",
              color: "var(--color-accent)",
            }}
          >
            {copiedWebhook ? "URL Tersalin" : "Salin URL Webhook"}
          </button>
        </div>
      </section>

      {/* Store Pricing & Checkout Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border p-5 sm:p-6"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 26%, transparent)",
        }}
      >
        <h2 className="font-heading text-xl font-semibold">
          Pengaturan Harga &amp; Toko
        </h2>
        <p className="mt-1 text-xs opacity-75">
          Perubahan harga di sini otomatis memperbarui beranda, halaman
          checkout, syarat ketentuan, dan nominal tagihan Midtrans.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="store-original-price"
              className="block text-sm font-medium"
            >
              Harga Normal (Rp)
            </label>
            <input
              id="store-original-price"
              type="number"
              min={1000}
              step={1000}
              required
              value={originalPrice}
              onChange={(event) => setOriginalPrice(event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums"
              style={inputStyle}
            />
          </div>

          <div>
            <label
              htmlFor="store-promo-price"
              className="block text-sm font-medium"
            >
              Harga Jual / Promo (Rp)
            </label>
            <input
              id="store-promo-price"
              type="number"
              min={1000}
              step={1000}
              required
              value={promoPrice}
              onChange={(event) => setPromoPrice(event.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums"
              style={inputStyle}
            />
          </div>
        </div>

        {/* Live Price Preview */}
        <div
          className="mt-4 rounded-xl border p-4"
          style={{
            backgroundColor: "var(--color-primary-surface)",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 30%, transparent)",
          }}
        >
          <p
            className="text-xs font-semibold"
            style={{ color: "var(--color-accent)" }}
          >
            Pratinjau Tampilan Harga: {previewView.promoLabel}
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
            <span
              className="font-heading text-2xl font-semibold tabular-nums"
              style={{ color: "var(--color-primary)" }}
            >
              {formatRupiah(previewView.promoPrice)}
            </span>
            {previewView.hasDiscount ? (
              <>
                <del className="text-sm opacity-75 tabular-nums">
                  {previewView.originalFormatted}
                </del>
                <span
                  className="rounded-md px-2 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--color-background)",
                    color: "var(--color-accent)",
                  }}
                >
                  {previewView.discountPercentLabel} · Hemat{" "}
                  {previewView.savingsFormatted}
                </span>
              </>
            ) : null}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="store-promo-label"
              className="block text-sm font-medium"
            >
              Label Promo
            </label>
            <input
              id="store-promo-label"
              type="text"
              maxLength={60}
              required
              value={promoLabel}
              onChange={(event) => setPromoLabel(event.target.value)}
              placeholder="Harga promo saat ini"
              className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={inputStyle}
            />
          </div>

          <div>
            <label
              htmlFor="store-whatsapp"
              className="block text-sm font-medium"
            >
              Nomor WhatsApp Layanan
            </label>
            <input
              id="store-whatsapp"
              type="tel"
              maxLength={25}
              required
              value={whatsappNumber}
              onChange={(event) => setWhatsappNumber(event.target.value)}
              placeholder="6285833223244"
              className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={inputStyle}
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="store-payment-mode"
              className="block text-sm font-medium"
            >
              Metode Pembayaran Midtrans
            </label>
            <select
              id="store-payment-mode"
              value={paymentChannelMode}
              onChange={(event) =>
                setPaymentChannelMode(
                  event.target.value as "all" | "qris_ewallet"
                )
              }
              className="mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={inputStyle}
            >
              <option value="all">
                Semua Metode Aktif (QRIS, E-Wallet, Virtual Account)
              </option>
              <option value="qris_ewallet">
                QRIS &amp; E-Wallet Saja (Biaya admin paling hemat)
              </option>
            </select>
          </div>

          <div className="flex items-end">
            <label
              className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5"
              style={inputStyle}
            >
              <span className="text-sm font-medium">
                Buka Checkout Mandiri (/pesan)
              </span>
              <input
                type="checkbox"
                checked={checkoutEnabled}
                onChange={(event) => setCheckoutEnabled(event.target.checked)}
                className="h-5 w-5 accent-[var(--color-primary)]"
              />
            </label>
          </div>
        </div>

        {statusMessage ? (
          <div
            role={statusMessage.type === "error" ? "alert" : "status"}
            className="mt-5 rounded-xl border px-4 py-3 text-xs font-medium"
            style={{
              backgroundColor: "var(--color-primary-surface)",
              borderColor: "var(--color-primary)",
              color:
                statusMessage.type === "error"
                  ? "var(--color-accent)"
                  : "var(--color-text)",
            }}
          >
            {statusMessage.text}
          </div>
        ) : null}

        <div className="mt-6">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-11 items-center justify-center rounded-xl px-6 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--color-on-primary)",
            }}
          >
            {isSaving ? "Menyimpan..." : "Simpan Pengaturan Toko"}
          </button>
        </div>
      </form>
    </div>
  );
}
