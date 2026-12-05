import { randomBytes } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { invitations, orders, referralCodes } from "@/db/schema";
import { DEFAULT_SITE_CONFIG, type SiteConfig } from "@/lib/config-schema";
import {
  getInvitationCacheTag,
  isValidInvitationSlug,
  normalizeInvitationSlug,
} from "@/lib/invitation-slug";
import { INVITATIONS_LIST_CACHE_TAG } from "@/lib/invitations";
import {
  fetchMidtransTransactionStatus,
  mapMidtransStatusToOrderStatus,
} from "@/lib/midtrans";
import { formatRupiah } from "@/lib/platform-settings";
import { findTemplateBundleById } from "@/lib/custom-themes";
import { TEMPLATE_BUNDLES } from "@/lib/theme-presets";

export type OrderStatus = "pending" | "paid" | "expired" | "failed";

export interface ReferralValidationResult {
  valid: boolean;
  error?: string;
  referral?: {
    id: number;
    code: string;
    partnerName: string;
    discountType: "percent" | "fixed";
    discountValue: number;
    discountAmount: number;
    finalAmount: number;
    summaryLabel: string;
  };
}

export interface OrderRecordView {
  id: number;
  orderId: string;
  slug: string;
  label: string;
  groomNickname: string;
  brideNickname: string;
  templateId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  basePrice: number;
  discountAmount: number;
  finalAmount: number;
  referralCodeSnapshot: string | null;
  status: OrderStatus;
  paymentType: string | null;
  midtransTransactionId: string | null;
  snapRedirectUrl: string | null;
  invitationId: number | null;
  expiresAt: string;
  paidAt: string | null;
  createdAt: string;
}

export interface PublicOrderStatusView {
  orderId: string;
  slug: string;
  label: string;
  templateId: string;
  basePrice: number;
  discountAmount: number;
  finalAmount: number;
  referralCodeSnapshot: string | null;
  status: OrderStatus;
  paymentType: string | null;
  snapRedirectUrl: string | null;
  isInvitationReady: boolean;
  expiresAt: string;
  paidAt: string | null;
  createdAt: string;
}

export interface ReferralCodeAdminView {
  id: number;
  code: string;
  partnerName: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  maxUses: number | null;
  usedCount: number;
  paidOrdersCount: number;
  paidRevenueTotal: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export function normalizeReferralCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 40);
}

export function generateOrderId(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `FRM-${y}${m}${d}-${suffix}`;
}

export function calculateReferralDiscount(
  basePrice: number,
  discountType: "percent" | "fixed",
  discountValue: number
): { discountAmount: number; finalAmount: number } {
  const safeBase = Math.max(0, Math.round(basePrice));
  const rawDiscount =
    discountType === "percent"
      ? Math.round((safeBase * Math.min(100, Math.max(0, discountValue))) / 100)
      : Math.max(0, Math.round(discountValue));
  const discountAmount = Math.min(safeBase, rawDiscount);
  const finalAmount = Math.max(0, safeBase - discountAmount);
  return { discountAmount, finalAmount };
}

export async function checkSlugAvailability(rawSlug: string): Promise<{
  available: boolean;
  normalizedSlug: string;
  reason?: string;
}> {
  const normalizedSlug = normalizeInvitationSlug(rawSlug);
  if (!isValidInvitationSlug(normalizedSlug)) {
    return {
      available: false,
      normalizedSlug,
      reason:
        "Slug tidak valid atau memakai kata sistem. Gunakan huruf kecil, angka, dan tanda hubung (-), minimal 2 karakter.",
    };
  }

  if (!process.env.DATABASE_URL) {
    return { available: true, normalizedSlug };
  }

  const db = getDb();
  const [existingInvitation] = await db
    .select({ id: invitations.id })
    .from(invitations)
    .where(eq(invitations.slug, normalizedSlug))
    .limit(1);

  if (existingInvitation) {
    return {
      available: false,
      normalizedSlug,
      reason: `Alamat /${normalizedSlug} sudah digunakan. Silakan pilih variasi lain.`,
    };
  }

  const now = new Date();
  const [pendingOrder] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        eq(orders.slug, normalizedSlug),
        eq(orders.status, "pending"),
        gt(orders.expiresAt, now)
      )
    )
    .limit(1);

  if (pendingOrder) {
    return {
      available: false,
      normalizedSlug,
      reason: `Alamat /${normalizedSlug} sedang dipesan pembeli lain. Coba slug lain atau tunggu beberapa saat.`,
    };
  }

  return { available: true, normalizedSlug };
}

export async function validateReferralCodeForCheckout(
  rawCode: string,
  basePrice: number
): Promise<ReferralValidationResult> {
  const code = normalizeReferralCode(rawCode);
  if (!code) {
    return { valid: false, error: "Masukkan kode referal terlebih dahulu." };
  }

  if (!process.env.DATABASE_URL) {
    return { valid: false, error: "Database belum dikonfigurasi." };
  }

  const db = getDb();
  const [row] = await db
    .select()
    .from(referralCodes)
    .where(eq(referralCodes.code, code))
    .limit(1);

  if (!row) {
    return { valid: false, error: `Kode "${code}" tidak ditemukan.` };
  }

  if (!row.isActive) {
    return { valid: false, error: `Kode "${code}" sedang tidak aktif.` };
  }

  if (row.expiresAt && row.expiresAt.getTime() <= Date.now()) {
    return { valid: false, error: `Kode "${code}" sudah melewati masa berlaku.` };
  }

  if (row.maxUses !== null && row.usedCount >= row.maxUses) {
    return { valid: false, error: `Kuota penggunaan kode "${code}" sudah habis.` };
  }

  const discountType: "percent" | "fixed" =
    row.discountType === "percent" ? "percent" : "fixed";
  const { discountAmount, finalAmount } = calculateReferralDiscount(
    basePrice,
    discountType,
    row.discountValue
  );

  const summaryLabel =
    discountType === "percent"
      ? `Potongan ${row.discountValue}% (${formatRupiah(discountAmount)})`
      : `Potongan ${formatRupiah(discountAmount)}`;

  return {
    valid: true,
    referral: {
      id: row.id,
      code: row.code,
      partnerName: row.partnerName,
      discountType,
      discountValue: row.discountValue,
      discountAmount,
      finalAmount,
      summaryLabel,
    },
  };
}

async function buildInitialConfigForOrder(params: {
  groomNickname: string;
  brideNickname: string;
  templateId: string;
}): Promise<SiteConfig> {
  const bundle =
    (await findTemplateBundleById(params.templateId)) ?? TEMPLATE_BUNDLES[0];

  return {
    ...DEFAULT_SITE_CONFIG,
    couple: {
      ...DEFAULT_SITE_CONFIG.couple,
      groom: {
        ...DEFAULT_SITE_CONFIG.couple.groom,
        nickname: params.groomNickname,
        fullName: params.groomNickname,
      },
      bride: {
        ...DEFAULT_SITE_CONFIG.couple.bride,
        nickname: params.brideNickname,
        fullName: params.brideNickname,
      },
    },
    theme: {
      preset: bundle.theme.preset,
      colors: { ...bundle.theme.colors },
      fonts: { ...bundle.theme.fonts },
      layout: { ...bundle.theme.layout },
      ornaments: bundle.theme.ornaments,
      customAssets: bundle.theme.customAssets
        ? { ...bundle.theme.customAssets }
        : undefined,
    },
  };
}

function toOrderRecordView(row: typeof orders.$inferSelect): OrderRecordView {
  const status: OrderStatus =
    row.status === "paid" ||
    row.status === "expired" ||
    row.status === "failed"
      ? row.status
      : "pending";

  return {
    id: row.id,
    orderId: row.orderId,
    slug: row.slug,
    label: row.label,
    groomNickname: row.groomNickname,
    brideNickname: row.brideNickname,
    templateId: row.templateId,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    customerPhone: row.customerPhone,
    basePrice: row.basePrice,
    discountAmount: row.discountAmount,
    finalAmount: row.finalAmount,
    referralCodeSnapshot: row.referralCodeSnapshot,
    status,
    paymentType: row.paymentType,
    midtransTransactionId: row.midtransTransactionId,
    snapRedirectUrl: row.snapRedirectUrl,
    invitationId: row.invitationId,
    expiresAt: row.expiresAt.toISOString(),
    paidAt: row.paidAt ? row.paidAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export function toPublicOrderStatusView(
  order: OrderRecordView
): PublicOrderStatusView {
  return {
    orderId: order.orderId,
    slug: order.slug,
    label: order.label,
    templateId: order.templateId,
    basePrice: order.basePrice,
    discountAmount: order.discountAmount,
    finalAmount: order.finalAmount,
    referralCodeSnapshot: order.referralCodeSnapshot,
    status: order.status,
    paymentType: order.paymentType,
    snapRedirectUrl: order.status === "pending" ? order.snapRedirectUrl : null,
    isInvitationReady: order.status === "paid" && order.invitationId !== null,
    expiresAt: order.expiresAt,
    paidAt: order.paidAt,
    createdAt: order.createdAt,
  };
}

export async function fulfillPaidOrder(
  orderId: string,
  paymentInfo: {
    paymentType?: string | null;
    midtransTransactionId?: string | null;
  }
): Promise<OrderRecordView | null> {
  const db = getDb();
  const [orderRow] = await db
    .select()
    .from(orders)
    .where(eq(orders.orderId, orderId))
    .limit(1);

  if (!orderRow) {
    return null;
  }

  if (orderRow.status === "paid" && orderRow.invitationId !== null) {
    return toOrderRecordView(orderRow);
  }

  const now = new Date();
  let invitationId = orderRow.invitationId;

  if (invitationId === null) {
    const [existingBySlug] = await db
      .select({ id: invitations.id })
      .from(invitations)
      .where(eq(invitations.slug, orderRow.slug))
      .limit(1);

    if (existingBySlug) {
      invitationId = existingBySlug.id;
    } else {
      const initialConfig = await buildInitialConfigForOrder({
        groomNickname: orderRow.groomNickname,
        brideNickname: orderRow.brideNickname,
        templateId: orderRow.templateId,
      });

      const [created] = await db
        .insert(invitations)
        .values({
          slug: orderRow.slug,
          label: orderRow.label,
          passwordHash: orderRow.passwordHash,
          data: initialConfig,
          createdAt: now,
          updatedAt: now,
        })
        .returning({ id: invitations.id });

      invitationId = created?.id ?? null;
    }
  }

  const wasAlreadyPaid = orderRow.status === "paid";

  const [updated] = await db
    .update(orders)
    .set({
      status: "paid",
      paymentType: paymentInfo.paymentType ?? orderRow.paymentType,
      midtransTransactionId:
        paymentInfo.midtransTransactionId ?? orderRow.midtransTransactionId,
      invitationId,
      paidAt: orderRow.paidAt ?? now,
      updatedAt: now,
    })
    .where(eq(orders.id, orderRow.id))
    .returning();

  if (!wasAlreadyPaid && orderRow.referralCodeId !== null) {
    await db
      .update(referralCodes)
      .set({
        usedCount: sql`${referralCodes.usedCount} + 1`,
        updatedAt: now,
      })
      .where(eq(referralCodes.id, orderRow.referralCodeId));
  }

  revalidateTag(INVITATIONS_LIST_CACHE_TAG, "max");
  revalidateTag(getInvitationCacheTag(orderRow.slug), "max");
  revalidatePath(`/${orderRow.slug}`);
  revalidatePath("/admin");

  return updated ? toOrderRecordView(updated) : toOrderRecordView(orderRow);
}

export async function updateNonPaidOrderStatus(
  orderId: string,
  nextStatus: Exclude<OrderStatus, "paid">,
  paymentInfo?: {
    paymentType?: string | null;
    midtransTransactionId?: string | null;
  }
): Promise<OrderRecordView | null> {
  const db = getDb();
  const [orderRow] = await db
    .select()
    .from(orders)
    .where(eq(orders.orderId, orderId))
    .limit(1);

  if (!orderRow) {
    return null;
  }

  if (orderRow.status === "paid") {
    return toOrderRecordView(orderRow);
  }

  const [updated] = await db
    .update(orders)
    .set({
      status: nextStatus,
      paymentType: paymentInfo?.paymentType ?? orderRow.paymentType,
      midtransTransactionId:
        paymentInfo?.midtransTransactionId ?? orderRow.midtransTransactionId,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderRow.id))
    .returning();

  return updated ? toOrderRecordView(updated) : toOrderRecordView(orderRow);
}

export async function getOrderByOrderId(
  orderId: string
): Promise<OrderRecordView | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }
  const db = getDb();
  const [row] = await db
    .select()
    .from(orders)
    .where(eq(orders.orderId, orderId.trim()))
    .limit(1);

  return row ? toOrderRecordView(row) : null;
}

export async function syncOrderWithMidtrans(
  orderId: string
): Promise<OrderRecordView | null> {
  const existing = await getOrderByOrderId(orderId);
  if (!existing) {
    return null;
  }

  if (existing.status === "paid") {
    return existing;
  }

  if (existing.finalAmount === 0) {
    return fulfillPaidOrder(existing.orderId, { paymentType: "voucher_100" });
  }

  const remote = await fetchMidtransTransactionStatus(existing.orderId);
  if (!remote) {
    if (
      existing.status === "pending" &&
      new Date(existing.expiresAt).getTime() <= Date.now()
    ) {
      return updateNonPaidOrderStatus(existing.orderId, "expired");
    }
    return existing;
  }

  const mapped = mapMidtransStatusToOrderStatus(
    remote.transactionStatus,
    remote.fraudStatus
  );

  if (mapped === "paid") {
    return fulfillPaidOrder(existing.orderId, {
      paymentType: remote.paymentType,
      midtransTransactionId: remote.transactionId,
    });
  }

  if (mapped !== existing.status) {
    return updateNonPaidOrderStatus(existing.orderId, mapped, {
      paymentType: remote.paymentType,
      midtransTransactionId: remote.transactionId,
    });
  }

  return existing;
}

export async function lookupOrderBySlugAndEmail(
  rawSlug: string,
  rawEmail: string
): Promise<OrderRecordView | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }
  const normalizedSlug = normalizeInvitationSlug(rawSlug);
  const normalizedEmail = rawEmail.trim().toLowerCase();
  if (!normalizedSlug || !normalizedEmail) {
    return null;
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.slug, normalizedSlug))
    .orderBy(desc(orders.createdAt))
    .limit(10);

  const match = rows.find(
    (row) => row.customerEmail.trim().toLowerCase() === normalizedEmail
  );
  return match ? toOrderRecordView(match) : null;
}

export async function listOrdersWithSummary(): Promise<{
  orders: OrderRecordView[];
  summary: {
    totalRevenue: number;
    paidCount: number;
    pendingCount: number;
    expiredOrFailedCount: number;
  };
}> {
  if (!process.env.DATABASE_URL) {
    return {
      orders: [],
      summary: {
        totalRevenue: 0,
        paidCount: 0,
        pendingCount: 0,
        expiredOrFailedCount: 0,
      },
    };
  }

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(150);

    const list = rows.map(toOrderRecordView);
    let totalRevenue = 0;
    let paidCount = 0;
    let pendingCount = 0;
    let expiredOrFailedCount = 0;

    for (const item of list) {
      if (item.status === "paid") {
        paidCount += 1;
        totalRevenue += item.finalAmount;
      } else if (item.status === "pending") {
        pendingCount += 1;
      } else {
        expiredOrFailedCount += 1;
      }
    }

    return {
      orders: list,
      summary: {
        totalRevenue,
        paidCount,
        pendingCount,
        expiredOrFailedCount,
      },
    };
  } catch {
    return {
      orders: [],
      summary: {
        totalRevenue: 0,
        paidCount: 0,
        pendingCount: 0,
        expiredOrFailedCount: 0,
      },
    };
  }
}

export async function listReferralCodesWithStats(): Promise<
  ReferralCodeAdminView[]
> {
  if (!process.env.DATABASE_URL) {
    return [];
  }

  try {
    const db = getDb();
    const [codes, paidAgg] = await Promise.all([
      db.select().from(referralCodes).orderBy(desc(referralCodes.createdAt)),
      db
        .select({
          referralCodeId: orders.referralCodeId,
          paidOrdersCount: sql<number>`count(*)::int`,
          paidRevenueTotal: sql<number>`coalesce(sum(${orders.finalAmount}), 0)::int`,
        })
        .from(orders)
        .where(eq(orders.status, "paid"))
        .groupBy(orders.referralCodeId),
    ]);

    const statsMap = new Map<
      number,
      { paidOrdersCount: number; paidRevenueTotal: number }
    >();
    for (const row of paidAgg) {
      if (row.referralCodeId !== null) {
        statsMap.set(row.referralCodeId, {
          paidOrdersCount: row.paidOrdersCount,
          paidRevenueTotal: row.paidRevenueTotal,
        });
      }
    }

    return codes.map((row) => {
      const stats = statsMap.get(row.id);
      return {
        id: row.id,
        code: row.code,
        partnerName: row.partnerName,
        discountType: row.discountType === "percent" ? "percent" : "fixed",
        discountValue: row.discountValue,
        maxUses: row.maxUses,
        usedCount: row.usedCount,
        paidOrdersCount: stats?.paidOrdersCount ?? 0,
        paidRevenueTotal: stats?.paidRevenueTotal ?? 0,
        expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
        isActive: row.isActive,
        createdAt: row.createdAt.toISOString(),
      };
    });
  } catch {
    return [];
  }
}
