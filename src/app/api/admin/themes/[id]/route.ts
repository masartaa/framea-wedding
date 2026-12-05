import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/db";
import { customThemes } from "@/db/schema";
import { requireSuperAdminSession } from "@/lib/auth";
import { customThemePayloadSchema } from "@/lib/custom-themes";

function revalidateThemeSurfaces() {
  revalidatePath("/");
  revalidatePath("/contoh");
  revalidatePath("/pesan");
}

function parseId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSuperAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Akses khusus Super Admin." },
      { status: 403 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "ID tema tidak valid." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  const parsed = customThemePayloadSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { ok: false, error: firstIssue?.message ?? "Data tema tidak valid." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [updated] = await db
      .update(customThemes)
      .set({
        slug: parsed.data.slug,
        name: parsed.data.name,
        category: parsed.data.category,
        tagline: parsed.data.tagline,
        isPublished: parsed.data.isPublished,
        themeConfig: parsed.data.theme,
        updatedAt: new Date(),
      })
      .where(eq(customThemes.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "Tema tidak ditemukan." },
        { status: 404 }
      );
    }

    revalidateThemeSurfaces();

    return NextResponse.json({
      ok: true,
      theme: {
        id: updated.id,
        slug: updated.slug,
        name: updated.name,
        category: updated.category,
        tagline: updated.tagline,
        isPublished: updated.isPublished,
        theme: updated.themeConfig,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("unique") || message.includes("duplicate")) {
      return NextResponse.json(
        { ok: false, error: "Slug tema sudah dipakai tema lain." },
        { status: 409 }
      );
    }
    console.error("Gagal memperbarui tema kustom:", error);
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui tema." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireSuperAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Akses khusus Super Admin." },
      { status: 403 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "ID tema tidak valid." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(customThemes)
      .where(eq(customThemes.id, id))
      .returning({ id: customThemes.id });

    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: "Tema tidak ditemukan." },
        { status: 404 }
      );
    }

    revalidateThemeSurfaces();

    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (error) {
    console.error("Gagal menghapus tema kustom:", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menghapus tema." },
      { status: 500 }
    );
  }
}
