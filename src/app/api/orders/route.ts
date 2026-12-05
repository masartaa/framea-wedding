import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { orders } from "@/db/schema";
import { SITE_ORIGIN } from "@/lib/marketing";
import {
  createSnapTransaction,
  isMidtransConfigured,
} from "@/lib/midtrans";
import {
  checkSlugAvailability,
  fulfillPaidOrder,
  generateOrderId,
  toPublicOrderStatusView,
  validateReferralCodeForCheckout,
} from "@/lib/orders";
import { hashPassword } from "@/lib/password-hash";
import {
  getPlatformSettings,
  normalizeIndonesianWhatsApp,
} from "@/lib/platform-settings";
import {
  checkOrderRateLimit,
  getClientIp,
  recordOrderSubmission,
} from "@/lib/rate-limit";
import { TEMPLATE_BUNDLES } from "@/lib/theme-presets";

const VALID_TEMPLATE_IDS = new Set<string>(
  TEMPLATE_BUNDLES.map((bundle) => bundle.id)
);

const createOrderSchema = z.object({
  groomNickname: z
    .string()
    .trim()
    .min(1, "Nama panggilan mempelai pria wajib diisi.")
    .max(40, "Nama panggilan maksimal 40 karakter."),
  brideNickname: z
    .string()
    .trim()
    .min(1, "Nama panggilan mempelai wanita wajib diisi.")
    .max(40, "Nama panggilan maksimal 40 karakter."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug alamat minimal 2 karakter.")
    .max(80, "Slug alamat maksimal 80 karakter."),
  password: z
    .string()
    .trim()
    .min(6, "Sandi panel pemilik minimal 6 karakter.")
    .max(120, "Sandi maksimal 120 karakter."),
  templateId: z.string().trim().default("amplop-klasik"),
  customerName: z
    .string()
    .trim()
    .min(2, "Nama pemesan wajib diisi.")
    .max(120, "Nama pemesan maksimal 120 karakter."),
  customerEmail: z
    .string()
    .trim()
    .email("Format alamat email tidak valid.")
    .max(160, "Email terlalu panjang."),
  customerPhone: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp minimal 9 digit.")
    .max(30, "Nomor WhatsApp terlalu panjang."),
  referralCode: z.string().trim().max(40).optional().default(""),
  website: z.string().max(100).optional().default(""),
});

function resolveSiteOrigin(request: NextRequest): string {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? "https";
  if (host) {
    const cleanHost = host.split(",")[0]?.trim();
    if (cleanHost) {
      return `${proto}://${cleanHost}`;
    }
  }
  return SITE_ORIGIN;
}

export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "Layanan pesanan belum dikonfigurasi." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const ip = getClientIp(request.headers);
  const limit = await checkOrderRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak permintaan pesanan. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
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

  const parsed = createOrderSchema.safeParse(body);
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
          parsed.error.issues[0]?.message ?? "Mohon lengkapi formulir pesanan.",
        fieldErrors,
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      { error: "Permintaan ditolak." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const settings = await getPlatformSettings();
  if (!settings.checkoutEnabled) {
    return NextResponse.json(
      {
        error:
          "Checkout mandiri sedang ditutup sementara. Silakan hubungi kami lewat WhatsApp untuk pemesanan.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const slugCheck = await checkSlugAvailability(parsed.data.slug);
  if (!slugCheck.available) {
    return NextResponse.json(
      {
        error: slugCheck.reason ?? "Slug tidak tersedia.",
        fieldErrors: { slug: slugCheck.reason ?? "Slug tidak tersedia." },
      },
      { status: 409, headers: { "Cache-Control": "no-store" } }
    );
  }

  const basePrice = settings.promoPrice;
  let discountAmount = 0;
  let finalAmount = basePrice;
  let referralCodeId: number | null = null;
  let referralCodeSnapshot: string | null = null;

  if (parsed.data.referralCode.trim()) {
    const refCheck = await validateReferralCodeForCheckout(
      parsed.data.referralCode,
      basePrice
    );
    if (!refCheck.valid || !refCheck.referral) {
      return NextResponse.json(
        {
          error: refCheck.error ?? "Kode referal tidak valid.",
          fieldErrors: {
            referralCode: refCheck.error ?? "Kode referal tidak valid.",
          },
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    discountAmount = refCheck.referral.discountAmount;
    finalAmount = refCheck.referral.finalAmount;
    referralCodeId = refCheck.referral.id;
    referralCodeSnapshot = refCheck.referral.code;
  }

  if (finalAmount > 0 && finalAmount < 1000) {
    finalAmount = 1000;
  }

  if (finalAmount > 0 && !isMidtransConfigured()) {
    return NextResponse.json(
      {
        error:
          "Gerbang pembayaran Midtrans belum aktif di server. Silakan hubungi admin lewat WhatsApp.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  await recordOrderSubmission(ip);

  const templateId = VALID_TEMPLATE_IDS.has(parsed.data.templateId)
    ? parsed.data.templateId
    : "amplop-klasik";
  const orderId = generateOrderId();
  const label = `${parsed.data.groomNickname} & ${parsed.data.brideNickname}`;
  const passwordHash = hashPassword(parsed.data.password);
  const normalizedPhone = normalizeIndonesianWhatsApp(
    parsed.data.customerPhone
  );
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60 * 60 * 1000);

  try {
    let snapToken: string | null = null;
    let snapRedirectUrl: string | null = null;

    if (finalAmount > 0) {
      const origin = resolveSiteOrigin(request);
      const finishUrl = `${origin}/pesan/status?order_id=${encodeURIComponent(orderId)}`;
      const snap = await createSnapTransaction({
        orderId,
        grossAmount: finalAmount,
        itemName: `Undangan Digital Framea (${label})`,
        customerName: parsed.data.customerName,
        customerEmail: parsed.data.customerEmail.toLowerCase(),
        customerPhone: normalizedPhone,
        finishUrl,
        paymentChannelMode: settings.paymentChannelMode,
        expiryMinutes: 60,
      });
      snapToken = snap.token;
      snapRedirectUrl = snap.redirectUrl;
    }

    const db = getDb();
    await db.insert(orders).values({
      orderId,
      slug: slugCheck.normalizedSlug,
      label,
      groomNickname: parsed.data.groomNickname,
      brideNickname: parsed.data.brideNickname,
      templateId,
      passwordHash,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail.toLowerCase(),
      customerPhone: normalizedPhone,
      basePrice,
      discountAmount,
      finalAmount,
      referralCodeId,
      referralCodeSnapshot,
      status: "pending",
      snapToken,
      snapRedirectUrl,
      expiresAt,
      createdAt: now,
      updatedAt: now,
    });

    if (finalAmount === 0) {
      const fulfilled = await fulfillPaidOrder(orderId, {
        paymentType: "voucher_100",
      });
      return NextResponse.json(
        {
          ok: true,
          orderId,
          instantActivated: true,
          redirectUrl: `/pesan/status?order_id=${encodeURIComponent(orderId)}`,
          order: fulfilled ? toPublicOrderStatusView(fulfilled) : null,
        },
        { status: 201, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        orderId,
        instantActivated: false,
        redirectUrl: snapRedirectUrl,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Gagal memproses pesanan.";
    console.error(`Gagal membuat order ${orderId}: ${message}`);
    return NextResponse.json(
      {
        error:
          "Gagal membuat sesi pembayaran. Mohon periksa data Anda dan coba lagi.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
