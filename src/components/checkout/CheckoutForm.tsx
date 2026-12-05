"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { normalizeInvitationSlug } from "@/lib/invitation-slug";
import {
  buildWhatsAppLinkWithNumber,
  formatRupiah,
  type PlatformPricingView,
} from "@/lib/platform-settings";
import {
  TEMPLATE_BUNDLES,
  type TemplateBundleDefinition,
  type TemplateBundleId,
} from "@/lib/theme-presets";

interface CheckoutFormProps {
  pricing: PlatformPricingView;
  templateBundles?: ReadonlyArray<TemplateBundleDefinition>;
  midtransReady: boolean;
  isMidtransProduction: boolean;
}

interface AppliedReferral {
  code: string;
  partnerName: string;
  discountAmount: number;
  finalAmount: number;
  summaryLabel: string;
}

export function CheckoutForm({
  pricing,
  templateBundles = TEMPLATE_BUNDLES,
  midtransReady,
  isMidtransProduction,
}: CheckoutFormProps) {
  const bundles =
    templateBundles.length > 0 ? templateBundles : TEMPLATE_BUNDLES;
  const [templateId, setTemplateId] =
    useState<TemplateBundleId>("amplop-klasik");
  const [groomNickname, setGroomNickname] = useState("");
  const [brideNickname, setBrideNickname] = useState("");
  const [slug, setSlug] = useState("");
  const [hasCustomSlug, setHasCustomSlug] = useState(false);
  const [slugCheckState, setSlugCheckState] = useState<{
    status: "idle" | "checking" | "available" | "unavailable";
    message: string;
  }>({ status: "idle", message: "" });

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [website, setWebsite] = useState("");

  const [referralInput, setReferralInput] = useState("");
  const [isValidatingReferral, setIsValidatingReferral] = useState(false);
  const [referralError, setReferralError] = useState<string | null>(null);
  const [appliedReferral, setAppliedReferral] =
    useState<AppliedReferral | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromTemplate = params.get("template");
    const fromRef = params.get("ref") ?? params.get("kode");
    if (fromTemplate && bundles.some((bundle) => bundle.id === fromTemplate)) {
      const frame = requestAnimationFrame(() => {
        setTemplateId(fromTemplate);
      });
      return () => cancelAnimationFrame(frame);
    }
    if (fromRef?.trim()) {
      const frame = requestAnimationFrame(() => {
        setReferralInput(fromRef.trim().toUpperCase());
      });
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [bundles]);

  const selectedTemplate =
    bundles.find((item) => item.id === templateId) ?? bundles[0];

  const handleNicknameChange = (which: "groom" | "bride", nextValue: string) => {
    const nextGroom = which === "groom" ? nextValue : groomNickname;
    const nextBride = which === "bride" ? nextValue : brideNickname;
    if (which === "groom") {
      setGroomNickname(nextValue);
    } else {
      setBrideNickname(nextValue);
    }

    if (!hasCustomSlug) {
      const combined = [nextGroom.trim(), nextBride.trim()]
        .filter(Boolean)
        .join("-");
      const suggested = normalizeInvitationSlug(combined);
      setSlug(suggested);
      setSlugCheckState({ status: "idle", message: "" });
    }
  };

  const checkSlug = async (rawValue: string) => {
    const normalized = normalizeInvitationSlug(rawValue);
    if (!normalized) {
      setSlugCheckState({ status: "idle", message: "" });
      return;
    }

    setSlug(normalized);
    setSlugCheckState({
      status: "checking",
      message: "Memeriksa ketersediaan alamat...",
    });

    try {
      const response = await fetch(
        `/api/orders/check-slug?slug=${encodeURIComponent(normalized)}`,
        { cache: "no-store" }
      );
      const data = (await response.json()) as {
        available?: boolean;
        normalizedSlug?: string;
        reason?: string;
      };

      if (data.available) {
        setSlugCheckState({
          status: "available",
          message: `Alamat /${data.normalizedSlug ?? normalized} tersedia.`,
        });
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next.slug;
          return next;
        });
      } else {
        setSlugCheckState({
          status: "unavailable",
          message: data.reason ?? "Alamat slug tidak tersedia.",
        });
      }
    } catch {
      setSlugCheckState({
        status: "idle",
        message: "Gagal memeriksa slug. Coba lagi.",
      });
    }
  };

  const handleApplyReferral = async () => {
    const cleaned = referralInput.trim();
    if (!cleaned) {
      setReferralError("Masukkan kode referal terlebih dahulu.");
      return;
    }

    setReferralError(null);
    setIsValidatingReferral(true);
    try {
      const response = await fetch("/api/orders/validate-referral", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleaned }),
      });
      const data = (await response.json()) as {
        valid?: boolean;
        error?: string;
        referral?: AppliedReferral;
      };

      if (!response.ok || !data.valid || !data.referral) {
        setAppliedReferral(null);
        setReferralError(data.error ?? "Kode referal tidak dapat digunakan.");
        return;
      }

      setAppliedReferral(data.referral);
      setReferralInput(data.referral.code);
      setReferralError(null);
    } catch {
      setReferralError("Tidak dapat memverifikasi kode referal saat ini.");
    } finally {
      setIsValidatingReferral(false);
    }
  };

  const handleRemoveReferral = () => {
    setAppliedReferral(null);
    setReferralInput("");
    setReferralError(null);
  };

  const finalAmount = appliedReferral
    ? appliedReferral.finalAmount
    : pricing.promoPrice;
  const effectiveFinalAmount =
    finalAmount > 0 && finalAmount < 1000 ? 1000 : finalAmount;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const nextErrors: Record<string, string> = {};
    if (!groomNickname.trim()) {
      nextErrors.groomNickname = "Nama panggilan mempelai pria wajib diisi.";
    }
    if (!brideNickname.trim()) {
      nextErrors.brideNickname = "Nama panggilan mempelai wanita wajib diisi.";
    }
    if (normalizeInvitationSlug(slug).length < 2) {
      nextErrors.slug = "Alamat slug minimal 2 karakter.";
    }
    if (password.trim().length < 6) {
      nextErrors.password = "Sandi panel pemilik minimal 6 karakter.";
    }
    if (customerName.trim().length < 2) {
      nextErrors.customerName = "Nama pemesan wajib diisi.";
    }
    if (!customerEmail.trim() || !customerEmail.includes("@")) {
      nextErrors.customerEmail = "Masukkan alamat email yang valid.";
    }
    if (customerPhone.replace(/\D/g, "").length < 9) {
      nextErrors.customerPhone = "Masukkan nomor WhatsApp aktif.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setFormError("Mohon lengkapi bagian formulir yang ditandai.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groomNickname: groomNickname.trim(),
          brideNickname: brideNickname.trim(),
          slug: normalizeInvitationSlug(slug),
          password: password.trim(),
          templateId,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: customerPhone.trim(),
          referralCode: appliedReferral?.code ?? "",
          website,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
        redirectUrl?: string;
        orderId?: string;
      };

      if (!response.ok || !data.ok || !data.redirectUrl) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(
          data.error ?? "Gagal memproses pesanan. Mohon coba kembali."
        );
        return;
      }

      window.location.href = data.redirectUrl;
    } catch {
      setFormError(
        "Tidak dapat terhubung ke server. Periksa koneksi internet Anda."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappFallbackUrl = buildWhatsAppLinkWithNumber(
    pricing.whatsappNumber,
    `Halo Framea, saya ingin memesan undangan pernikahan digital dengan template "${selectedTemplate.name}" (${pricing.promoFormatted}).`
  );

  if (!pricing.checkoutEnabled) {
    return (
      <section
        className="mx-auto max-w-xl rounded-2xl border p-6 text-center sm:p-8"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 34%, transparent)",
        }}
      >
        <p
          className="text-xs font-semibold"
          style={{ color: "var(--color-accent)" }}
        >
          Checkout Mandiri Sementara Ditutup
        </p>
        <h1 className="font-heading mt-2 text-2xl font-semibold sm:text-3xl">
          Pemesanan dialihkan ke WhatsApp
        </h1>
        <p className="mt-3 text-sm leading-relaxed opacity-80">
          Saat ini pembayaran otomatis sedang dalam pemeliharaan singkat. Anda
          tetap dapat memesan undangan langsung melalui tim kami di WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={whatsappFallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-xl px-6 text-sm font-semibold transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--color-on-primary)",
            }}
          >
            Pesan via WhatsApp
          </a>
          <Link
            href="/pesan/status"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border px-5 text-sm font-medium transition-colors hover:bg-[var(--color-primary-surface)]"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 40%, transparent)",
            }}
          >
            Cek Status Pesanan
          </Link>
        </div>
      </section>
    );
  }

  const inputClassName =
    "mt-1.5 min-h-11 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors";
  const inputStyle = {
    backgroundColor: "var(--color-background)",
    borderColor: "color-mix(in srgb, var(--color-primary) 36%, transparent)",
    color: "var(--color-text)",
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8"
    >
      {/* Honeypot */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="checkout-website">Website</label>
        <input
          id="checkout-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <div className="space-y-6 lg:col-span-7">
        {/* Step 1: Choose Template */}
        <section
          aria-labelledby="checkout-step-template"
          className="rounded-2xl border p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)] sm:p-6"
          style={{
            backgroundColor: "var(--color-primary-surface)",
            borderColor: "var(--color-primary-border)",
          }}
        >
          <p
            className="text-xs font-semibold"
            style={{ color: "var(--color-accent)" }}
          >
            Langkah 1 dari 3
          </p>
          <h2
            id="checkout-step-template"
            className="font-heading mt-1 text-xl font-semibold"
          >
            Pilih Template Awal
          </h2>
          <p className="mt-1 text-xs leading-relaxed opacity-75">
            Template masih bisa diganti kapan saja di panel pemilik setelah
            undangan aktif.
          </p>

          <div
            role="radiogroup"
            aria-label="Pilihan template undangan"
            className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
          >
            {bundles.map((bundle) => {
              const isSelected = bundle.id === templateId;
              return (
                <button
                  key={bundle.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setTemplateId(bundle.id)}
                  className="flex min-h-11 items-center gap-3 rounded-xl border p-3 text-left transition-colors hover:bg-[var(--color-secondary)]"
                  style={{
                    backgroundColor: isSelected
                      ? "var(--color-secondary)"
                      : "var(--color-background)",
                    borderColor: isSelected
                      ? "var(--color-primary)"
                      : "var(--color-primary-border)",
                    borderWidth: isSelected ? "2px" : "1px",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold"
                    style={{
                      backgroundColor: bundle.theme.colors.background,
                      borderColor: bundle.theme.colors.primary,
                      color: bundle.theme.colors.text,
                    }}
                  >
                    P&amp;W
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">
                      {bundle.name}
                    </span>
                    <span className="block truncate text-xs opacity-75">
                      {bundle.category}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Couple & Access */}
        <section
          aria-labelledby="checkout-step-access"
          className="rounded-2xl border p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)] sm:p-6"
          style={{
            backgroundColor: "var(--color-primary-surface)",
            borderColor: "var(--color-primary-border)",
          }}
        >
          <p
            className="text-xs font-semibold"
            style={{ color: "var(--color-accent)" }}
          >
            Langkah 2 dari 3
          </p>
          <h2
            id="checkout-step-access"
            className="font-heading mt-1 text-xl font-semibold"
          >
            Alamat Undangan &amp; Sandi Pemilik
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="order-groom"
                className="block text-sm font-medium"
              >
                Nama Panggilan Pria
              </label>
              <input
                id="order-groom"
                type="text"
                required
                maxLength={40}
                placeholder="Nama panggilan pria"
                value={groomNickname}
                aria-invalid={fieldErrors.groomNickname ? true : undefined}
                onChange={(event) =>
                  handleNicknameChange("groom", event.target.value)
                }
                className={inputClassName}
                style={inputStyle}
              />
              {fieldErrors.groomNickname ? (
                <p
                  role="alert"
                  className="mt-1 text-xs font-medium"
                  style={{ color: "var(--color-accent)" }}
                >
                  {fieldErrors.groomNickname}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="order-bride"
                className="block text-sm font-medium"
              >
                Nama Panggilan Wanita
              </label>
              <input
                id="order-bride"
                type="text"
                required
                maxLength={40}
                placeholder="Nama panggilan wanita"
                value={brideNickname}
                aria-invalid={fieldErrors.brideNickname ? true : undefined}
                onChange={(event) =>
                  handleNicknameChange("bride", event.target.value)
                }
                className={inputClassName}
                style={inputStyle}
              />
              {fieldErrors.brideNickname ? (
                <p
                  role="alert"
                  className="mt-1 text-xs font-medium"
                  style={{ color: "var(--color-accent)" }}
                >
                  {fieldErrors.brideNickname}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="order-slug" className="block text-sm font-medium">
              Alamat Tautan Undangan (Slug)
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <div
                className="flex min-h-11 flex-1 items-center rounded-xl border px-3"
                style={inputStyle}
              >
                <span className="shrink-0 text-xs opacity-75">
                  frameainvitation.my.id/
                </span>
                <input
                  id="order-slug"
                  type="text"
                  required
                  maxLength={80}
                  placeholder="nama-pasangan"
                  value={slug}
                  aria-invalid={fieldErrors.slug ? true : undefined}
                  onChange={(event) => {
                    setHasCustomSlug(true);
                    setSlug(event.target.value);
                    setSlugCheckState({ status: "idle", message: "" });
                  }}
                  onBlur={() => void checkSlug(slug)}
                  className="min-w-0 flex-1 bg-transparent py-2 pl-0.5 text-sm font-medium"
                />
              </div>
              <button
                type="button"
                onClick={() => void checkSlug(slug)}
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border px-4 text-xs font-semibold transition-colors hover:bg-[var(--color-primary-surface)]"
                style={{
                  backgroundColor: "var(--color-background)",
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 42%, transparent)",
                  color: "var(--color-accent)",
                }}
              >
                Cek Alamat
              </button>
            </div>
            {slugCheckState.message ? (
              <p
                className="mt-1.5 text-xs font-medium"
                style={{
                  color:
                    slugCheckState.status === "available"
                      ? "var(--color-accent)"
                      : "var(--color-text)",
                }}
              >
                {slugCheckState.message}
              </p>
            ) : null}
            {fieldErrors.slug ? (
              <p
                role="alert"
                className="mt-1 text-xs font-medium"
                style={{ color: "var(--color-accent)" }}
              >
                {fieldErrors.slug}
              </p>
            ) : null}
          </div>

          <div className="mt-4">
            <label
              htmlFor="order-password"
              className="block text-sm font-medium"
            >
              Buat Sandi Panel Pemilik
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="order-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                maxLength={120}
                placeholder="Minimal 6 karakter"
                value={password}
                aria-invalid={fieldErrors.password ? true : undefined}
                onChange={(event) => setPassword(event.target.value)}
                className="min-h-11 min-w-0 flex-1 rounded-xl border px-3.5 py-2.5 text-sm"
                style={inputStyle}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border px-4 text-xs font-medium transition-colors hover:bg-[var(--color-primary-surface)]"
                style={{
                  backgroundColor: "var(--color-background)",
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 36%, transparent)",
                }}
              >
                {showPassword ? "Sembunyikan" : "Lihat"}
              </button>
            </div>
            <p className="mt-1.5 text-xs opacity-75">
              Simpan slug dan sandi ini untuk login dan mengedit undangan setelah
              pembayaran berhasil.
            </p>
            {fieldErrors.password ? (
              <p
                role="alert"
                className="mt-1 text-xs font-medium"
                style={{ color: "var(--color-accent)" }}
              >
                {fieldErrors.password}
              </p>
            ) : null}
          </div>
        </section>

        {/* Step 3: Contact Info */}
        <section
          aria-labelledby="checkout-step-contact"
          className="rounded-2xl border p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)] sm:p-6"
          style={{
            backgroundColor: "var(--color-primary-surface)",
            borderColor: "var(--color-primary-border)",
          }}
        >
          <p
            className="text-xs font-semibold"
            style={{ color: "var(--color-accent)" }}
          >
            Langkah 3 dari 3
          </p>
          <h2
            id="checkout-step-contact"
            className="font-heading mt-1 text-xl font-semibold"
          >
            Data Pemesan
          </h2>
          <p className="mt-1 text-xs leading-relaxed opacity-75">
            Digunakan untuk bukti transaksi Midtrans dan pengecekan ulang status
            pesanan.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="order-customer-name"
                className="block text-sm font-medium"
              >
                Nama Lengkap Pemesan
              </label>
              <input
                id="order-customer-name"
                type="text"
                required
                maxLength={120}
                placeholder="Nama lengkap Anda"
                value={customerName}
                aria-invalid={fieldErrors.customerName ? true : undefined}
                onChange={(event) => setCustomerName(event.target.value)}
                className={inputClassName}
                style={inputStyle}
              />
              {fieldErrors.customerName ? (
                <p
                  role="alert"
                  className="mt-1 text-xs font-medium"
                  style={{ color: "var(--color-accent)" }}
                >
                  {fieldErrors.customerName}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="order-email"
                  className="block text-sm font-medium"
                >
                  Alamat Email
                </label>
                <input
                  id="order-email"
                  type="email"
                  required
                  maxLength={160}
                  placeholder="email@contoh.com"
                  value={customerEmail}
                  aria-invalid={fieldErrors.customerEmail ? true : undefined}
                  onChange={(event) => setCustomerEmail(event.target.value)}
                  className={inputClassName}
                  style={inputStyle}
                />
                {fieldErrors.customerEmail ? (
                  <p
                    role="alert"
                    className="mt-1 text-xs font-medium"
                    style={{ color: "var(--color-accent)" }}
                  >
                    {fieldErrors.customerEmail}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="order-phone"
                  className="block text-sm font-medium"
                >
                  Nomor WhatsApp
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  required
                  maxLength={30}
                  placeholder="08xxxxxxxxxx"
                  value={customerPhone}
                  aria-invalid={fieldErrors.customerPhone ? true : undefined}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                  className={inputClassName}
                  style={inputStyle}
                />
                {fieldErrors.customerPhone ? (
                  <p
                    role="alert"
                    className="mt-1 text-xs font-medium"
                    style={{ color: "var(--color-accent)" }}
                  >
                    {fieldErrors.customerPhone}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Sticky Order Summary & Referral Box */}
      <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-5">
        <div
          className="rounded-2xl border p-5 shadow-[0_2px_8px_rgba(28,25,23,0.05)] sm:p-6"
          style={{
            backgroundColor: "var(--color-primary-surface)",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 38%, transparent)",
          }}
        >
          <h2 className="font-heading text-xl font-semibold">
            Ringkasan Pesanan
          </h2>

          <dl
            className="mt-4 space-y-2.5 border-y py-4 text-sm"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 20%, transparent)",
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <dt className="opacity-75">Paket</dt>
              <dd className="font-medium">Undangan Digital Framea</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="opacity-75">Template</dt>
              <dd className="font-medium">{selectedTemplate.name}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="opacity-75">Tautan</dt>
              <dd className="truncate font-mono text-xs">
                /{normalizeInvitationSlug(slug) || "slug-anda"}
              </dd>
            </div>
          </dl>

          {/* Referral / Promo Code Input */}
          <div className="mt-4">
            <label
              htmlFor="order-referral"
              className="block text-xs font-semibold"
              style={{ color: "var(--color-accent)" }}
            >
              Punya Kode Referal atau Diskon?
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="order-referral"
                type="text"
                maxLength={40}
                placeholder="Masukkan kode (opsional)"
                value={referralInput}
                disabled={Boolean(appliedReferral)}
                onChange={(event) =>
                  setReferralInput(event.target.value.toUpperCase())
                }
                className="min-h-11 min-w-0 flex-1 rounded-xl border px-3 text-sm font-mono uppercase disabled:opacity-70"
                style={inputStyle}
              />
              {appliedReferral ? (
                <button
                  type="button"
                  onClick={handleRemoveReferral}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border px-4 text-xs font-semibold transition-colors hover:bg-[var(--color-primary-surface)]"
                  style={{
                    backgroundColor: "var(--color-background)",
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 40%, transparent)",
                  }}
                >
                  Hapus
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isValidatingReferral}
                  onClick={() => void handleApplyReferral()}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border px-4 text-xs font-semibold transition-colors hover:bg-[var(--color-primary-surface)] disabled:opacity-60"
                  style={{
                    backgroundColor: "var(--color-primary-surface)",
                    borderColor: "var(--color-primary)",
                    color: "var(--color-accent)",
                  }}
                >
                  {isValidatingReferral ? "Cek..." : "Terapkan"}
                </button>
              )}
            </div>
            {appliedReferral ? (
              <p
                className="mt-1.5 text-xs font-medium"
                style={{ color: "var(--color-accent)" }}
              >
                Kode {appliedReferral.code} aktif:{" "}
                {appliedReferral.summaryLabel}
              </p>
            ) : null}
            {referralError ? (
              <p
                role="alert"
                className="mt-1.5 text-xs font-medium"
                style={{ color: "var(--color-accent)" }}
              >
                {referralError}
              </p>
            ) : null}
          </div>

          {/* Price Breakdown */}
          <dl
            className="mt-5 space-y-2 border-t pt-4 text-sm"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 20%, transparent)",
            }}
          >
            {pricing.hasDiscount ? (
              <div className="flex items-center justify-between text-xs opacity-75">
                <dt>Harga Normal</dt>
                <dd>
                  <del>{pricing.originalFormatted}</del>
                </dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <dt className="opacity-80">{pricing.promoLabel}</dt>
              <dd className="font-medium tabular-nums">
                {pricing.promoFormatted}
              </dd>
            </div>
            {appliedReferral ? (
              <div
                className="flex items-center justify-between text-xs font-semibold"
                style={{ color: "var(--color-accent)" }}
              >
                <dt>Diskon Kode ({appliedReferral.code})</dt>
                <dd className="tabular-nums">
                  -{formatRupiah(appliedReferral.discountAmount)}
                </dd>
              </div>
            ) : null}
            <div
              className="flex items-baseline justify-between border-t pt-3"
              style={{
                borderColor:
                  "color-mix(in srgb, var(--color-primary) 24%, transparent)",
              }}
            >
              <dt className="text-sm font-semibold">Total Bayar</dt>
              <dd
                className="font-heading text-2xl font-semibold tabular-nums"
                style={{ color: "var(--color-primary)" }}
              >
                {effectiveFinalAmount === 0
                  ? "Gratis (Rp0)"
                  : formatRupiah(effectiveFinalAmount)}
              </dd>
            </div>
          </dl>

          {!midtransReady && effectiveFinalAmount > 0 ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border p-3.5 text-xs leading-relaxed"
              style={{
                backgroundColor: "var(--color-background)",
                borderColor: "var(--color-primary)",
              }}
            >
              Pembayaran Midtrans belum diaktifkan di server. Anda tetap dapat
              memesan melalui{" "}
              <a
                href={whatsappFallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-4"
                style={{ color: "var(--color-accent)" }}
              >
                WhatsApp resmi Framea
              </a>
              .
            </div>
          ) : null}

          {midtransReady && !isMidtransProduction && effectiveFinalAmount > 0 ? (
            <p
              className="mt-4 rounded-xl border px-3 py-2 text-xs opacity-85"
              style={{
                backgroundColor: "var(--color-primary-surface)",
                borderColor:
                  "color-mix(in srgb, var(--color-primary) 30%, transparent)",
              }}
            >
              Mode Uji Coba (Midtrans Sandbox) sedang aktif.
            </p>
          ) : null}

          {formError ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
              style={{
                backgroundColor: "var(--color-primary-surface)",
                borderColor: "var(--color-accent)",
                color: "var(--color-accent)",
              }}
            >
              {formError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting || (!midtransReady && effectiveFinalAmount > 0)}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-55"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--color-on-primary)",
            }}
          >
            {isSubmitting
              ? "Memproses Pesanan..."
              : effectiveFinalAmount === 0
                ? "Aktifkan Undangan Sekarang"
                : `Bayar ${formatRupiah(effectiveFinalAmount)} via Midtrans`}
          </button>

          <p className="mt-3 text-xs leading-relaxed opacity-75">
            {pricing.paymentChannelMode === "qris_ewallet"
              ? "Mendukung QRIS, GoPay, dan ShopeePay."
              : "Mendukung QRIS, GoPay, ShopeePay, dan Virtual Account bank."}{" "}
            Undangan langsung aktif otomatis begitu pembayaran diterima.
          </p>

          <div
            className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 18%, transparent)",
            }}
          >
            <Link
              href="/pesan/status"
              className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
              style={{ color: "var(--color-accent)" }}
            >
              Sudah bayar? Cek status pesanan
            </Link>
            <a
              href={whatsappFallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center opacity-80 underline-offset-4 hover:underline hover:opacity-100"
            >
              Tanya via WhatsApp
            </a>
          </div>
        </div>
      </aside>
    </form>
  );
}
