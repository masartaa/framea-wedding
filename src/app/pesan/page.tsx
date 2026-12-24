import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { LandingHeaderNav } from "@/components/landing/LandingHeaderNav";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SITE_ORIGIN } from "@/lib/marketing";
import {
  isMidtransConfigured,
  isMidtransProduction,
} from "@/lib/midtrans";
import { getPlatformPricingView } from "@/lib/platform-settings";

export const metadata: Metadata = {
  title: "Pesan Undangan Digital | Framea Wedding Invitation",
  description:
    "Pesan undangan pernikahan digital Framea mulai Rp47.000. Pilih dari 10 template siap pakai, bayar via QRIS/Midtrans, dan panel edit langsung aktif.",
  alternates: {
    canonical: "/pesan",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Pesan Undangan Digital | Framea Wedding Invitation",
    description:
      "Pesan undangan pernikahan digital Framea secara mandiri. Pilih template, tentukan tautan sendiri, bayar via QRIS/Midtrans, langsung aktif.",
    url: "/pesan",
    type: "website",
    locale: "id_ID",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Pesan Undangan Pernikahan Digital Framea",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pesan Undangan Digital | Framea Wedding Invitation",
    description:
      "Pesan undangan pernikahan digital Framea mulai Rp47.000, aktif otomatis < 1 menit.",
    images: ["/opengraph-image"],
  },
};

export default async function CheckoutPage() {
  const pricing = await getPlatformPricingView();
  const midtransReady = isMidtransConfigured();
  const isProdMidtrans = isMidtransProduction();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: `${SITE_ORIGIN}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Pesan Undangan",
        item: `${SITE_ORIGIN}/pesan`,
      },
    ],
  };

  return (
    <div
      className="admin-monochrome flex min-h-dvh w-full flex-col"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-text)",
      }}
    >
      <script type="application/ld+json">
        {JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c")}
      </script>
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
          midtransReady={midtransReady}
          isMidtransProduction={isProdMidtrans}
        />

        <section
          aria-labelledby="ringkasan-paket-heading"
          className="mt-12 border-t pt-8"
          style={{
            borderColor:
              "color-mix(in srgb, var(--color-primary) 20%, transparent)",
          }}
        >
          <h2
            id="ringkasan-paket-heading"
            className="font-heading text-xl font-semibold sm:text-2xl"
          >
            Yang Anda Dapatkan Setelah Pembayaran
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div
              className="rounded-2xl border p-4"
              style={{
                backgroundColor: "var(--color-primary-surface)",
                borderColor: "var(--color-primary-border)",
              }}
            >
              <h3 className="text-sm font-semibold">Aktif Otomatis &lt; 1 Menit</h3>
              <p className="mt-1.5 text-xs leading-relaxed opacity-80">
                Begitu pembayaran QRIS atau transfer virtual account Midtrans
                terkonfirmasi, tautan undangan dan akses panel pemilik langsung
                aktif tanpa menunggu antrean admin.
              </p>
            </div>
            <div
              className="rounded-2xl border p-4"
              style={{
                backgroundColor: "var(--color-primary-surface)",
                borderColor: "var(--color-primary-border)",
              }}
            >
              <h3 className="text-sm font-semibold">Edit Sepuasnya dari HP</h3>
              <p className="mt-1.5 text-xs leading-relaxed opacity-80">
                Ganti template di antara 10 koleksi, atur hingga 6 jadwal acara
                dengan Google Maps, unggah foto galeri, rekening/QRIS tanda
                kasih, dan buat pesan WhatsApp personal per tamu kapan saja.
              </p>
            </div>
            <div
              className="rounded-2xl border p-4"
              style={{
                backgroundColor: "var(--color-primary-surface)",
                borderColor: "var(--color-primary-border)",
              }}
            >
              <h3 className="text-sm font-semibold">Privat &amp; Transparan</h3>
              <p className="mt-1.5 text-xs leading-relaxed opacity-80">
                Tautan undangan klien tidak diindeks Google. Pembayaran satu
                kali tanpa biaya perpanjangan, dilindungi{" "}
                <Link
                  href="/pengembalian-dana"
                  className="font-medium underline underline-offset-4"
                >
                  kebijakan pengembalian dana
                </Link>{" "}
                dan{" "}
                <Link
                  href="/privasi"
                  className="font-medium underline underline-offset-4"
                >
                  kebijakan privasi
                </Link>
                .
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
