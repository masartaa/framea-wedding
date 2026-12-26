import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationShell } from "@/components/invitation/InvitationShell";
import { EXTRA_THEME_FONT_VARIABLES } from "@/lib/fonts";
import { formatEventDateFull, isSafeExternalUrl } from "@/lib/format";
import {
  extractFirstQueryValue,
  resolveInvitationGuestAccess,
  type GuestCredential,
} from "@/lib/guest-access";
import { scopeConfigForGuestEvents } from "@/lib/guest-utils";
import { getInvitationBySlug } from "@/lib/invitations";

interface InvitationPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const NOT_FOUND_METADATA: Metadata = {
  title: "Undangan Tidak Ditemukan | Framea",
  robots: {
    index: false,
    follow: false,
  },
};

export async function generateMetadata({
  params,
  searchParams,
}: InvitationPageProps): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const invitation = await getInvitationBySlug(slug);

  if (!invitation) {
    return NOT_FOUND_METADATA;
  }

  const access = await resolveInvitationGuestAccess({
    invitationId: invitation.id,
    invitationSlug: invitation.slug,
    requireRegisteredGuest:
      invitation.config.guestAccess?.requireRegisteredGuest ?? true,
    codeParam: extractFirstQueryValue(query.k),
    toParam: extractFirstQueryValue(query.to),
    allowAdminSession: true,
  });

  if (!access.allowed) {
    return NOT_FOUND_METADATA;
  }

  const config = scopeConfigForGuestEvents(
    invitation.config,
    access.allowedEventIds
  );
  const coupleTitle = `${config.couple.groom.nickname} & ${config.couple.bride.nickname}`;
  const title = `Undangan Pernikahan ${coupleTitle}`;
  const formattedDate = formatEventDateFull(config.general.eventDate);
  const description = `${config.general.eventTitle} · ${formattedDate}, ${config.general.eventTimeStart}–${config.general.eventTimeEnd} ${config.general.eventTimezone} di ${config.general.venueName}.`;
  const ogPhoto =
    (config.media.coverPhotoUrl ?? "").trim() ||
    config.media.heroPhotoUrl.trim();
  const hasOgImage = isSafeExternalUrl(ogPhoto);

  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title,
      description,
      type: "website",
      locale: "id_ID",
      ...(hasOgImage ? { images: [{ url: ogPhoto, alt: title }] } : {}),
    },
    twitter: {
      card: hasOgImage ? "summary_large_image" : "summary",
      title,
      description,
      ...(hasOgImage ? { images: [ogPhoto] } : {}),
    },
  };
}

export default async function InvitationBySlugPage({
  params,
  searchParams,
}: InvitationPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const invitation = await getInvitationBySlug(slug);

  if (!invitation) {
    notFound();
  }

  const access = await resolveInvitationGuestAccess({
    invitationId: invitation.id,
    invitationSlug: invitation.slug,
    requireRegisteredGuest:
      invitation.config.guestAccess?.requireRegisteredGuest ?? true,
    codeParam: extractFirstQueryValue(query.k),
    toParam: extractFirstQueryValue(query.to),
    allowAdminSession: true,
  });

  if (!access.allowed) {
    notFound();
  }

  let guestCredential: GuestCredential | undefined;
  if (access.source === "code" && access.guestCode) {
    guestCredential = { k: access.guestCode };
  } else if (access.source === "legacy_to") {
    guestCredential = { to: access.guestName };
  }

  const scopedConfig = scopeConfigForGuestEvents(
    invitation.config,
    access.allowedEventIds
  );

  return (
    <div className={EXTRA_THEME_FONT_VARIABLES}>
      <InvitationShell
        config={scopedConfig}
        invitationSlug={invitation.slug}
        guestName={access.guestName}
        guestCredential={guestCredential}
      />
    </div>
  );
}
