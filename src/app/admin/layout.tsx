import type { Metadata } from "next";
import { EXTRA_THEME_FONT_VARIABLES } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Admin | Framea Wedding Invitation",
  description: "Panel admin untuk mengelola undangan pernikahan Framea.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`admin-monochrome min-h-dvh ${EXTRA_THEME_FONT_VARIABLES}`}>
      {children}
    </div>
  );
}
