import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { validateReferralCodeForCheckout } from "@/lib/orders";
import { getPlatformSettings } from "@/lib/platform-settings";
import {
  checkOrderLookupRateLimit,
  getClientIp,
  recordOrderLookup,
} from "@/lib/rate-limit";

const validateReferralSchema = z.object({
  code: z.string().trim().min(1, "Masukkan kode referal terlebih dahulu.").max(40),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = await checkOrderLookupRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        valid: false,
        error: `Terlalu banyak percobaan. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
      },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { valid: false, error: "Format permintaan tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = validateReferralSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        valid: false,
        error:
          parsed.error.issues[0]?.message ?? "Kode referal tidak valid.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  await recordOrderLookup(ip);

  try {
    const settings = await getPlatformSettings();
    const result = await validateReferralCodeForCheckout(
      parsed.data.code,
      settings.promoPrice
    );
    return NextResponse.json(result, {
      status: result.valid ? 200 : 400,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Gagal memeriksa kode referal.";
    console.error(`Gagal validasi referal: ${message}`);
    return NextResponse.json(
      { valid: false, error: "Gagal memeriksa kode referal." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
