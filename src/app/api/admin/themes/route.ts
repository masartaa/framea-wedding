import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/db";
import { customThemes } from "@/db/schema";
import { requireSuperAdminSession } from "@/lib/auth";
import {
  customThemePayloadSchema,
  listAllCustomThemes,
} from "@/lib/custom-themes";

function revalidateThemeSurfaces() {
  revalidatePath("/");
  revalidatePath("/contoh");
  revalidatePath("/pesan");
}

export async function GET() {
  const session = await requireSuperAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Akses khusus Super Admin." },
      { status: 403 }
    );
  }

  const themes = await listAllCustomThemes();
  return NextResponse.json({ ok: true, themes });
}

export async function POST(request: NextRequest) {
  const session = await requireSuperAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Akses khusus Super Admin." },
      { status: 403 }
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
      {
        ok: false,
        error: firstIssue?.message ?? "Data tema tidak valid.",
      },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [created] = await db
      .insert(customThemes)
      .values({
        slug: parsed.data.slug,
        name: parsed.data.name,
        category: parsed.data.category,
        tagline: parsed.data.tagline,
        isPublished: parsed.data.isPublished,
        themeConfig: parsed.data.theme,
      })
      .returning();

    revalidateThemeSurfaces();

    return NextResponse.json(
      {
        ok: true,
        theme: {
          id: created.id,
          slug: created.slug,
          name: created.name,
          category: created.category,
          tagline: created.tagline,
          isPublished: created.isPublished,
          theme: created.themeConfig,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("unique") || message.includes("duplicate")) {
      return NextResponse.json(
        { ok: false, error: "Slug tema sudah digunakan. Pilih slug lain." },
        { status: 409 }
      );
    }
    console.error("Gagal menyimpan tema kustom:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Gagal menyimpan tema ke database. Pastikan tabel custom_themes sudah di-push.",
      },
      { status: 500 }
    );
  }
}
