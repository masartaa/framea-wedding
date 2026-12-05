import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { LandingHeaderNav } from "@/components/landing/LandingHeaderNav";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { getAllTemplateBundles } from "@/lib/custom-themes";
import {
  isMidtransConfigured,
  isMidtransProduction,
} from "@/lib/midtrans";
import { getPlatformPricingView } from "@/lib/platform-settings";

export const metadata: Metadata = {
  title: "Pesan Undangan Digital | Framea Wedding Invitation",
  description:
    "Pesan dan aktifkan undangan pernikahan digital Framea secara mandiri dengan pembayaran online Midtrans.",
  robots: {
    index: true,
    follow: true,
  },
};

export default async function CheckoutPage() {
  const [pricing, templateBundles] = await Promise.all([
    getPlatformPricingView(),
    getAllTemplateBundles(),
  ]);
  const midtransReady = isMidtransConfigured();
  const isProdMidtrans = isMidtransProduction();

  return (
    <div
      className="admin-monochrome flex min-h-dvh w-full flex-col"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-text)",
      }}
    >
      <LandingHeaderNav />

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8 sm:px-8 sm:py-12">
        <div
          className="mb-8 flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-end"
          style={{
            borderColor:
              "color-mix(in srgb, var(--color-primary) 20%, transparent)",
          }}
        >
          <div>
            <p
              className="text-xs font-semibold"
              style={{ color: "var(--color-accent)" }}
            >
              Pemesanan Mandiri
            </p>
            <h1 className="font-heading mt-1.5 text-3xl leading-tight font-semibold sm:text-4xl">
              Buat &amp; Aktifkan Undangan Anda
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-80">
              Pilih template, tentukan alamat tautan dan sandi Anda sendiri,
              lalu selesaikan pembayaran. Panel edit langsung aktif otomatis.
            </p>
          </div>
          <Link
            href="/pesan/status"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border px-4 text-xs font-semibold transition-colors hover:bg-[var(--color-secondary)]"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 38%, transparent)",
            }}
          >
            Cek Status Pesanan
          </Link>
        </div>

        <CheckoutForm
          pricing={pricing}
          templateBundles={templateBundles}
          midtransReady={midtransReady}
          isMidtransProduction={isProdMidtrans}
        />
      </main>

      <SiteFooter />
    </div>
  );
}
