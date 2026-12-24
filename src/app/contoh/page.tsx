import type { Metadata } from "next";
import { DemoInvitationExperience } from "@/components/invitation/DemoInvitationExperience";
import { EXTRA_THEME_FONT_VARIABLES } from "@/lib/fonts";
import { SITE_ORIGIN } from "@/lib/marketing";

export const metadata: Metadata = {
  title: "Contoh Undangan Pernikahan Digital | Framea",
  description:
    "Coba langsung 10 template contoh undangan pernikahan digital Framea dengan 9 palet warna, animasi buka 3D, sampul personal, RSVP, dan ucapan tamu.",
  alternates: {
    canonical: "/contoh",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Contoh Undangan Pernikahan Digital | Framea",
    description:
      "Rasakan langsung 10 template undangan pernikahan digital Framea di HP Anda, lengkap dengan animasi buka 3D, ganti tema, Google Maps, RSVP, dan ucapan.",
    url: "/contoh",
    type: "website",
    locale: "id_ID",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Contoh Undangan Pernikahan Digital Framea",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contoh Undangan Pernikahan Digital | Framea",
    description:
      "Coba langsung 10 template contoh undangan pernikahan digital Framea di HP Anda.",
    images: ["/opengraph-image"],
  },
};

export default function DemoInvitationPage() {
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
        name: "Contoh Undangan",
        item: `${SITE_ORIGIN}/contoh`,
      },
    ],
  };

  return (
    <div className={EXTRA_THEME_FONT_VARIABLES}>
      <script type="application/ld+json">
        {JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c")}
      </script>
      <DemoInvitationExperience />
    </div>
  );
}
