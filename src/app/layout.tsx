import type { Metadata } from "next";
import { BASE_FONT_VARIABLES } from "@/lib/fonts";
import { SITE_ORIGIN } from "@/lib/marketing";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "Framea Wedding Invitation",
  description: "Undangan pernikahan digital Framea Wedding Invitation.",
  verification: {
    google: "1NjcyAep8-rif9iO1ABuQpB4wbUfwqm6yt8ZT27mYvg",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={BASE_FONT_VARIABLES}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
