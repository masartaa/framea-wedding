import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const isSuperAdmin = session.role === "superadmin";
  const publicPreviewHref =
    session.role === "couple" ? `/${session.slug}` : "/";
  const logoutRedirectTo =
    session.role === "couple"
      ? `/login?slug=${encodeURIComponent(session.slug)}`
      : "/admin/login";

  return (
    <div
      className="min-h-dvh w-full"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-text)",
      }}
    >
      <header
        className="sticky top-0 z-30 border-b"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor:
            "color-mix(in srgb, var(--color-primary) 26%, transparent)",
        }}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={isSuperAdmin ? "/admin" : `/admin/${session.slug}`}
              className="font-heading inline-flex min-h-11 items-center gap-2 text-lg font-semibold transition-opacity hover:opacity-80"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rotate-45"
                style={{ backgroundColor: "var(--color-primary)" }}
              />
              <span>Framea Studio</span>
            </Link>
            <span
              className="rounded-md border px-2 py-0.5 text-xs font-medium"
              style={{
                backgroundColor: "var(--color-primary-surface)",
                borderColor:
                  "color-mix(in srgb, var(--color-primary) 30%, transparent)",
                color: "var(--color-accent)",
              }}
            >
              {isSuperAdmin ? "Super Admin" : `/${session.slug}`}
            </span>
          </div>

          <nav
            aria-label="Navigasi admin"
            className="flex flex-wrap items-center gap-2"
          >
            {isSuperAdmin ? (
              <Link
                href="/admin"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border px-4 text-sm font-medium transition-colors hover:bg-[var(--color-primary-surface)] active:opacity-80"
                style={{
                  backgroundColor: "var(--color-background)",
                  borderColor:
                    "color-mix(in srgb, var(--color-primary) 32%, transparent)",
                }}
              >
                Daftar Undangan
              </Link>
            ) : null}

            <Link
              href={publicPreviewHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border px-4 text-sm font-medium transition-colors hover:bg-[var(--color-primary-surface)] active:opacity-80"
              style={{
                backgroundColor: "var(--color-primary-surface)",
                borderColor:
                  "color-mix(in srgb, var(--color-primary) 28%, transparent)",
                color: "var(--color-accent)",
              }}
            >
              {session.role === "couple" ? "Lihat Undangan" : "Beranda"}
            </Link>
            <LogoutButton redirectTo={logoutRedirectTo} />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
