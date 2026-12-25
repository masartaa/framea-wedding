import { randomBytes } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { guests } from "@/db/schema";
import { canAccessInvitation, getAdminSession } from "@/lib/auth";
import { DEFAULT_GUEST_LABEL } from "@/lib/format";
import {
  createGuestSlug,
  normalizeGuestCode,
  normalizeGuestName,
} from "@/lib/guest-utils";

// 32 unambiguous chars -> byte & 31 has zero modulo bias
const CODE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function generateGuestCode(length = 8): string {
  const bytes = randomBytes(length);
  let code = "";
  for (let index = 0; index < length; index += 1) {
    code += CODE_ALPHABET[bytes[index]! & 31];
  }
  return code;
}

export interface GuestCredential {
  k?: string;
  to?: string;
}

export type GuestAccessResult =
  | {
      allowed: true;
      source: "code" | "legacy_to" | "public" | "admin";
      guestName: string;
      guestId?: number;
      guestCode?: string | null;
      allowedEventIds?: string[] | null;
    }
  | {
      allowed: false;
      reason:
        | "invalid_code"
        | "mismatched_to"
        | "invalid_to"
        | "missing_guest"
        | "db_error";
    };

export function extractFirstQueryValue(
  value: string | string[] | null | undefined
): string | null {
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return null;
}

export function isMatchingLegacyGuestName(
  rawTo: string,
  storedGuestName: string
): boolean {
  const cleanedTo = normalizeGuestName(rawTo);
  const cleanedStored = normalizeGuestName(storedGuestName);
  return (
    cleanedTo.length > 0 &&
    cleanedTo.toLowerCase() === cleanedStored.toLowerCase()
  );
}

export async function ensureGuestCodesForInvitation(
  invitationId: number
): Promise<void> {
  if (!process.env.DATABASE_URL) {
    return;
  }

  const db = getDb();
  const missingRows = await db
    .select({ id: guests.id })
    .from(guests)
    .where(and(eq(guests.invitationId, invitationId), isNull(guests.code)));

  if (missingRows.length === 0) {
    return;
  }

  for (const row of missingRows) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const nextCode = generateGuestCode();
      try {
        await db
          .update(guests)
          .set({ code: nextCode })
          .where(and(eq(guests.id, row.id), isNull(guests.code)));
        break;
      } catch (error: unknown) {
        const pgCode =
          typeof error === "object" && error !== null && "code" in error
            ? (error as { code?: string }).code
            : undefined;
        if (pgCode !== "23505" || attempt === 4) {
          throw error;
        }
      }
    }
  }
}

export async function resolveInvitationGuestAccess(params: {
  invitationId: number;
  invitationSlug: string;
  requireRegisteredGuest: boolean;
  codeParam?: string | null;
  toParam?: string | null;
  allowAdminSession?: boolean;
}): Promise<GuestAccessResult> {
  const rawCode = params.codeParam?.trim() ?? "";
  const rawTo = params.toParam?.trim() ?? "";

  if (rawCode.length > 0) {
    const normalizedCode = normalizeGuestCode(rawCode);
    if (!normalizedCode || !process.env.DATABASE_URL) {
      return { allowed: false, reason: "invalid_code" };
    }

    try {
      const db = getDb();
      const [guest] = await db
        .select({
          id: guests.id,
          name: guests.name,
          code: guests.code,
          allowedEventIds: guests.allowedEventIds,
        })
        .from(guests)
        .where(
          and(
            eq(guests.invitationId, params.invitationId),
            eq(guests.code, normalizedCode)
          )
        )
        .limit(1);

      if (!guest) {
        return { allowed: false, reason: "invalid_code" };
      }

      // Reject tampered ?to= appended alongside a valid ?k=
      if (rawTo.length > 0 && !isMatchingLegacyGuestName(rawTo, guest.name)) {
        return { allowed: false, reason: "mismatched_to" };
      }

      return {
        allowed: true,
        source: "code",
        guestName: guest.name,
        guestId: guest.id,
        guestCode: guest.code,
        allowedEventIds: guest.allowedEventIds ?? null,
      };
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Kesalahan database";
      console.error(
        `Gagal memverifikasi kode tamu untuk "${params.invitationSlug}": ${message}`
      );
      return { allowed: false, reason: "db_error" };
    }
  }

  if (rawTo.length > 0) {
    if (!process.env.DATABASE_URL) {
      return { allowed: false, reason: "invalid_to" };
    }

    const cleanedTo = normalizeGuestName(rawTo);
    if (!cleanedTo) {
      return { allowed: false, reason: "invalid_to" };
    }

    const targetSlug = createGuestSlug(cleanedTo);

    try {
      const db = getDb();
      const [guest] = await db
        .select({
          id: guests.id,
          name: guests.name,
          code: guests.code,
          allowedEventIds: guests.allowedEventIds,
        })
        .from(guests)
        .where(
          and(
            eq(guests.invitationId, params.invitationId),
            eq(guests.slug, targetSlug)
          )
        )
        .limit(1);

      if (!guest || !isMatchingLegacyGuestName(rawTo, guest.name)) {
        return { allowed: false, reason: "invalid_to" };
      }

      return {
        allowed: true,
        source: "legacy_to",
        guestName: guest.name,
        guestId: guest.id,
        guestCode: guest.code,
        allowedEventIds: guest.allowedEventIds ?? null,
      };
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Kesalahan database";
      console.error(
        `Gagal memverifikasi nama tamu untuk "${params.invitationSlug}": ${message}`
      );
      return { allowed: false, reason: "db_error" };
    }
  }

  if (!params.requireRegisteredGuest) {
    return {
      allowed: true,
      source: "public",
      guestName: DEFAULT_GUEST_LABEL,
    };
  }

  if (params.allowAdminSession) {
    const session = await getAdminSession();
    if (session && canAccessInvitation(session, params.invitationSlug)) {
      return {
        allowed: true,
        source: "admin",
        guestName: DEFAULT_GUEST_LABEL,
      };
    }
  }

  return { allowed: false, reason: "missing_guest" };
}
