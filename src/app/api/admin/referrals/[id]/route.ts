import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { referralCodes } from "@/db/schema";
import { requireSuperAdminSession } from "@/lib/auth";
import { listReferralCodesWithStats } from "@/lib/orders";

const updateReferralSchema = z
  .object({
    partnerName: z.string().trim().max(120).optional(),
    discountType: z.enum(["percent", "fixed"]).optional(),
    discountValue: z.coerce.number().int().min(1).max(50000000).optional(),
    maxUses: z
      .union([
        z.literal(""),
        z.null(),
        z.coerce.number().int().min(1).max(100000),
      ])
      .optional(),
    expiresAt: z.union([z.literal(""), z.null(), z.string().trim()]).optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.discountType !== "percent" ||
      data.discountValue === undefined ||
      data.discountValue <= 100,
    {
      message: "Diskon persen harus antara 1 sampai 100.",
      path: ["discountValue"],
    }
  );

function parseId(raw: string): number | null {
  const num = Number.parseInt(raw, 10);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireSuperAdminSession();
  if (!auth.ok) {
    return auth.response;
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json(
      { error: "ID kode referal tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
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

  const parsed = updateReferralSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Data pembaruan tidak valid.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const db = getDb();
    const updatePayload: Partial<typeof referralCodes.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (parsed.data.partnerName !== undefined) {
      updatePayload.partnerName = parsed.data.partnerName;
    }
    if (parsed.data.discountType !== undefined) {
      updatePayload.discountType = parsed.data.discountType;
    }
    if (parsed.data.discountValue !== undefined) {
      updatePayload.discountValue = parsed.data.discountValue;
    }
    if (parsed.data.maxUses !== undefined) {
      updatePayload.maxUses =
        parsed.data.maxUses === "" ? null : parsed.data.maxUses;
    }
    if (parsed.data.expiresAt !== undefined) {
      if (!parsed.data.expiresAt) {
        updatePayload.expiresAt = null;
      } else {
        const date = new Date(
          parsed.data.expiresAt.length === 10
            ? `${parsed.data.expiresAt}T23:59:59+07:00`
            : parsed.data.expiresAt
        );
        if (Number.isNaN(date.getTime())) {
          return NextResponse.json(
            { error: "Format tanggal berlaku tidak valid." },
            { status: 400, headers: { "Cache-Control": "no-store" } }
          );
        }
        updatePayload.expiresAt = date;
      }
    }
    if (parsed.data.isActive !== undefined) {
      updatePayload.isActive = parsed.data.isActive;
    }

    const [updated] = await db
      .update(referralCodes)
      .set(updatePayload)
      .where(eq(referralCodes.id, id))
      .returning({ id: referralCodes.id });

    if (!updated) {
      return NextResponse.json(
        { error: "Kode referal tidak ditemukan." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const referrals = await listReferralCodesWithStats();
    return NextResponse.json(
      { ok: true, referrals },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Gagal memperbarui kode referal.";
    console.error(`Gagal update referral ${id}: ${message}`);
    return NextResponse.json(
      { error: "Gagal memperbarui kode referal." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireSuperAdminSession();
  if (!auth.ok) {
    return auth.response;
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json(
      { error: "ID kode referal tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const db = getDb();
    const [deleted] = await db
      .delete(referralCodes)
      .where(eq(referralCodes.id, id))
      .returning({ id: referralCodes.id });

    if (!deleted) {
      return NextResponse.json(
        { error: "Kode referal tidak ditemukan." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const referrals = await listReferralCodesWithStats();
    return NextResponse.json(
      { ok: true, referrals },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Gagal menghapus kode referal.";
    console.error(`Gagal hapus referral ${id}: ${message}`);
    return NextResponse.json(
      { error: "Gagal menghapus kode referal." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
