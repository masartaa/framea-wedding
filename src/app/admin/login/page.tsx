import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminSession, isAuthConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk Super Admin | Framea Wedding Invitation",
  description: "Halaman masuk pengelola utama Framea Wedding Invitation.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect(session.role === "couple" ? `/admin/${session.slug}` : "/admin");
  }

  const configured = isAuthConfigured();

  return (
    <main
      className="flex min-h-dvh w-full items-center justify-center px-5 py-10"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-text)",
      }}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 34%, transparent)",
        }}
      >
        <div
          className="border-t-2 border-b px-6 py-6 sm:px-8"
          style={{
            backgroundColor: "var(--color-primary-surface)",
            borderTopColor: "var(--color-primary)",
            borderBottomColor:
              "color-mix(in srgb, var(--color-primary) 24%, transparent)",
            color: "var(--color-text)",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-heading text-base leading-tight font-semibold">
              Framea Wedding Invitation
            </span>
            <span
              className="shrink-0 rounded-md border px-2.5 py-1 text-xs font-semibold"
              style={{
                backgroundColor: "var(--color-background)",
                borderColor:
                  "color-mix(in srgb, var(--color-primary) 38%, transparent)",
                color: "var(--color-accent)",
              }}
            >
              Pengelola Utama
            </span>
          </div>
          <h1 className="font-heading mt-4 text-2xl font-semibold">
            Masuk Super Admin
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed opacity-80">
            Buat undangan baru, atur slug tautan, dan kelola sandi akses klien.
          </p>
        </div>

        <div className="px-6 pt-2 pb-7 sm:px-8">
          {!configured ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border px-4 py-3 text-sm leading-relaxed"
              style={{
                backgroundColor: "var(--color-background)",
                borderColor: "var(--color-primary)",
                color: "var(--color-text)",
              }}
            >
              Variabel lingkungan{" "}
              <code className="font-mono text-xs">ADMIN_PASSWORD</code> dan{" "}
              <code className="font-mono text-xs">SESSION_SECRET</code> belum
              diatur. Silakan atur terlebih dahulu di{" "}
              <code className="font-mono text-xs">.env.local</code> atau Vercel.
            </div>
          ) : null}

          <LoginForm mode="superadmin" />

          <div
            className="mt-6 border-t pt-4 text-center"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 18%, transparent)",
            }}
          >
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm underline-offset-4 opacity-80 transition-opacity hover:underline hover:opacity-100"
            >
              Kembali ke beranda
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
