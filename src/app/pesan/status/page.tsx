import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatusClient } from "@/components/checkout/OrderStatusClient";
import { LandingHeaderNav } from "@/components/landing/LandingHeaderNav";
import { SiteFooter } from "@/components/landing/SiteFooter";

export const metadata: Metadata = {
  title: "Status Pesanan | Framea Wedding Invitation",
  description:
    "Periksa status pembayaran dan akses panel undangan digital Framea Anda.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OrderStatusPage() {
  return (
    <div
      className="admin-monochrome flex min-h-dvh w-full flex-col"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-text)",
      }}
    >
      <LandingHeaderNav />

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-8 sm:px-8 sm:py-12">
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
              Pelacakan Pembayaran
            </p>
            <h1 className="font-heading mt-1.5 text-3xl leading-tight font-semibold">
              Status Pesanan Undangan
            </h1>
          </div>

          <Link
            href="/pesan"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border px-4 text-xs font-semibold transition-colors hover:bg-[var(--color-secondary)]"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 38%, transparent)",
            }}
          >
            Pesan Undangan Baru
          </Link>
        </div>

        <OrderStatusClient />
      </main>

      <SiteFooter />
    </div>
  );
}
