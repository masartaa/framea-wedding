import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  lookupOrderBySlugAndEmail,
  syncOrderWithMidtrans,
  toPublicOrderStatusView,
} from "@/lib/orders";
import {
  checkOrderLookupRateLimit,
  getClientIp,
  recordOrderLookup,
} from "@/lib/rate-limit";

const lookupSchema = z.union([
  z.object({
    orderId: z.string().trim().min(4, "Masukkan ID pesanan yang valid.").max(64),
  }),
  z.object({
    slug: z.string().trim().min(2, "Masukkan slug undangan.").max(80),
    email: z.string().trim().email("Masukkan email yang dipakai saat memesan.").max(160),
  }),
]);

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = await checkOrderLookupRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan pencarian. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
      },
      { status: 429, headers: { "Cache-Control": "no-store" } }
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

  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Masukkan ID Pesanan, atau pasangan Slug dan Email.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  await recordOrderLookup(ip);

  try {
    let foundOrderId: string | null = null;
    if ("orderId" in parsed.data) {
      foundOrderId = parsed.data.orderId;
    } else {
      const matched = await lookupOrderBySlugAndEmail(
        parsed.data.slug,
        parsed.data.email
      );
      foundOrderId = matched?.orderId ?? null;
    }

    if (!foundOrderId) {
      return NextResponse.json(
        {
          error:
            "Pesanan tidak ditemukan. Periksa kembali ID pesanan atau kombinasi slug dan email Anda.",
        },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const synced = await syncOrderWithMidtrans(foundOrderId);
    if (!synced) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { order: toPublicOrderStatusView(synced) },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Gagal mencari pesanan.";
    console.error(`Gagal lookup order: ${message}`);
    return NextResponse.json(
      { error: "Gagal mencari pesanan saat ini." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
