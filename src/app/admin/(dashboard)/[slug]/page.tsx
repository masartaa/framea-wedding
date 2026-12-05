import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ContentManager } from "@/components/admin/ContentManager";
import { canAccessInvitation, getAdminSession } from "@/lib/auth";
import { getAllTemplateBundles } from "@/lib/custom-themes";
import { getInvitationBySlugFresh } from "@/lib/invitations";

interface AdminInvitationPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: AdminInvitationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const session = await getAdminSession();
  if (!session || !canAccessInvitation(session, slug)) {
    return {
      title: "Framea Admin",
    };
  }

  const invitation = await getInvitationBySlugFresh(slug);
  if (!invitation) {
    return {
      title: "Undangan Tidak Ditemukan | Framea Admin",
    };
  }
  return {
    title: `Kelola ${invitation.label} | Framea Admin`,
  };
}

export default async function AdminInvitationPage({
  params,
}: AdminInvitationPageProps) {
  const { slug } = await params;
  const session = await getAdminSession();
  if (!session) {
    redirect(`/login?slug=${encodeURIComponent(slug)}`);
  }

  if (!canAccessInvitation(session, slug)) {
    redirect(session.role === "couple" ? `/admin/${session.slug}` : "/admin");
  }

  const [invitation, templateBundles] = await Promise.all([
    getInvitationBySlugFresh(slug),
    getAllTemplateBundles(),
  ]);
  if (!invitation) {
    notFound();
  }

  return (
    <ContentManager
      invitationSlug={invitation.slug}
      invitationLabel={invitation.label}
      initialConfig={invitation.config}
      initialSource="database"
      initialUpdatedAt={invitation.updatedAt}
      templateBundles={templateBundles}
    />
  );
}
