"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function LandingHeaderNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor:
          "color-mix(in srgb, var(--color-background) 88%, transparent)",
        borderColor: "var(--color-primary-border)",
      }}
    >
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="font-heading inline-flex min-h-11 items-center gap-2.5 text-lg leading-tight font-semibold tracking-tight transition-opacity hover:opacity-80 sm:text-xl"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rotate-45"
            style={{ backgroundColor: "var(--color-primary)" }}
          />
          <span>Framea</span>
          <span className="hidden text-xs font-normal opacity-75 sm:inline">
            Wedding Invitation
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 md:flex"
        >
          <Link
            href="/#katalog-template"
            className="inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium transition-colors hover:bg-[var(--color-secondary)]"
          >
            Template
          </Link>
          <Link
            href="/#fitur"
            className="inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium transition-colors hover:bg-[var(--color-secondary)]"
          >
            Fitur
          </Link>
          <Link
            href="/contoh"
            className="inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold transition-colors hover:bg-[var(--color-secondary)]"
            style={{ color: "var(--color-accent)" }}
          >
            Contoh Undangan
          </Link>
          <Link
            href="/login"
            className="ml-1 inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border px-4 text-sm font-medium transition-colors hover:bg-[var(--color-secondary)] active:opacity-80"
            style={{
              borderColor: "var(--color-primary-border)",
              backgroundColor: "var(--color-primary-surface)",
              color: "var(--color-text)",
            }}
          >
            Login
          </Link>
          <Link
            href="/pesan"
            className="ml-1.5 inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl px-4 text-sm font-semibold transition-opacity hover:opacity-90 active:opacity-80"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--color-on-primary)",
            }}
          >
            Pesan Sekarang
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="landing-mobile-menu"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border px-4 text-sm font-medium transition-colors hover:bg-[var(--color-secondary)] active:opacity-80"
            style={{
              borderColor:
                "color-mix(in srgb, var(--color-primary) 42%, transparent)",
              color: "var(--color-text)",
            }}
          >
            {isMenuOpen ? "Tutup" : "Menu"}
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <nav
          id="landing-mobile-menu"
          aria-label="Navigasi ponsel"
          className="border-t px-5 py-3 md:hidden"
          style={{
            backgroundColor: "var(--color-secondary)",
            borderColor:
              "color-mix(in srgb, var(--color-primary) 22%, transparent)",
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Link
              href="/#katalog-template"
              onClick={closeMenu}
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium transition-colors hover:bg-[var(--color-primary-surface)]"
            >
              Koleksi Template
            </Link>
            <Link
              href="/#fitur"
              onClick={closeMenu}
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium transition-colors hover:bg-[var(--color-primary-surface)]"
            >
              Fitur Undangan
            </Link>
            <Link
              href="/pesan"
              onClick={closeMenu}
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium transition-colors hover:bg-[var(--color-primary-surface)]"
            >
              Pesan Langsung
            </Link>
            <Link
              href="/pesan/status"
              onClick={closeMenu}
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium transition-colors hover:bg-[var(--color-primary-surface)]"
            >
              Cek Status Pesanan
            </Link>
            <Link
              href="/contoh"
              onClick={closeMenu}
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold transition-colors hover:bg-[var(--color-primary-surface)]"
              style={{ color: "var(--color-accent)" }}
            >
              Lihat Contoh Undangan
            </Link>
            <Link
              href="/login"
              onClick={closeMenu}
              className="mt-1 inline-flex min-h-11 items-center justify-center rounded-xl border px-4 text-sm font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--color-primary)",
                borderColor: "var(--color-primary)",
                color: "var(--color-on-primary)",
              }}
            >
              Login
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
