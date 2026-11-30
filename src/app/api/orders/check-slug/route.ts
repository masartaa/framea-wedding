import { NextResponse, type NextRequest } from "next/server";
import { checkSlugAvailability } from "@/lib/orders";

export async function GET(request: NextRequest) {
  const rawSlug = request.nextUrl.searchParams.get("slug") ?? "";
  if (!rawSlug.trim()) {
    return NextResponse.json(
      {
        available: false,
        normalizedSlug: "",
        reason: "Masukkan alamat slug yang diinginkan.",
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const result = await checkSlugAvailability(rawSlug);
    return NextResponse.json(result, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Gagal memeriksa slug.";
    console.error(`Gagal memeriksa ketersediaan slug: ${message}`);
    return NextResponse.json(
      {
        available: false,
        normalizedSlug: "",
        reason: "Tidak dapat memeriksa ketersediaan slug saat ini.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
