import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EnvelopeSealIllustration } from "@/components/landing/EditorialArtwork";
import { LandingHeaderNav } from "@/components/landing/LandingHeaderNav";
import { LandingShowcase } from "@/components/landing/LandingShowcase";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { CONTACT_INFO, SITE_ORIGIN } from "@/lib/marketing";
import {
  buildWhatsAppLinkWithNumber,
  getPlatformPricingView,
} from "@/lib/platform-settings";
import { TEMPLATE_BUNDLES } from "@/lib/theme-presets";

export const metadata: Metadata = {
  title: "Framea Wedding Invitation | Undangan Pernikahan Digital",
  description:
    "Undangan pernikahan digital ringan untuk WhatsApp mulai Rp47.000. 10 template siap pakai, animasi buka 3D, tautan tamu personal, RSVP, dan panel edit HP.",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Framea Wedding Invitation | Undangan Pernikahan Digital",
    description:
      "Koleksi 10 template undangan digital (Amplop Segel, Islami Zamrud, Jawa Sogan, hingga Editorial Monokrom) dengan tautan tamu personal, RSVP, dan panel edit mandiri.",
    url: "/",
    type: "website",
    locale: "id_ID",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Framea Wedding Invitation - Undangan Pernikahan Digital",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Framea Wedding Invitation | Undangan Pernikahan Digital",
    description:
      "Undangan pernikahan digital ringan untuk WhatsApp mulai Rp47.000 dengan 10 template siap pakai dan panel edit mandiri.",
    images: ["/opengraph-image"],
  },
};

const BUYER_FAQS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: "Apakah harga sudah termasuk semua template dan fitur tanpa biaya perpanjangan?",
    answer:
      "Ya. Satu kali pembayaran sudah mencakup akses penuh ke seluruh 10 template siap pakai, 9 palet warna, animasi buka 3D, daftar tamu WhatsApp personal, RSVP, buku ucapan, dan amplop digital tanpa biaya langganan bulanan.",
  },
  {
    question: "Berapa lama undangan aktif setelah pembayaran?",
    answer:
      "Kurang dari 1 menit. Setelah pembayaran via QRIS atau metode online Midtrans terkonfirmasi otomatis, tautan undangan dan panel pemilik langsung aktif dan bisa segera Anda isi dari HP.",
  },
  {
    question: "Apakah mempelai bisa mengedit teks, foto, dan nama tamu sendiri?",
    answer:
      "Bisa. Setiap pasangan mendapat panel pemilik tersendiri yang ramah layar HP untuk mengubah jadwal acara, foto galeri, tema warna, musik latar, serta membuat pesan WhatsApp personal untuk setiap tamu kapan saja.",
  },
  {
    question: "Apakah undangan pernikahan saya bisa muncul di pencarian Google?",
    answer:
      "Tidak. Demi privasi keluarga, setiap tautan undangan klien dipasang pengaturan tidak terindeks dan tidak ditampilkan di hasil pencarian Google, serta mendukung kode akses unik per tamu.",
  },
  {
    question: "Bagaimana jika saya ingin mengganti lagu latar atau jadwal acara setelah disebar?",
    answer:
      "Anda cukup masuk ke panel pemilik dan menyimpan perubahannya. Tautan undangan yang sudah terlanjur dibagikan ke tamu akan otomatis menampilkan data dan musik terbaru tanpa perlu mengirim link ulang.",
  },
];

function getAnimationLabel(coverAnimation: string | undefined): string {
  if (coverAnimation === "envelope-unfold") {
    return "Amplop 3D";
  }
  if (coverAnimation === "split-gate") {
    return "Pintu Gebyok 3D";
  }
  if (coverAnimation === "book-flip") {
    return "Buka Buku 3D";
  }
  return "Tirai Naik";
}

export default async function FrameaLandingPage() {
  const pricing = await getPlatformPricingView();
  const coupleOrderWaUrl = buildWhatsAppLinkWithNumber(
    pricing.whatsappNumber,
    `Halo Framea, saya ingin menanyakan pemesanan paket undangan pernikahan digital (${pricing.promoFormatted}).`
  );
  const partnerOrderUrl = buildWhatsAppLinkWithNumber(
    pricing.whatsappNumber,
    "Halo Framea, saya dari vendor pernikahan (WO/fotografer/percetakan) ingin menanyakan skema kerja sama partner undangan digital."
  );

  const featuredTemplates = TEMPLATE_BUNDLES.slice(0, 2);
  const catalogTemplates = TEMPLATE_BUNDLES.slice(2);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_ORIGIN}/#organization`,
        name: CONTACT_INFO.brandName,
        url: `${SITE_ORIGIN}/`,
        logo: `${SITE_ORIGIN}/icon.svg`,
        email: CONTACT_INFO.email,
        contactPoint: {
          "@type": "ContactPoint",
          telephone: CONTACT_INFO.whatsappDisplay,
          contactType: "customer service",
          areaServed: "ID",
          availableLanguage: ["Indonesian"],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_ORIGIN}/#website`,
        name: CONTACT_INFO.brandName,
        url: `${SITE_ORIGIN}/`,
        inLanguage: "id-ID",
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
      },
      {
        "@type": "Product",
        "@id": `${SITE_ORIGIN}/#product`,
        name: "Paket Undangan Pernikahan Digital Framea",
        description:
          "Undangan pernikahan digital mobile-first dengan 10 template siap pakai, animasi buka 3D, tautan nama tamu personal, RSVP, buku ucapan, amplop digital, dan panel edit mandiri.",
        image: `${SITE_ORIGIN}/opengraph-image`,
        brand: { "@id": `${SITE_ORIGIN}/#organization` },
        offers: {
          "@type": "Offer",
          url: `${SITE_ORIGIN}/pesan`,
          priceCurrency: "IDR",
          price: String(pricing.promoPrice),
          availability: "https://schema.org/InStock",
          seller: { "@id": `${SITE_ORIGIN}/#organization` },
        },
      },
    ],
  };

  return (
    <div
      className="couture-editorial flex min-h-dvh w-full flex-col"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-text)",
      }}
    >
      <script type="application/ld+json">
        {JSON.stringify(structuredData).replace(/</g, "\\u003c")}
      </script>
      <LandingHeaderNav />

      <main className="flex-1">
        {/* Section 1: Asymmetric Obsidian Atelier Hero */}
        <section
          aria-labelledby="hero-framea-title"
          className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-16"
        >
          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
            <div className="md:col-span-7">
              <div className="mb-5 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-block h-px w-10"
                  style={{ backgroundColor: "var(--color-accent)" }}
                />
                <span
                  className="font-mono text-[11px] font-semibold tracking-wider uppercase"
                  style={{ color: "var(--color-accent)" }}
                >
                  Edisi Koleksi · 10 Template Undangan
                </span>
              </div>

              <h1
                id="hero-framea-title"
                className="font-heading text-[clamp(2.4rem,5.4vw,4rem)] leading-[1.04] font-semibold tracking-tight"
              >
                Undangan pernikahan digital yang{" "}
                <span className="italic font-normal" style={{ color: "var(--color-accent)" }}>
                  rapi dibuka
                </span>{" "}
                dari WhatsApp.
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-relaxed opacity-80 sm:text-base">
                Dirancang seperti kartu cetak modern dengan tautan personal
                untuk setiap tamu. Pasangan bisa mengatur jadwal acara, foto,
                tema warna, dan daftar tamu sendiri dari satu panel.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/pesan"
                  className="inline-flex min-h-11 items-center justify-center rounded-md px-6 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 active:opacity-80"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    color: "var(--color-on-primary)",
                  }}
                >
                  Pesan Langsung ({pricing.promoFormatted})
                </Link>

                <Link
                  href="/contoh"
                  className="inline-flex min-h-11 items-center justify-center rounded-md border px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--color-secondary)] active:opacity-80"
                  style={{
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 55%, transparent)",
                    color: "var(--color-text)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  Lihat Contoh Undangan
                </Link>
              </div>

              <dl
                className="mt-10 grid grid-cols-1 gap-6 border-t pt-6 sm:grid-cols-2"
                style={{
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 22%, transparent)",
                }}
              >
                <div>
                  <dt
                    className="text-xs font-semibold"
                    style={{ color: "var(--color-accent)" }}
                  >
                    Tautan privat per pasangan
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed opacity-75">
                    Setiap undangan memiliki alamat tersendiri dan tidak
                    ditampilkan di hasil pencarian Google.
                  </dd>
                </div>

                <div>
                  <dt
                    className="text-xs font-semibold"
                    style={{ color: "var(--color-accent)" }}
                  >
                    Panel edit mandiri dari HP
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed opacity-75">
                    Tambah nama tamu, salin pesan WhatsApp personal, dan pantau
                    rekap RSVP kapan saja.
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex justify-center md:col-span-5 md:justify-end">
              <LandingShowcase />
            </div>
          </div>
        </section>

        {/* Section 2: Tiered Template Catalog (2 Featured + 6 Compact) */}
        <section
          id="katalog-template"
          aria-labelledby="judul-katalog-template"
          className="border-t"
          style={{
            borderColor:
              "color-mix(in srgb, var(--color-primary) 18%, transparent)",
            backgroundColor: "var(--color-secondary)",
          }}
        >
          <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <p
                  className="text-xs font-semibold"
                  style={{ color: "var(--color-accent)" }}
                >
                  Koleksi {TEMPLATE_BUNDLES.length} template siap pakai
                </p>
                <h2
                  id="judul-katalog-template"
                  className="font-heading mt-2 text-2xl leading-snug font-semibold sm:text-3xl"
                >
                  Dari amplop segel klasik, adat Jawa Sogan, hingga malam zamrud.
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed opacity-80">
                  Pilih salah satu template di bawah untuk mencoba langsung
                  animasi buka sampul, tata letak, dan palet warnanya.
                </p>
              </div>
              <Link
                href="/contoh"
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border px-4 text-sm font-medium transition-colors hover:bg-[var(--color-primary-surface)] active:opacity-80"
                style={{
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 42%, transparent)",
                  color: "var(--color-text)",
                }}
              >
                Buka Semua di /contoh
              </Link>
            </div>

            {/* 2 Flagship Featured Templates */}
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              {featuredTemplates.map((bundle, idx) => {
                const animLabel = getAnimationLabel(
                  bundle.theme.layout.coverAnimation
                );
                const indexCode = String(idx + 1).padStart(2, "0");

                return (
                  <article
                    key={bundle.id}
                    className="grid grid-cols-1 gap-4 rounded-none border p-5 transition-colors hover:border-[var(--color-primary)] sm:grid-cols-12 sm:items-center"
                    style={{
                      backgroundColor: "var(--color-primary-surface)",
                      borderColor: "var(--color-primary-border)",
                    }}
                  >
                    <Link
                      href={`/contoh?template=${bundle.id}`}
                      aria-label={`Lihat demo template ${bundle.name}`}
                      className="relative flex h-44 flex-col items-center justify-end overflow-hidden rounded-md border p-3.5 text-center sm:col-span-5"
                      style={{
                        backgroundColor: bundle.theme.colors.background,
                        borderColor: bundle.theme.colors.primary,
                        color: bundle.theme.colors.text,
                      }}
                    >
                      <Image
                        src="/demo/hero-couple.jpg"
                        alt={`Pratinjau ${bundle.name}`}
                        fill
                        sizes="(max-width: 640px) 100vw, 220px"
                        className="object-cover object-top opacity-35"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(to top, ${bundle.theme.colors.background} 26%, transparent 100%)`,
                        }}
                      />
                      <div className="relative z-10 flex flex-col items-center">
                        <span
                          className="text-[10px] font-semibold"
                          style={{ color: bundle.theme.colors.accent }}
                        >
                          {bundle.category}
                        </span>
                        <span className="font-heading mt-0.5 text-lg font-semibold">
                          Raka &amp; Nadya
                        </span>
                        <span
                          className="mt-2 inline-block rounded-md px-2.5 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: bundle.theme.colors.primary,
                            color: bundle.theme.colors.background,
                          }}
                        >
                          {animLabel}
                        </span>
                      </div>
                    </Link>

                    <div className="flex flex-col justify-between sm:col-span-7">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="inline-block rounded-none px-2 py-0.5 text-[11px] font-semibold"
                            style={{
                              backgroundColor: "var(--color-secondary)",
                              color: "var(--color-accent)",
                            }}
                          >
                            Pilihan Utama · {bundle.category}
                          </span>
                          <span
                            className="shrink-0 whitespace-nowrap font-mono text-xs font-semibold opacity-60"
                            aria-hidden="true"
                          >
                            NO. {indexCode}
                          </span>
                        </div>
                        <h3 className="font-heading mt-2.5 text-xl font-semibold">
                          {bundle.name}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed opacity-75">
                          {bundle.tagline}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <Link
                          href={`/contoh?template=${bundle.id}`}
                          className="inline-flex min-h-11 items-center justify-center rounded-md border px-3.5 text-xs font-semibold transition-colors hover:bg-[var(--color-secondary)]"
                          style={{
                            borderColor: "var(--color-primary-border)",
                            color: "var(--color-text)",
                          }}
                        >
                          Coba Demo
                        </Link>
                        <Link
                          href={`/pesan?template=${bundle.id}`}
                          className="inline-flex min-h-11 items-center justify-center rounded-md px-3.5 text-xs font-semibold transition-opacity hover:opacity-90"
                          style={{
                            backgroundColor: "var(--color-primary)",
                            color: "var(--color-on-primary)",
                          }}
                        >
                          Pilih &amp; Pesan
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Supporting Catalog Templates */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {catalogTemplates.map((bundle, idx) => {
                const animLabel = getAnimationLabel(
                  bundle.theme.layout.coverAnimation
                );
                const indexCode = String(idx + 3).padStart(2, "0");

                return (
                  <article
                    key={bundle.id}
                    className="flex flex-col justify-between gap-3 rounded-none border p-4 transition-colors hover:border-[var(--color-primary)]"
                    style={{
                      backgroundColor: "var(--color-primary-surface)",
                      borderColor: "var(--color-primary-border)",
                    }}
                  >
                    <Link
                      href={`/contoh?template=${bundle.id}`}
                      className="group flex items-center gap-3.5"
                    >
                      <div
                        className="relative flex h-20 w-20 shrink-0 flex-col items-center justify-end overflow-hidden rounded-md border p-1.5 text-center"
                        style={{
                          backgroundColor: bundle.theme.colors.background,
                          borderColor: bundle.theme.colors.primary,
                          color: bundle.theme.colors.text,
                        }}
                      >
                        <Image
                          src="/demo/hero-couple.jpg"
                          alt={`Pratinjau ${bundle.name}`}
                          fill
                          sizes="80px"
                          className="object-cover object-top opacity-35"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0"
                          style={{
                            background: `linear-gradient(to top, ${bundle.theme.colors.background} 30%, transparent 100%)`,
                          }}
                        />
                        <span className="font-heading relative z-10 text-xs font-semibold">
                          R &amp; N
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className="truncate text-[11px] font-medium"
                            style={{ color: "var(--color-accent)" }}
                          >
                            {bundle.category} · {animLabel}
                          </p>
                          <span
                            className="shrink-0 whitespace-nowrap font-mono text-[11px] font-semibold opacity-55"
                            aria-hidden="true"
                          >
                            NO. {indexCode}
                          </span>
                        </div>
                        <h3 className="font-heading mt-0.5 truncate text-base font-semibold underline-offset-4 group-hover:underline">
                          {bundle.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed opacity-75">
                          {bundle.tagline}
                        </p>
                      </div>
                    </Link>

                    <div
                      className="flex items-center justify-between gap-2 border-t pt-2.5 text-xs"
                      style={{ borderColor: "var(--color-primary-border)" }}
                    >
                      <Link
                        href={`/contoh?template=${bundle.id}`}
                        className="inline-flex min-h-11 items-center font-medium opacity-80 underline-offset-4 hover:underline hover:opacity-100"
                      >
                        Lihat Demo
                      </Link>
                      <Link
                        href={`/pesan?template=${bundle.id}`}
                        className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
                        style={{ color: "var(--color-accent)" }}
                      >
                        Pilih Template &rarr;
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 3: Editorial Specification Index (4:8 Split) */}
        <section
          id="fitur"
          aria-labelledby="judul-fitur"
          className="border-t"
          style={{
            borderColor:
              "color-mix(in srgb, var(--color-primary) 18%, transparent)",
          }}
        >
          <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
              <div className="md:col-span-4">
                <p
                  className="text-xs font-semibold"
                  style={{ color: "var(--color-accent)" }}
                >
                  Fitur yang sudah tersedia
                </p>
                <h2
                  id="judul-fitur"
                  className="font-heading mt-2 text-2xl leading-snug font-semibold sm:text-3xl"
                >
                  Satu tautan untuk tamu, satu panel untuk mempelai.
                </h2>
                <p className="mt-3 text-sm leading-relaxed opacity-75">
                  Seluruh isi dan tampilan undangan diatur langsung dari browser
                  tanpa mengedit kode atau menunggu revisi manual.
                </p>
                <Link
                  href="/contoh"
                  className="mt-5 inline-flex min-h-11 items-center justify-center rounded-md border px-4 text-sm font-medium transition-colors hover:bg-[var(--color-secondary)] active:opacity-80"
                  style={{
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 42%, transparent)",
                    color: "var(--color-text)",
                  }}
                >
                  Coba langsung di /contoh
                </Link>
              </div>

              <div className="md:col-span-8">
                <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                  <div
                    className="border-t pt-4"
                    style={{
                      borderColor:
                        "color-mix(in srgb, var(--color-primary) 26%, transparent)",
                    }}
                  >
                    <span
                      className="font-heading text-sm font-semibold"
                      style={{ color: "var(--color-accent)" }}
                    >
                      01
                    </span>
                    <h3 className="mt-1.5 text-base font-semibold">
                      Sampul personal &amp; musik latar
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed opacity-75">
                      Menyapa nama tiap tamu lewat tautan personal berkode unik
                      yang terverifikasi agar tidak bisa diubah sembarangan.
                      Musik preset atau lagu unggahan mulai diputar saat tamu
                      menekan Buka Undangan.
                    </p>
                  </div>

                  <div
                    className="border-t pt-4"
                    style={{
                      borderColor:
                        "color-mix(in srgb, var(--color-primary) 26%, transparent)",
                    }}
                  >
                    <span
                      className="font-heading text-sm font-semibold"
                      style={{ color: "var(--color-accent)" }}
                    >
                      02
                    </span>
                    <h3 className="mt-1.5 text-base font-semibold">
                      Rangkaian hingga 6 acara &amp; peta
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed opacity-75">
                      Susun Akad, Resepsi, hingga Ngunduh Mantu lengkap dengan
                      tanggal, zona waktu, alamat, dan tombol Google Maps di
                      setiap acara.
                    </p>
                  </div>

                  <div
                    className="border-t pt-4"
                    style={{
                      borderColor:
                        "color-mix(in srgb, var(--color-primary) 26%, transparent)",
                    }}
                  >
                    <span
                      className="font-heading text-sm font-semibold"
                      style={{ color: "var(--color-accent)" }}
                    >
                      03
                    </span>
                    <h3 className="mt-1.5 text-base font-semibold">
                      Kisah Kami &amp; galeri slideshow
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed opacity-75">
                      Linimasa hingga 8 momen cerita pasangan serta galeri 6
                      foto dengan pemotong gambar bawaan dan 5 pilihan transisi.
                    </p>
                  </div>

                  <div
                    className="border-t pt-4"
                    style={{
                      borderColor:
                        "color-mix(in srgb, var(--color-primary) 26%, transparent)",
                    }}
                  >
                    <span
                      className="font-heading text-sm font-semibold"
                      style={{ color: "var(--color-accent)" }}
                    >
                      04
                    </span>
                    <h3 className="mt-1.5 text-base font-semibold">
                      Tanda Kasih, RSVP &amp; pesan WhatsApp
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed opacity-75">
                      Amplop digital (rekening, QRIS, alamat kado dengan salin
                      cepat), rekap RSVP dan moderasi ucapan di dashboard, serta
                      template pesan WhatsApp personal per tamu.
                    </p>
                  </div>
                </div>

                <div
                  className="mt-8 rounded-lg border p-5 sm:p-6"
                  style={{
                    backgroundColor: "var(--color-secondary)",
                    borderColor:
                      "color-mix(in srgb, var(--color-primary) 28%, transparent)",
                  }}
                >
                  <p
                    className="text-xs font-semibold"
                    style={{ color: "var(--color-accent)" }}
                  >
                    Kustomisasi tema di panel pasangan
                  </p>
                  <p className="mt-2 text-sm leading-relaxed opacity-85">
                    Tersedia <strong>10 template siap pakai</strong>,{" "}
                    <strong>9 palet warna</strong> (terang, sogan adat, hingga
                    malam gelap), <strong>6 pasangan font</strong>,{" "}
                    <strong>7 gaya sampul</strong> dengan{" "}
                    <strong>4 animasi buka 3D</strong> (Amplop 3D, Pintu Gebyok
                    3D, Buka Buku 3D, Tirai Naik), objek animasi sesuai tema
                    (Gunungan &amp; Joglo Jawa, bunga &amp; kelopak, kilau Art
                    Deco), serta <strong>9 motif latar</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Asymmetric 7:5 Pricing & Ordering Tracks */}
        <section
          id="cara-pesan"
          aria-labelledby="judul-pesan"
          className="border-t"
          style={{
            borderColor:
              "color-mix(in srgb, var(--color-primary) 18%, transparent)",
            backgroundColor: "var(--color-secondary)",
          }}
        >
          <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
            <div className="max-w-xl">
              <p
                className="text-xs font-semibold"
                style={{ color: "var(--color-accent)" }}
              >
                Harga &amp; cara pemesanan
              </p>
              <h2
                id="judul-pesan"
                className="font-heading mt-2 text-2xl leading-snug font-semibold sm:text-3xl"
              >
                Pilih jalur yang sesuai kebutuhan Anda.
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-12">
              <article
                className="flex flex-col justify-between rounded-lg border p-6 shadow-[0_2px_8px_rgba(28,25,23,0.05)] sm:p-8 md:col-span-7"
                style={{
                  backgroundColor: "var(--color-primary-surface)",
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 45%, transparent)",
                }}
              >
                <div>
                  <h3 className="font-heading text-xl font-semibold">
                    Untuk Calon Pengantin
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed opacity-75">
                    Undangan disiapkan sampai siap sebar, lalu Anda menerima
                    akses panel sendiri untuk menambah tamu dan memantau RSVP.
                  </p>

                  <div
                    className="mt-5 rounded-md border px-4 py-4"
                    style={{
                      backgroundColor: "var(--color-secondary)",
                      borderColor: "var(--color-primary-border)",
                    }}
                  >
                    <p
                      className="text-xs font-semibold"
                      style={{ color: "var(--color-accent)" }}
                    >
                      {pricing.promoLabel}
                    </p>
                    <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                      <span
                        className="font-heading text-3xl font-semibold tracking-tight"
                        style={{ color: "var(--color-primary)" }}
                      >
                        {pricing.promoFormatted}
                      </span>
                      {pricing.hasDiscount ? (
                        <>
                          <del
                            aria-label={`Harga normal ${pricing.originalFormatted}`}
                            className="text-sm opacity-75"
                          >
                            {pricing.originalFormatted}
                          </del>
                          <span
                            className="rounded-md px-2 py-0.5 text-xs font-semibold"
                            style={{
                              backgroundColor: "var(--color-background)",
                              color: "var(--color-accent)",
                            }}
                          >
                            {pricing.discountPercentLabel} · Hemat{" "}
                            {pricing.savingsFormatted}
                          </span>
                        </>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-xs opacity-75">
                      Aktif otomatis &lt; 1 menit via QRIS/Midtrans · Edit
                      sepuasnya dari HP · Tanpa biaya perpanjangan.
                    </p>
                  </div>

                  <div
                    className="mt-5 space-y-3 border-t pt-4 text-sm leading-relaxed opacity-85"
                    style={{
                      borderColor:
                        "color-mix(in srgb, var(--color-primary) 18%, transparent)",
                    }}
                  >
                    <p>
                      <strong>1. Pilih template &amp; bayar mandiri:</strong>{" "}
                      tentukan alamat tautan dan sandi Anda sendiri di halaman
                      pemesanan, masukkan kode referal bila ada, lalu bayar
                      langsung secara online.
                    </p>
                    <p>
                      <strong>2. Langsung aktif &amp; siap edit:</strong> begitu
                      pembayaran terkonfirmasi, login ke panel pemilik untuk
                      mengisi jadwal, foto, daftar tamu WhatsApp, dan pantau
                      RSVP kapan saja.
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5 pt-2">
                  <Link
                    href="/pesan"
                    className="inline-flex min-h-11 items-center justify-center rounded-md px-5 text-sm font-semibold transition-opacity hover:opacity-90 active:opacity-80"
                    style={{
                      backgroundColor: "var(--color-primary)",
                      color: "var(--color-on-primary)",
                    }}
                  >
                    Pesan Sekarang
                  </Link>
                  <a
                    href={coupleOrderWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-md border px-4 text-sm font-medium transition-colors hover:bg-[var(--color-secondary)] active:opacity-80"
                    style={{
                      borderColor:
                        "color-mix(in srgb, var(--color-primary) 42%, transparent)",
                      color: "var(--color-text)",
                    }}
                  >
                    Tanya via WhatsApp
                  </a>
                </div>
              </article>

              <article
                className="flex flex-col justify-between rounded-lg border p-6 sm:p-8 md:col-span-5"
                style={{
                  backgroundColor: "var(--color-primary-surface)",
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 24%, transparent)",
                }}
              >
                <div>
                  <h3 className="font-heading text-xl font-semibold">
                    Untuk WO, Fotografer &amp; Percetakan
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed opacity-75">
                    Jadikan undangan digital Framea sebagai bonus paket foto
                    prewedding atau layanan tambahan untuk klien pernikahan
                    Anda.
                  </p>

                  <ul
                    className="mt-5 space-y-2.5 border-t pt-4 text-sm leading-relaxed opacity-85"
                    style={{
                      borderColor:
                        "color-mix(in srgb, var(--color-primary) 20%, transparent)",
                    }}
                  >
                    <li>
                      Setiap klien mendapat tautan dan panel login terpisah
                    </li>
                    <li>Produksi cepat dari satu sistem terpusat</li>
                    <li>Skema harga khusus partner untuk pemesanan berulang</li>
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  <a
                    href={partnerOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-md border px-5 text-sm font-semibold transition-colors hover:bg-[var(--color-secondary)] active:opacity-80"
                    style={{
                      backgroundColor: "var(--color-background)",
                      borderColor: "var(--color-primary)",
                      color: "var(--color-accent)",
                    }}
                  >
                    Ajukan Harga Partner
                  </a>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Section 5: FAQ Calon Pengantin */}
        <section
          id="faq"
          aria-labelledby="judul-faq"
          className="border-t"
          style={{
            borderColor:
              "color-mix(in srgb, var(--color-primary) 18%, transparent)",
          }}
        >
          <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
            <div className="max-w-xl">
              <p
                className="text-xs font-semibold"
                style={{ color: "var(--color-accent)" }}
              >
                Pertanyaan umum calon pengantin
              </p>
              <h2
                id="judul-faq"
                className="font-heading mt-2 text-2xl leading-snug font-semibold sm:text-3xl"
              >
                Hal yang sering ditanyakan sebelum memesan.
              </h2>
            </div>

            <div className="mt-8 space-y-3">
              {BUYER_FAQS.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-lg border p-5"
                  style={{
                    backgroundColor: "var(--color-primary-surface)",
                    borderColor: "var(--color-primary-border)",
                  }}
                >
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold sm:text-base">
                    <span>{item.question}</span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-lg leading-none transition-transform group-open:rotate-45"
                      style={{ color: "var(--color-accent)" }}
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed opacity-80">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Section 6: Atelier Owner Portal Band */}
        <section
          aria-labelledby="panel-pemilik-heading"
          className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16"
        >
          <div
            className="rounded-lg border px-6 py-7 sm:px-8 sm:py-9"
            style={{
              backgroundColor: "var(--color-primary-surface)",
              borderColor:
                "color-mix(in srgb, var(--color-primary) 42%, transparent)",
              color: "var(--color-text)",
            }}
          >
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                <div
                  className="hidden shrink-0 sm:block"
                  style={{ color: "var(--color-accent)" }}
                >
                  <EnvelopeSealIllustration className="h-20 w-28" />
                </div>

                <div className="max-w-lg">
                  <h2
                    id="panel-pemilik-heading"
                    className="font-heading text-2xl leading-tight font-semibold"
                  >
                    Sudah punya undangan di Framea?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed opacity-80">
                    Masuk menggunakan slug dan sandi undangan Anda untuk
                    memperbarui teks, foto, tema, daftar tamu, dan rekap RSVP
                    kapan saja.
                  </p>
                </div>
              </div>

              <Link
                href="/login"
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md px-6 text-sm font-semibold transition-opacity hover:opacity-90 active:opacity-80"
                style={{
                  backgroundColor: "var(--color-primary)",
                  color: "var(--color-on-primary)",
                }}
              >
                Login
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
