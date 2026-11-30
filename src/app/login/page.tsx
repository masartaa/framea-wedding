import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { EnvelopeSealIllustration } from "@/components/landing/EditorialArtwork";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk Pemilik Undangan | Framea Wedding Invitation",
  description: "Halaman masuk untuk mengelola undangan pernikahan Anda.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ClientLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect(session.role === "couple" ? `/admin/${session.slug}` : "/admin");
  }

  return (
    <div
      className="admin-monochrome grid min-h-dvh w-full grid-cols-1 lg:grid-cols-12"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-text)",
      }}
    >
      <aside
        className="relative flex flex-col justify-between border-b px-6 py-7 sm:px-10 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-12 lg:py-12"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 24%, transparent)",
          color: "var(--color-text)",
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="font-heading inline-flex min-h-11 items-center gap-2 text-base leading-tight font-semibold tracking-tight transition-opacity hover:opacity-80 sm:text-xl"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rotate-45"
              style={{ backgroundColor: "var(--color-primary)" }}
            />
            <span>Framea Wedding Invitation</span>
          </Link>
          <span
            className="shrink-0 rounded-md px-2 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: "var(--color-primary-surface)",
              color: "var(--color-accent)",
            }}
          >
            Portal Pemilik
          </span>
        </div>

        <div className="my-6 lg:my-auto lg:py-10">
          <div
            aria-hidden="true"
            className="mb-8 hidden w-56 items-center justify-center rounded-t-full rounded-b-2xl border p-4 lg:flex"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 38%, transparent)",
            }}
          >
            <div
              className="flex w-full flex-col items-center justify-center rounded-t-full rounded-b-xl border px-4 py-6 text-center"
              style={{
                borderColor:
                  "color-mix(in srgb, var(--color-primary) 22%, transparent)",
                color: "var(--color-accent)",
              }}
            >
              <EnvelopeSealIllustration className="h-28 w-40" />
            </div>
          </div>

          <p className="font-heading text-2xl leading-snug font-semibold sm:text-3xl">
            Atur detail hari bahagia Anda dari satu tempat.
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed opacity-80">
            Perbarui rangkaian acara, unggah foto galeri, pilih tema warna, dan
            kelola daftar tamu WhatsApp secara langsung.
          </p>
        </div>

        <p className="hidden text-xs opacity-75 lg:block">
          Akses privat khusus pemilik undangan Framea Wedding Invitation
        </p>
      </aside>

      <main className="flex flex-1 items-center justify-center px-5 py-9 sm:px-8 lg:col-span-7 lg:py-12">
        <div className="w-full max-w-md">
          <div
            className="border-b pb-5"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 22%, transparent)",
            }}
          >
            <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
              Masuk Pemilik Undangan
            </h1>
            <p className="mt-2 text-sm leading-relaxed opacity-80">
              Masukkan slug tautan dan sandi yang diberikan untuk mulai mengedit
              undangan Anda.
            </p>
          </div>

          <LoginForm mode="couple" />

          <div
            className="mt-7 flex flex-wrap items-center justify-center gap-3 border-t pt-5 text-center"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 18%, transparent)",
            }}
          >
            <Link
              href="/panduan"
              className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-medium underline-offset-4 transition-opacity hover:underline"
              style={{ color: "var(--color-accent)" }}
            >
              Baca Panduan Pemilik
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm underline-offset-4 opacity-80 transition-opacity hover:underline hover:opacity-100"
            >
              Kembali ke beranda
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
