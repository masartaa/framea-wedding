import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { referralCodes } from "@/db/schema";
import { requireSuperAdminSession } from "@/lib/auth";
import {
  listReferralCodesWithStats,
  normalizeReferralCode,
} from "@/lib/orders";

const createReferralSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(2, "Kode minimal 2 karakter.")
      .max(40, "Kode maksimal 40 karakter.")
      .transform(normalizeReferralCode)
      .refine(
        (value) => value.length >= 2,
        "Gunakan huruf, angka, garis bawah (_), atau tanda hubung (-)."
      ),
    partnerName: z.string().trim().max(120).optional().default(""),
    discountType: z.enum(["percent", "fixed"]),
    discountValue: z.coerce
      .number()
      .int("Nilai potongan harus berupa angka bulat.")
      .min(1, "Nilai potongan minimal 1."),
    maxUses: z
      .union([
        z.literal(""),
        z.null(),
        z.coerce.number().int().min(1, "Batas pemakaian minimal 1.").max(100000),
      ])
      .optional()
      .transform((value) => (value === "" || value === undefined ? null : value)),
    expiresAt: z
      .union([z.literal(""), z.null(), z.string().trim()])
      .optional()
      .transform((value) => {
        if (!value) {
          return null;
        }
        const date = new Date(
          value.length === 10 ? `${value}T23:59:59+07:00` : value
        );
        return Number.isNaN(date.getTime()) ? "INVALID" : date;
      }),
    isActive: z.boolean().optional().default(true),
  })
  .refine(
    (data) =>
      data.discountType !== "percent" ||
      (data.discountValue >= 1 && data.discountValue <= 100),
    {
      message: "Diskon persen harus antara 1 sampai 100.",
      path: ["discountValue"],
    }
  )
  .refine(
    (data) =>
      data.discountType !== "fixed" || data.discountValue <= 50000000,
    {
      message: "Nominal potongan maksimal Rp50.000.000.",
      path: ["discountValue"],
    }
  )
  .refine((data) => data.expiresAt !== "INVALID", {
    message: "Format tanggal berlaku tidak valid.",
    path: ["expiresAt"],
  });

function isUniqueViolationError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const err = error as {
    code?: unknown;
    cause?: { code?: unknown };
    message?: unknown;
  };
  if (err.code === "23505" || err.cause?.code === "23505") {
    return true;
  }
  return (
    typeof err.message === "string" &&
    err.message.toLowerCase().includes("duplicate key")
  );
}

export async function GET() {
  const auth = await requireSuperAdminSession();
  if (!auth.ok) {
    return auth.response;
  }

  const referrals = await listReferralCodesWithStats();
  return NextResponse.json(
    { referrals },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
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

  const parsed = createReferralSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Data kode referal tidak valid.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const db = getDb();
    const now = new Date();
    const expiresDate =
      parsed.data.expiresAt instanceof Date ? parsed.data.expiresAt : null;

    await db.insert(referralCodes).values({
      code: parsed.data.code,
      partnerName: parsed.data.partnerName,
      discountType: parsed.data.discountType,
      discountValue: parsed.data.discountValue,
      maxUses: parsed.data.maxUses,
      expiresAt: expiresDate,
      isActive: parsed.data.isActive,
      createdAt: now,
      updatedAt: now,
    });

    const referrals = await listReferralCodesWithStats();
    return NextResponse.json(
      { ok: true, referrals },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: unknown) {
    if (isUniqueViolationError(error)) {
      return NextResponse.json(
        { error: `Kode "${parsed.data.code}" sudah terdaftar. Gunakan kode lain.` },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }

    const message =
      error instanceof Error ? error.message : "Gagal membuat kode referal.";
    console.error(`Gagal membuat kode referal: ${message}`);
    return NextResponse.json(
      { error: "Gagal menyimpan kode referal." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
