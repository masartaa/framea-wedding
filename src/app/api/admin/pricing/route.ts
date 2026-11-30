import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { requireSuperAdminSession } from "@/lib/auth";
import {
  isMidtransConfigured,
  isMidtransProduction,
} from "@/lib/midtrans";
import {
  getPlatformSettings,
  PLATFORM_SETTINGS_CACHE_TAG,
  platformSettingsSchema,
  savePlatformSettings,
  toPlatformPricingView,
} from "@/lib/platform-settings";

export async function GET() {
  const auth = await requireSuperAdminSession();
  if (!auth.ok) {
    return auth.response;
  }

  const settings = await getPlatformSettings();
  return NextResponse.json(
    {
      settings,
      view: toPlatformPricingView(settings),
      midtrans: {
        configured: isMidtransConfigured(),
        isProduction: isMidtransProduction(),
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(request: NextRequest) {
  const auth = await requireSuperAdminSession();
  if (!auth.ok) {
    return auth.response;
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = platformSettingsSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".");
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Pengaturan toko tidak valid.",
        fieldErrors,
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const { settings, updatedAt } = await savePlatformSettings(parsed.data);

    revalidateTag(PLATFORM_SETTINGS_CACHE_TAG, "max");
    revalidatePath("/");
    revalidatePath("/pesan");
    revalidatePath("/contoh");
    revalidatePath("/syarat-ketentuan");
    revalidatePath("/opengraph-image");
    revalidatePath("/admin");

    return NextResponse.json(
      {
        ok: true,
        settings,
        view: toPlatformPricingView(settings),
        updatedAt,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Gagal menyimpan pengaturan toko.";
    console.error(`Gagal menyimpan platform_settings: ${message}`);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan toko ke database." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
